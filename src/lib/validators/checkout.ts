import { z } from "zod";
import { SHIPPING_METHOD_KEYS, type ShippingMethodKey } from "@/lib/shipping";

export const checkoutContactSchema = z.object({
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
});

export const checkoutShippingSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  address1: z.string().min(1, "Address is required"),
  address2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  province: z.string().optional(),
  postalCode: z.string().min(1, "Postal code is required"),
  country: z.string().min(1, "Country is required"),
});

export const cardSchema = z.object({
  number: z.string().min(13, "Card number is too short").max(19, "Card number is too long").refine((val) => {
    const clean = val.replace(/\s+/g, "");
    const isVisa = /^4/.test(clean);
    const isMaster = /^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[0-1]|2720)/.test(clean);
    return isVisa || isMaster;
  }, "Only VISA or Mastercard cards are accepted"),
  holder: z.string().min(1, "Card holder name is required"),
  expiryMonth: z.string().length(2, "Must be 2 digits (e.g. 05)"),
  expiryYear: z.string().length(4, "Must be 4 digits (e.g. 2034)"),
  cvv: z.string().min(3, "CVV is too short").max(4, "CVV is too long"),
});

export const checkoutSchema = z.object({
  contact: checkoutContactSchema,
  shipping: checkoutShippingSchema,
  shippingMethod: z.enum(SHIPPING_METHOD_KEYS as [ShippingMethodKey, ...ShippingMethodKey[]], {
    message: "Choose a delivery service",
  }),
  notes: z.string().optional(),
  discountCode: z.string().optional(),
  acceptedPolicies: z
    .boolean()
    .refine((v) => v === true, "You must accept the Terms and Conditions and the Privacy Policy"),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;

export const checkoutItemsSchema = z
  .array(
    z.object({
      productId: z.string().min(1).max(64),
      quantity: z.number().int().min(1).max(100),
      variantName: z.string().max(200).nullish(),
    }),
  )
  .min(1)
  .max(50);
