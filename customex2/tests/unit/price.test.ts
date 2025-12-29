import { describe, it, expect } from "vitest";
import {
  calculateItemPrice,
  formatPrice,
  parsePriceToCents,
  calculateSubtotal,
  calculateTotal,
} from "@/lib/price";

describe("calculateItemPrice", () => {
  it("calculates price with no modifiers", () => {
    const result = calculateItemPrice(1000, [], 1);
    expect(result).toBe(1000);
  });

  it("calculates price with quantity", () => {
    const result = calculateItemPrice(1000, [], 3);
    expect(result).toBe(3000);
  });

  it("calculates price with single modifier", () => {
    const result = calculateItemPrice(
      1000,
      [{ fieldName: "Size", priceModifier: 500 }],
      1
    );
    expect(result).toBe(1500);
  });

  it("calculates price with multiple modifiers", () => {
    const result = calculateItemPrice(
      1000,
      [
        { fieldName: "Size", priceModifier: 500 },
        { fieldName: "Color", priceModifier: 200 },
        { fieldName: "Finish", priceModifier: 300 },
      ],
      1
    );
    expect(result).toBe(2000);
  });

  it("calculates price with modifiers and quantity", () => {
    const result = calculateItemPrice(
      1000,
      [
        { fieldName: "Size", priceModifier: 500 },
        { fieldName: "Color", priceModifier: 200 },
      ],
      2
    );
    expect(result).toBe(3400); // (1000 + 500 + 200) * 2 = 3400
  });

  it("handles zero base price", () => {
    const result = calculateItemPrice(
      0,
      [{ fieldName: "Premium", priceModifier: 1000 }],
      1
    );
    expect(result).toBe(1000);
  });

  it("handles negative modifiers (discounts)", () => {
    const result = calculateItemPrice(
      1000,
      [{ fieldName: "Discount", priceModifier: -200 }],
      1
    );
    expect(result).toBe(800);
  });
});

describe("formatPrice", () => {
  it("formats cents to dollars with default locale", () => {
    expect(formatPrice(1000)).toBe("$10.00");
  });

  it("formats cents with decimals", () => {
    expect(formatPrice(1299)).toBe("$12.99");
  });

  it("formats zero", () => {
    expect(formatPrice(0)).toBe("$0.00");
  });

  it("formats large amounts", () => {
    expect(formatPrice(1000000)).toBe("$10,000.00");
  });

  it("formats small amounts", () => {
    expect(formatPrice(1)).toBe("$0.01");
  });

  it("formats with en-US locale explicitly", () => {
    expect(formatPrice(1500, "en-US")).toBe("$15.00");
  });
});

describe("parsePriceToCents", () => {
  it("parses dollar string to cents", () => {
    expect(parsePriceToCents("12.99")).toBe(1299);
  });

  it("parses whole dollar string", () => {
    expect(parsePriceToCents("10.00")).toBe(1000);
  });

  it("parses cents-only input", () => {
    expect(parsePriceToCents("1299")).toBe(1299);
  });

  it("parses with dollar sign", () => {
    expect(parsePriceToCents("$12.99")).toBe(1299);
  });

  it("parses with commas", () => {
    expect(parsePriceToCents("$1,299.99")).toBe(129999);
  });

  it("parses with spaces", () => {
    expect(parsePriceToCents("$ 12.99")).toBe(1299);
  });

  it("handles zero", () => {
    expect(parsePriceToCents("0")).toBe(0);
  });

  it("rounds to nearest cent", () => {
    expect(parsePriceToCents("12.995")).toBe(1300);
  });
});

describe("calculateSubtotal", () => {
  it("calculates subtotal from single item", () => {
    const items = [{ itemTotal: 1000 }];
    expect(calculateSubtotal(items)).toBe(1000);
  });

  it("calculates subtotal from multiple items", () => {
    const items = [
      { itemTotal: 1000 },
      { itemTotal: 2000 },
      { itemTotal: 500 },
    ];
    expect(calculateSubtotal(items)).toBe(3500);
  });

  it("handles empty array", () => {
    expect(calculateSubtotal([])).toBe(0);
  });

  it("handles items with zero total", () => {
    const items = [{ itemTotal: 0 }, { itemTotal: 1000 }];
    expect(calculateSubtotal(items)).toBe(1000);
  });
});

describe("calculateTotal", () => {
  it("calculates total with tax and no discount", () => {
    const result = calculateTotal(10000, 800, 0);
    expect(result).toBe(10800);
  });

  it("calculates total with discount and no tax", () => {
    const result = calculateTotal(10000, 0, 1000);
    expect(result).toBe(9000);
  });

  it("calculates total with both tax and discount", () => {
    const result = calculateTotal(10000, 800, 500);
    expect(result).toBe(10300); // 10000 + 800 - 500 = 10300
  });

  it("handles zero subtotal", () => {
    const result = calculateTotal(0, 0, 0);
    expect(result).toBe(0);
  });

  it("handles discount larger than subtotal (rare edge case)", () => {
    const result = calculateTotal(1000, 0, 1500);
    expect(result).toBe(-500); // Business logic should prevent this
  });
});
