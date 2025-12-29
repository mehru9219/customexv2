// Image customization limits
export const MAX_IMAGES = 5;
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes
export const ALLOWED_FILE_TYPES = ["image/png", "image/jpeg", "image/jpg"];

// Cart limits
export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 100;

// Saved designs limit
export const MAX_SAVED_DESIGNS = 50;

// Image upload rate limit
export const UPLOADS_PER_HOUR = 20;

// Order status colors
export const ORDER_STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-800",
  accepted: "bg-green-100 text-green-800",
  sent_to_manufacturer: "bg-blue-100 text-blue-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
} as const;

// Order status labels
export const ORDER_STATUS_LABELS = {
  pending: "Pending",
  accepted: "Accepted",
  sent_to_manufacturer: "In Production",
  delivered: "Delivered",
  cancelled: "Cancelled",
} as const;

// Valid order status transitions
export const VALID_STATUS_TRANSITIONS: Record<string, string[]> = {
  pending: ["accepted", "cancelled"],
  accepted: ["sent_to_manufacturer", "cancelled"],
  sent_to_manufacturer: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};
