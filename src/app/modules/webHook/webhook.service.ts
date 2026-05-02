import { ApprovalStatus, UserRoleEnum } from '@prisma/client';
import { Request, RequestHandler, Response } from 'express';
import httpStatus from 'http-status';
import Stripe from 'stripe';
import config from '../../../config';
import AppError from '../../errors/AppError';
import { front_endBaseUrl } from '../../utils/baseUrl';
import prisma from '../../utils/prisma';

import { queueEmail } from '../../queue/queues/email/email-service';
import sendResponse from '../../utils/sendResponse';
import { emailBodyOfPaymentFailed } from '../Booking/Booking.contant';
import { BookingServices } from '../Booking/Booking.service';
import { cancelMembershipMailForCaptain } from '../Booking/email/cancel-membership-mail';
import { cancelMembershipMailForAdmin } from '../Booking/email/cancel-membership-mail-admin';
import { notifyAdminBoatHasCreated } from '../Booking/email/notify-admin-boat-has-created';
import { stripe } from '../User/services/user.service';
import { sendEmail, subscriptionEndEmail } from '../User/user.constant';

async function handleAccountUpdated(event: Stripe.Event) {
  const account = event.data.object as Stripe.Account;
  // console.log(account);

  const user = await prisma.user.findFirst({
    where: { accountId: account.id },
  });

  if (!user) {
    console.error('User not found for account:', account.id);
    return;
  }

  let isEmail = false;
  let onboardingLink = '';

  if (isAccountEnabled(account)) {
    await prisma.user.update({
      where: { id: user.id },
      data: { chargeEnable: true },
    });
    // console.log('Account fully enabled');
    isEmail = false;
  } else {
    onboardingLink = await generateOnboardingLink(account.id);

    await prisma.user.update({
      where: { id: user.id },
      data: { chargeEnable: false },
    });

    isEmail = true;
  }

  if (isEmail) {
    await sendRestrictionEmail(user, onboardingLink);
    // console.log('Generated new onboarding link for restricted account');
  }
}

async function handleDeauthorization(event: Stripe.Event) {
  const accountId = event.account; // Connected account ID
  await prisma.user.updateMany({
    where: { accountId: accountId },
    data: { chargeEnable: false },
  });
  // console.log('Account deauthorized:', accountId);
}

function isAccountEnabled(account: Stripe.Account): boolean {
  return account.payouts_enabled === true && account.charges_enabled === true;
}

export const generateOnboardingLink = async (
  accountId: string,
): Promise<string> => {
  try {
    const link = await stripe.accountLinks.create({
      account: accountId,
      return_url: `https://fishingtripper.com/success`,
      refresh_url: 'https://fishingtripper.com/dashboard/boat-trip',
      type: 'account_onboarding',
    });

    return link.url;
  } catch (error) {
    console.error('Failed to create account link:', error);
    throw new Error('Could not create Stripe onboarding link');
  }
};

async function sendRestrictionEmail(user: any, link: string) {
  const html = sendEmail(link);

  await queueEmail({
    to: user.email,
    html,
    subject: 'Activate your stripe account',
  });
}

async function sendEmailForEndSubscription(user: any) {
  const html = subscriptionEndEmail(user.firstName, user.lastName, '65');

  await queueEmail({
    to: user,
    subject: 'Your Free Trail is Over',
    html,
  });
}

export const webhookHandler: RequestHandler = async (
  req: Request,
  res: Response,
) => {
  const sig = req.headers['stripe-signature'] as string;

  const checkingEnv =
    config.env !== 'production'
      ? config.stripe.webhook_secret_dev!
      : config.stripe.webhook_secret_prod!;

  const endpointSecret = checkingEnv as string;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret!);
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'account.updated':
        console.log(`Processing event type account.updated: ${event}`);
        await handleAccountUpdated(event);
        break;

      case 'account.application.deauthorized':
        console.log(
          `Processing event type account.application.deauthorized: ${event}`,
        );
        await handleDeauthorization(event);
        break;

      case 'payment_intent.payment_failed': {
        console.log(
          `Processing event type payment_intent.payment_failed: ${event}`,
        );
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        if (!paymentIntent.customer) break;

        try {
          const customer = await stripe.customers.retrieve(
            paymentIntent.customer as string,
          );
          const email = (customer as Stripe.Customer).email;
          if (!email) break;

          const emailHtml = emailBodyOfPaymentFailed(
            email,
            'Your card was declined by the bank. Please try again.',
          );
          await queueEmail({
            to: email,
            html: emailHtml,
            subject: 'Payment Failed - Fishing Tripper',
          });
        } catch (error) {
          console.log(error);
          throw new AppError(httpStatus.BAD_REQUEST, 'Payment intent failed');
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        console.log(
          `Processing event type invoice.payment_succeeded: ${event}`,
        );
        const invoice = event.data.object as Stripe.Invoice;

        if (invoice.amount_paid === 0) {
          const user = await prisma.user.findUnique({
            where: { email: invoice.customer_email as string },
          });
          // sending mail to the admin new boat has created by an admin
          const mailBodyTemplate = notifyAdminBoatHasCreated({
            link: `${front_endBaseUrl}/dashboard`,
            captainName: user ? user?.firstName + ' ' + user?.lastName : 'N/A',
            captainEmail: user ? user?.email : 'N/A',
            captainPhone: user ? user?.phoneNumber! : 'N/A',
            subscriptionDate: new Date().toDateString(),
          });

          // sending mail in queue(fire and forget)
          await queueEmail({
            to: config.admin_mail as string,
            html: mailBodyTemplate,
            subject: 'A new boat has been created',
          });
        }
        if (invoice.amount_paid > 0 && invoice.customer_email) {
          const user = await prisma.user.findUnique({
            where: { email: invoice.customer_email },
          });

          if (user) {
            // sending mail to the captain that trial is end and renewal updated
            await sendEmailForEndSubscription(user.email);
          }
        }
        break;
      }

      case 'customer.subscription.deleted': {
        console.log(
          `Processing event type customer.subscription.deleted: ${event}`,
        );
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const user = await prisma.user.findFirst({
          where: { customerId },
          select: { id: true, email: true, firstName: true, lastName: true },
        });

        if (!user) {
          return res.status(404).json({ error: 'User not found' });
        }

        await prisma.$transaction(
          async tx => {
            // 1. Update user first (quick operation)
            const userUpdate = await tx.user.update({
              where: { id: user.id },
              data: { chargeEnable: false, role: UserRoleEnum.USER },
              include: {
                boat: {
                  select: {
                    id: true,
                  },
                },
              },
            });

            // 2. Finally, delete boats
            await tx.boat.updateMany({
              where: {
                userId: user.id,
                isDeleted: false,
                approvalStatus: ApprovalStatus.APPROVE,
              },
              data: { isDeleted: true },
            });
          },
          {
            maxWait: 5000,
            timeout: 10000,
          },
        );

        // 4. Send emails (non-blocking, fire-and-forget)
        await Promise.all([
          // Mail for user
          await queueEmail({
            to: user.email,
            html: cancelMembershipMailForCaptain({
              siteUrl: front_endBaseUrl!,
            }),
            subject: 'Your membership has been cancelled',
          }),

          // Mail for acknowledgment of admin
          await queueEmail({
            to: config.admin_mail!,
            html: cancelMembershipMailForAdmin({
              captainName: `${user.firstName} ${user.lastName}`,
              captainEmail: user.email,
            }),
            subject: 'A captain canceled membership',
          }),
        ]);
        break;
      }

      case 'customer.subscription.created': {
        console.log(
          `Processing event type customer.subscription.created: ${event}`,
        );
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const user = await prisma.user.findFirst({
          where: { customerId },
          select: { id: true, email: true, firstName: true, lastName: true },
        });

        if (user) {
          console.log(`Subscription created for user: ${user.email}, subscription ID: ${subscription.id}`);
          // You can add any additional logic here such as logging or tracking
        }
        break;
      }

      case 'customer.subscription.updated': {
        console.log(
          `Processing event type customer.subscription.updated: ${event}`,
        );
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const user = await prisma.user.findFirst({
          where: { customerId },
          select: { id: true, email: true, firstName: true, lastName: true },
        });

        if (user) {
          console.log(`Subscription updated for user: ${user.email}, subscription ID: ${subscription.id}, status: ${subscription.status}`);
          
          // If subscription becomes active after trial or payment
          if (subscription.status === 'active') {
            console.log(`Subscription is now active for user: ${user.email}`);
          }
          
          // If subscription is past_due, you might want to notify the user
          if (subscription.status === 'past_due') {
            console.log(`Subscription payment is past due for user: ${user.email}`);
          }
        }
        break;
      }

      case 'charge.updated': {
        console.log(`Processing event type charge.updated: ${event}`);
        const charge = event.data.object as Stripe.Charge;
        try {
          const data = {
            chargeId: charge.id,
            amount: charge.amount / 100,
            currency: charge.currency,
            metadata: JSON.stringify(charge.metadata),
            receiptUrl: charge.receipt_url,
            status: charge.status,
            transactionId: charge?.payment_intent,
          };

          const booking = await BookingServices.createBookingIntoDB(
            data as any,
          );
          // Consider whether this should return here or continue to the final 200 response
          sendResponse(res, {
            statusCode: httpStatus.CREATED,
            success: true,
            message: 'Booking created successfully',
            data: booking,
          });
          break;
        } catch (error) {
          console.error('Booking creation failed:', error);
          sendResponse(res, {
            statusCode: 500,
            success: false,
            message: 'Internal server error',
            data: error instanceof Error ? error.message : 'Unknown error',
          });
          break;
        }
      }

      default:
        console.warn(`Unhandled event type: ${event.type}`);
        break;
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};
