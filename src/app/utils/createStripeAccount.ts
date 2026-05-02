import { User, UserRoleEnum } from '@prisma/client';
import httpStatus from 'http-status';
import AppError from '../errors/AppError';
import { stripe } from '../modules/User/services/user.service';
import prisma from './prisma';

export const createStripeAccount = async (user: User, role: UserRoleEnum) => {
  return await prisma.$transaction(async tx => {
    // this account(stripe) will be created for captain, when he/she want's to subscribe
    try {
      const account = await stripe.accounts.create({
        country: 'US',
        email: user.email,
        controller: {
          fees: { payer: 'application' },
          losses: { payments: 'application' },
          stripe_dashboard: { type: 'express' },
        },
      });

      await tx.user.update({
        where: { id: user.id },
        data: {
          accountId: account.id,
          role: role,
        },
      });

      return account; // ✅ Return the created account!
    } catch (error) {
      console.log('🚀 ~ createStripeAccount ~ error:', error);
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `${(error as Error).message || 'Failed to create StripeAccount!'}`,
      );
    }
  });
};
