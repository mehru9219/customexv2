/**
 * Test fixtures for creating mock data
 * Use these factories to create consistent test data
 */

import type { Id } from "../../convex/_generated/dataModel";

// Helper to create fake Convex IDs
let idCounter = 0;
function createId<T extends string>(table: T): Id<T> {
  return `${table}_${++idCounter}` as unknown as Id<T>;
}

// Reset ID counter between test suites
export function resetIdCounter(): void {
  idCounter = 0;
}

// ============================================
// Product Factory
// ============================================

export interface ProductFixture {
  _id: Id<"products">;
  _creationTime: number;
  name: string;
  nameEs: string;
  type: "box" | "tote_bag";
  description: string;
  descriptionEs: string;
  basePrice: number;
  thumbnailUrl?: string;
  isActive: boolean;
}

export interface ProductFieldFixture {
  _id: Id<"productFields">;
  _creationTime: number;
  productId: Id<"products">;
  name: string;
  nameEs: string;
  fieldType: "dropdown" | "radio" | "checkbox" | "number";
  options?: Array<{
    value: string;
    valueEs: string;
    priceModifier: number;
  }>;
  isRequired: boolean;
  sortOrder: number;
  minValue?: number;
  maxValue?: number;
}

export function createProduct(overrides: Partial<ProductFixture> = {}): ProductFixture {
  return {
    _id: createId("products"),
    _creationTime: Date.now(),
    name: "Custom Box",
    nameEs: "Caja Personalizada",
    type: "box",
    description: "A customizable box for your needs",
    descriptionEs: "Una caja personalizable para tus necesidades",
    basePrice: 1000, // $10.00
    thumbnailUrl: "https://example.com/box.jpg",
    isActive: true,
    ...overrides,
  };
}

export function createProductField(
  productId: Id<"products">,
  overrides: Partial<ProductFieldFixture> = {}
): ProductFieldFixture {
  return {
    _id: createId("productFields"),
    _creationTime: Date.now(),
    productId,
    name: "Size",
    nameEs: "Tamaño",
    fieldType: "dropdown",
    options: [
      { value: "Small", valueEs: "Pequeño", priceModifier: 0 },
      { value: "Medium", valueEs: "Mediano", priceModifier: 500 },
      { value: "Large", valueEs: "Grande", priceModifier: 1000 },
    ],
    isRequired: true,
    sortOrder: 0,
    ...overrides,
  };
}

// ============================================
// Cart Item Factory
// ============================================

export interface CartItemFixture {
  _id: Id<"cartItems">;
  _creationTime: number;
  userId: string;
  productId: Id<"products">;
  quantity: number;
  selectedFields: Array<{
    fieldName: string;
    selectedValue: string | string[] | number;
    priceModifier: number;
  }>;
  customization?: {
    toteSide?: string;
    images: Array<{
      fileId: string;
      position: { x: number; y: number };
      scale: number;
      rotation: number;
    }>;
  };
  itemTotal: number;
}

export function createCartItem(
  userId: string,
  productId: Id<"products">,
  overrides: Partial<CartItemFixture> = {}
): CartItemFixture {
  return {
    _id: createId("cartItems"),
    _creationTime: Date.now(),
    userId,
    productId,
    quantity: 1,
    selectedFields: [
      { fieldName: "Size", selectedValue: "Medium", priceModifier: 500 },
    ],
    itemTotal: 1500, // base 1000 + modifier 500
    ...overrides,
  };
}

// ============================================
// Order Factory
// ============================================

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
  productType: "box" | "tote_bag";
  quantity: number;
  unitPrice: number;
  selectedFields: Array<{
    fieldName: string;
    selectedValue: string | string[] | number;
    priceModifier: number;
  }>;
  customization?: {
    toteSide?: string;
    images: Array<{
      fileId: string;
      position: { x: number; y: number };
      scale: number;
      rotation: number;
    }>;
  };
  itemTotal: number;
}

export interface StatusHistoryEntry {
  status: string;
  timestamp: number;
  adminId?: string;
  note?: string;
}

export interface OrderFixture {
  _id: Id<"orders">;
  _creationTime: number;
  userId: string;
  orderNumber: string;
  stripeCheckoutSessionId: string;
  stripePaymentIntentId: string;
  items: OrderItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  discountCode?: string;
  total: number;
  shippingAddress: ShippingAddress;
  status: "pending" | "accepted" | "sent_to_manufacturer" | "delivered" | "cancelled";
  statusHistory: StatusHistoryEntry[];
  refundId?: string;
  refundAmount?: number;
  refundReason?: string;
  createdAt: number;
  updatedAt: number;
}

let orderCounter = 0;

export function createOrder(
  userId: string,
  overrides: Partial<OrderFixture> = {}
): OrderFixture {
  const now = Date.now();
  const orderNumber = `BT-2024-${String(++orderCounter).padStart(6, "0")}`;

  return {
    _id: createId("orders"),
    _creationTime: now,
    userId,
    orderNumber,
    stripeCheckoutSessionId: `cs_test_${Date.now()}`,
    stripePaymentIntentId: `pi_test_${Date.now()}`,
    items: [
      {
        productId: createId("products"),
        productName: "Custom Box",
        productType: "box",
        quantity: 2,
        unitPrice: 1500,
        selectedFields: [
          { fieldName: "Size", selectedValue: "Medium", priceModifier: 500 },
        ],
        itemTotal: 3000,
      },
    ],
    subtotal: 3000,
    taxAmount: 240, // 8% tax
    discountAmount: 0,
    total: 3240,
    shippingAddress: {
      fullName: "John Doe",
      addressLine1: "123 Main St",
      city: "New York",
      state: "NY",
      zipCode: "10001",
      country: "US",
      phone: "(555) 123-4567",
    },
    status: "pending",
    statusHistory: [
      {
        status: "pending",
        timestamp: now,
        note: "Order placed",
      },
    ],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

export function createShippingAddress(
  overrides: Partial<ShippingAddress> = {}
): ShippingAddress {
  return {
    fullName: "John Doe",
    addressLine1: "123 Main St",
    city: "New York",
    state: "NY",
    zipCode: "10001",
    country: "US",
    phone: "(555) 123-4567",
    ...overrides,
  };
}

// ============================================
// Saved Design Factory
// ============================================

export interface SavedDesignFixture {
  _id: Id<"savedDesigns">;
  _creationTime: number;
  userId: string;
  name: string;
  productId: Id<"products">;
  selectedFields: Array<{
    fieldName: string;
    selectedValue: string | string[] | number;
    priceModifier: number;
  }>;
  customization?: {
    toteSide?: string;
    images: Array<{
      fileId: string;
      position: { x: number; y: number };
      scale: number;
      rotation: number;
    }>;
  };
  thumbnailUrl?: string;
  updatedAt: number;
}

export function createSavedDesign(
  userId: string,
  productId: Id<"products">,
  overrides: Partial<SavedDesignFixture> = {}
): SavedDesignFixture {
  const now = Date.now();
  return {
    _id: createId("savedDesigns"),
    _creationTime: now,
    userId,
    name: "My Design",
    productId,
    selectedFields: [
      { fieldName: "Size", selectedValue: "Large", priceModifier: 1000 },
      { fieldName: "Color", selectedValue: "Blue", priceModifier: 0 },
    ],
    updatedAt: now,
    ...overrides,
  };
}

// ============================================
// Admin Factory
// ============================================

export interface AdminFixture {
  _id: Id<"admins">;
  _creationTime: number;
  userId: string;
  email: string;
  addedAt: number;
  addedBy?: string;
}

export function createAdmin(
  userId: string,
  overrides: Partial<AdminFixture> = {}
): AdminFixture {
  const now = Date.now();
  return {
    _id: createId("admins"),
    _creationTime: now,
    userId,
    email: "admin@example.com",
    addedAt: now,
    ...overrides,
  };
}
