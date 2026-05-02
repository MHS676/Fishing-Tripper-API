/** @format */

import { z } from "zod";

const createBookingValidationSchema = z.object({
  body: z.object({
    name: z.string({ required_error: "Booking name is required." }),
  }),
});

const payAmountForBookingsValidationSchema = z.object({
  body: z
    .object({
      boatId: z.string().optional().nullable(),
      tripId: z.string().optional().nullable(),
      where: z.string().optional(),
      date: z.string().optional(),
      tripDate: z.string().optional(),
      amount: z.enum(["partial", "full"]).optional(),
      paymentMethodId: z.string().optional(),
      stripeToken: z.string().optional(),
      cardDetails: z
        .object({
          number: z.string({ required_error: "Card number is required" }),
          exp_month: z.string({
            required_error: "Expiration month is required",
          }),
          exp_year: z.string({ required_error: "Expiration year is required" }),
          cvc: z.string({ required_error: "CVC is required" }),
          name: z.string().optional(),
          email: z.string().optional(),
          phone: z.string().optional(),
          address: z
            .object({
              postal_code: z.string().optional(),
              country: z.string().optional(),
            })
            .optional(),
        })
        .optional(),
      groupSize: z
        .number({ required_error: "Group size is required" })
        .min(1, "Group size must be at least 1")
        .optional(),
      bookingType: z.boolean().optional(),
      memberInfo: z
        .object({
          firstName: z.string({ required_error: "First name is required" }),
          lastName: z.string({ required_error: "Last name is required" }),
          email: z.string().email({ message: "Invalid email address" }),
          phoneNumber: z.string({ required_error: "Phone number is required" }),
          fishingType: z.string().nullable().optional(),
          targetSpecies: z.string().nullable().optional(),
          details: z.string().nullable().optional(),
        })
        .optional(),
    })
    .refine(
      (data) => {
        // For group bookings (bookingType === false), payment is optional
        if (data.bookingType === false) {
          return true;
        }
        // For private bookings, payment method is required
        return !!(data.paymentMethodId || data.stripeToken || data.cardDetails);
      },
      {
        message:
          "Either paymentMethodId, stripeToken, or cardDetails must be provided for private bookings",
        path: ["cardDetails"],
      },
    ),
});

export const BookingValidation = {
  createBookingValidationSchema,
  payAmountForBookingsValidationSchema,
};
