import { z } from "zod";
import {
  MAX_FILE_SIZE,
  ALLOWED_FILE_TYPES,
  MIN_QUANTITY,
  MAX_QUANTITY,
} from "./constants";

// US States for address validation
export const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY", "DC"
] as const;

// Shipping address schema
export const shippingAddressSchema = z.object({
  fullName: z
    .string()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name must be less than 100 characters"),
  addressLine1: z
    .string()
    .min(5, "Address must be at least 5 characters")
    .max(200, "Address must be less than 200 characters"),
  addressLine2: z.string().max(200).optional(),
  city: z
    .string()
    .min(2, "City must be at least 2 characters")
    .max(100, "City must be less than 100 characters"),
  state: z.enum(US_STATES, { message: "Please select a valid US state" }),
  zipCode: z
    .string()
    .regex(/^\d{5}(-\d{4})?$/, "Please enter a valid ZIP code (e.g., 12345 or 12345-6789)"),
  country: z.literal("US"),
  phone: z
    .string()
    .regex(
      /^(\+1)?[\s.-]?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/,
      "Please enter a valid US phone number"
    ),
});

export type ShippingAddress = z.infer<typeof shippingAddressSchema>;

// Quantity validation schema
export const quantitySchema = z
  .number()
  .int("Quantity must be a whole number")
  .min(MIN_QUANTITY, `Minimum quantity is ${MIN_QUANTITY}`)
  .max(MAX_QUANTITY, `Maximum quantity is ${MAX_QUANTITY}`);

// File validation
export function validateFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Only PNG and JPG files are accepted",
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: "File size must be less than 10MB",
    };
  }

  return { valid: true };
}

// Product field validation
export const productFieldSchema = z.object({
  fieldId: z.string(),
  fieldName: z.string(),
  selectedValue: z.union([z.string(), z.array(z.string()), z.number()]),
  priceModifier: z.number(),
});

export type ProductFieldValue = z.infer<typeof productFieldSchema>;

// Design name validation
export const designNameSchema = z
  .string()
  .min(1, "Design name is required")
  .max(100, "Design name must be less than 100 characters");

// Discount code validation
export const discountCodeSchema = z
  .string()
  .min(1, "Discount code is required")
  .max(50, "Discount code must be less than 50 characters")
  .regex(/^[A-Z0-9_-]+$/i, "Invalid discount code format");
