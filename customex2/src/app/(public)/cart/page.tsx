"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useCart } from "@/hooks/use-cart";
import { CartItem, CartItemSkeleton } from "@/components/features/cart-item";
import { DiscountCode } from "@/components/features/discount-code";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/price";
import { ShoppingBag, ArrowRight, Trash2 } from "lucide-react";

export default function CartPage() {
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const t = useTranslations("cart");
  const tAuth = useTranslations("auth");
  const tCommon = useTranslations("common");
  const {
    items,
    isLoading,
    isEmpty,
    formattedSubtotal,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
    isPending,
    undoRemoval,
    canUndo,
  } = useCart();

  // Discount state - will be validated on the checkout page via Stripe
  const [discountCode, setDiscountCode] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  const handleQuantityChange = async (
    cartItemId: Parameters<typeof updateQuantity>[0],
    quantity: number
  ) => {
    try {
      await updateQuantity(cartItemId, quantity);
    } catch (error) {
      toast.error("Failed to update quantity");
      console.error(error);
    }
  };

  const handleRemove = async (
    cartItemId: Parameters<typeof removeItem>[0],
    productName: string
  ) => {
    try {
      await removeItem(cartItemId);

      // Show toast with undo option
      toast.success(`${productName} removed from cart`, {
        duration: 5000,
        action: {
          label: "Undo",
          onClick: async () => {
            try {
              await undoRemoval();
              toast.success("Item restored to cart");
            } catch (error) {
              toast.error("Failed to restore item");
              console.error(error);
            }
          },
        },
      });
    } catch (error) {
      toast.error("Failed to remove item");
      console.error(error);
    }
  };

  const handleClearCart = async () => {
    if (!confirm("Are you sure you want to clear your entire cart?")) {
      return;
    }

    try {
      const result = await clearCart();
      toast.success(`${result.itemsRemoved} item(s) removed from cart`);
    } catch (error) {
      toast.error("Failed to clear cart");
      console.error(error);
    }
  };

  const handleCheckout = () => {
    if (!isSignedIn) {
      router.push("/sign-in?redirect=/checkout");
      return;
    }
    // Pass discount code via URL params if applied
    const checkoutUrl = discountCode
      ? `/checkout?discount=${encodeURIComponent(discountCode)}`
      : "/checkout";
    router.push(checkoutUrl);
  };

  // Handle discount code application
  // Note: Full validation happens on checkout via Stripe
  // This is a preliminary check for UX
  const handleApplyDiscount = async (
    code: string
  ): Promise<{ success: boolean; error?: string }> => {
    // For now, we accept any non-empty code and validate on checkout
    // In a production app, you'd call an API to validate the code
    // Stripe coupons are validated when creating the checkout session

    // Basic validation
    if (code.length < 3) {
      return { success: false, error: "Code must be at least 3 characters" };
    }

    // Mock validation - in real implementation, call Stripe API
    // For demo purposes, we accept codes starting with "SAVE" or "DISCOUNT"
    const validPrefixes = ["SAVE", "DISCOUNT", "PROMO", "OFF"];
    const isLikelyValid = validPrefixes.some((prefix) =>
      code.toUpperCase().startsWith(prefix)
    );

    if (isLikelyValid) {
      setDiscountCode(code);
      // Mock discount amount (10% of subtotal)
      setDiscountAmount(Math.round(subtotal * 0.1));
      toast.success("Discount code applied! Final discount calculated at checkout.");
      return { success: true };
    }

    // Still accept it but show info
    setDiscountCode(code);
    setDiscountAmount(0);
    toast.info("Code saved. Discount will be verified at checkout.");
    return { success: true };
  };

  const handleRemoveDiscount = () => {
    setDiscountCode(null);
    setDiscountAmount(0);
    toast.success("Discount code removed");
  };

  // Not signed in
  if (!isSignedIn) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-md text-center">
          <ShoppingBag className="mx-auto h-16 w-16 text-gray-400" />
          <h1 className="mt-4 text-2xl font-bold text-gray-900">
            {tAuth("signIn")}
          </h1>
          <p className="mt-2 text-gray-600">
            {t("empty")}
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Button asChild>
              <Link href="/sign-in?redirect=/cart">{tAuth("signIn")}</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/sign-up?redirect=/cart">{tAuth("signUp")}</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 text-2xl font-bold text-gray-900">{t("title")}</h1>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <CartItemSkeleton />
            <CartItemSkeleton />
          </div>
          <div className="h-48 animate-pulse rounded-lg bg-gray-200" />
        </div>
      </div>
    );
  }

  // Empty cart
  if (isEmpty) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-md text-center">
          <ShoppingBag className="mx-auto h-16 w-16 text-gray-400" />
          <h1 className="mt-4 text-2xl font-bold text-gray-900">
            {t("empty")}
          </h1>
          <p className="mt-2 text-gray-600">
            {t("continueShopping")}
          </p>
          <Button className="mt-6" asChild>
            <Link href="/products">
              {t("continueShopping")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  // Cart with items
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          {t("title")} ({items.length})
        </h1>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleClearCart}
          className="text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          {tCommon("clear")}
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <CartItem
              key={item._id}
              cartItemId={item._id}
              product={item.product}
              quantity={item.quantity}
              selectedFields={item.selectedFields}
              customization={item.customization}
              itemTotal={item.itemTotal}
              isPending={isPending(item._id)}
              onQuantityChange={(quantity) =>
                handleQuantityChange(item._id, quantity)
              }
              onRemove={() => handleRemove(item._id, item.product.name)}
            />
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-gray-900">
              {t("orderTotal")}
            </h2>

            <div className="mt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t("subtotal")}</span>
                <span className="font-medium">{formattedSubtotal}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>{t("discount")}</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t("tax")}</span>
                <span className="text-gray-500">-</span>
              </div>
            </div>

            <div className="my-4 border-t border-gray-200" />

            {/* Discount Code */}
            <div className="mb-4">
              <DiscountCode
                appliedCode={discountCode}
                discountAmount={discountAmount}
                onApply={handleApplyDiscount}
                onRemove={handleRemoveDiscount}
              />
            </div>

            <div className="my-4 border-t border-gray-200" />

            <div className="flex justify-between">
              <span className="text-lg font-semibold">{t("total")}</span>
              <span className="text-lg font-bold">
                {formatPrice(Math.max(0, subtotal - discountAmount))}
              </span>
            </div>

            <Button
              className="mt-6 w-full"
              size="lg"
              onClick={handleCheckout}
            >
              {t("proceedToCheckout")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <p className="mt-4 text-center text-xs text-gray-500">
              {t("secureCheckout")}
            </p>
          </div>
        </div>
      </div>

      {/* Continue Shopping */}
      <div className="mt-8 text-center">
        <Link
          href="/products"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← {t("continueShopping")}
        </Link>
      </div>
    </div>
  );
}
