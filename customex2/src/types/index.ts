import { Id } from "../../convex/_generated/dataModel";

// Product types
export type ProductType = "box" | "tote_bag";

export interface Product {
  _id: Id<"products">;
  name: string;
  nameEs: string;
  description: string;
  descriptionEs: string;
  type: ProductType;
  basePrice: number;
  images: string[];
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
}

// Product field types
export type FieldType =
  | "select"
  | "button_group"
  | "multiselect"
  | "collapsible"
  | "checkbox"
  | "number";

export interface FieldOption {
  label: string;
  labelEs: string;
  priceModifier: number;
}

export interface ProductField {
  _id: Id<"productFields">;
  productId: Id<"products">;
  name: string;
  nameEs: string;
  fieldType: FieldType;
  options: FieldOption[];
  min?: number;
  max?: number;
  step?: number;
  isRequired: boolean;
  displayOrder: number;
  createdAt: number;
}

// Selected field value
export interface SelectedField {
  fieldId: Id<"productFields">;
  fieldName: string;
  selectedValue: string | string[] | number;
  priceModifier: number;
}

// Image customization
export interface ImagePosition {
  fileId: string;
  position: { x: number; y: number };
  scale: number;
  rotation: number;
  zIndex: number;
}

export interface Customization {
  type: ProductType;
  toteSide?: "front" | "front_back";
  images: ImagePosition[];
}

// Cart item
export interface CartItem {
  _id: Id<"cartItems">;
  userId: string;
  productId: Id<"products">;
  quantity: number;
  selectedFields: SelectedField[];
  customization?: Customization;
  createdAt: number;
}

// Order types
export type OrderStatus =
  | "pending"
  | "accepted"
  | "sent_to_manufacturer"
  | "delivered"
  | "cancelled";

export interface StatusEntry {
  status: string;
  timestamp: number;
  adminId?: string;
  note?: string;
}

export interface ShippingAddress {
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: "US";
  phone: string;
}

export interface OrderItem {
  productId: Id<"products">;
  productName: string;
  productType: ProductType;
  quantity: number;
  unitPrice: number;
  selectedFields: {
    fieldName: string;
    selectedValue: string | string[] | number;
    priceModifier: number;
  }[];
  customization?: {
    toteSide?: string;
    images: {
      fileId: string;
      position: { x: number; y: number };
      scale: number;
      rotation: number;
    }[];
  };
  itemTotal: number;
}

export interface Order {
  _id: Id<"orders">;
  userId: string;
  orderNumber: string;
  stripePaymentIntentId: string;
  stripeCheckoutSessionId: string;
  items: OrderItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  discountCode?: string;
  total: number;
  shippingAddress: ShippingAddress;
  status: OrderStatus;
  statusHistory: StatusEntry[];
  refundId?: string;
  refundAmount?: number;
  refundReason?: string;
  createdAt: number;
  updatedAt: number;
}

// Saved design
export interface SavedDesign {
  _id: Id<"savedDesigns">;
  userId: string;
  productId: Id<"products">;
  name: string;
  selectedFields: SelectedField[];
  customization?: Customization;
  totalPrice: number;
  createdAt: number;
  updatedAt: number;
}

// User info
export interface UserInfo {
  userId: string;
  email: string;
  isAdmin: boolean;
}
