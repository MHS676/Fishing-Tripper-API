/** @format */

import { User } from "@prisma/client";
import httpStatus from "http-status";
import AppError from "../errors/AppError";
import { stripe } from "../modules/User/services/user.service";

export const createPaymentIntent = async (
  user: User,
  paymentMethodId: string,
) => {
  try {
    if (!user.customerId) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "User does not have a Stripe customer ID",
      );
    }

    if (!paymentMethodId) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Payment method ID is required",
      );
    }

    // Validate payment method exists and is valid
    try {
      const paymentMethod =
        await stripe.paymentMethods.retrieve(paymentMethodId);

      if (!paymentMethod) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          "Invalid payment method. Please check your card details.",
        );
      }

      // Check if card is valid (not expired, etc.)
      if (paymentMethod.card) {
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth() + 1;

        if (
          paymentMethod.card.exp_year < currentYear ||
          (paymentMethod.card.exp_year === currentYear &&
            paymentMethod.card.exp_month < currentMonth)
        ) {
          throw new AppError(
            httpStatus.BAD_REQUEST,
            "Your card has expired. Please use a valid card.",
          );
        }
      }
    } catch (error: any) {
      console.error("Error validating payment method:", error);

      // Handle specific Stripe errors
      if (error.type === "StripeInvalidRequestError") {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          "Invalid payment method. Please check your card details and try again.",
        );
      }

      // Re-throw AppError as is
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        httpStatus.BAD_REQUEST,
        `Payment validation failed: ${error.message || "Unknown error"}`,
      );
    }

    // Attach payment method to customer
    await stripe.paymentMethods.attach(paymentMethodId, {
      customer: user.customerId,
    });

    // Set as default payment method
    await stripe.customers.update(user.customerId, {
      invoice_settings: {
        default_payment_method: paymentMethodId,
      },
    });

    console.log(
      `Payment method ${paymentMethodId} attached to customer ${user.customerId}`,
    );
  } catch (error) {
    console.error("Error attaching payment method:", error);
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Failed to attach payment method: ${(error as Error).message || "Unknown error"}`,
    );
  }
};
