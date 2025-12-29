"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { shippingAddressSchema, US_STATES } from "@/lib/validations";
import { formatPrice } from "@/lib/price";
import { ArrowLeft, ShoppingBag, Lock, CreditCard } from "lucide-react";
import type { ShippingAddress } from "@/lib/validations";

function CheckoutContent() {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const discountCode = searchParams.get("discount");

  const { items, isLoading: isCartLoading, isEmpty, subtotal } = useCart();
  const createCheckoutSession = useMutation(api.stripe.createCheckoutSession);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<ShippingAddress>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: undefined,
      zipCode: "",
      country: "US",
      phone: "",
    },
  });

  // Redirect if not signed in
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push("/sign-in?redirect=/checkout");
    }
  }, [isLoaded, isSignedIn, router]);

  // Redirect if cart is empty
  useEffect(() => {
    if (!isCartLoading && isEmpty) {
      router.push("/cart");
    }
  }, [isCartLoading, isEmpty, router]);

  const onSubmit = async (data: ShippingAddress) => {
    setIsSubmitting(true);

    try {
      const result = await createCheckoutSession({
        shippingAddress: data,
        discountCode: discountCode || undefined,
      });

      // Redirect to Stripe Checkout
      if (result.url) {
        window.location.href = result.url;
      } else {
        toast.error("Failed to create checkout session");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to proceed to payment"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Loading state
  if (!isLoaded || isCartLoading) {
    return <CheckoutSkeleton />;
  }

  // Not signed in - will redirect
  if (!isSignedIn) {
    return <CheckoutSkeleton />;
  }

  // Empty cart - will redirect
  if (isEmpty) {
    return <CheckoutSkeleton />;
  }

  // Calculate totals
  const taxRate = 0.08; // 8% tax estimate
  const taxAmount = Math.round(subtotal * taxRate);
  const discountAmount = discountCode ? Math.round(subtotal * 0.1) : 0; // Mock 10% discount
  const total = subtotal + taxAmount - discountAmount;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back link */}
      <Link
        href="/cart"
        className="mb-6 inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        Back to Cart
      </Link>

      <h1 className="mb-8 text-2xl font-bold text-gray-900">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Shipping Address Form */}
        <div className="order-2 lg:order-1">
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-6 text-lg font-semibold text-gray-900">
              Shipping Address
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Full Name */}
              <Input
                id="fullName"
                label="Full Name"
                required
                {...register("fullName")}
                error={errors.fullName?.message}
                placeholder="John Doe"
              />

              {/* Address Line 1 */}
              <Input
                id="addressLine1"
                label="Street Address"
                required
                {...register("addressLine1")}
                error={errors.addressLine1?.message}
                placeholder="123 Main St"
              />

              {/* Address Line 2 */}
              <Input
                id="addressLine2"
                label="Apartment, suite, etc. (optional)"
                {...register("addressLine2")}
                error={errors.addressLine2?.message}
                placeholder="Apt 4B"
              />

              {/* City, State, ZIP */}
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  id="city"
                  label="City"
                  required
                  {...register("city")}
                  error={errors.city?.message}
                  placeholder="New York"
                />

                <div>
                  <label
                    htmlFor="state"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    State <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="state"
                    {...register("state")}
                    className={`w-full rounded-lg border px-3 py-2 text-sm ${
                      errors.state
                        ? "border-red-500 focus:ring-red-200"
                        : "border-gray-300 focus:ring-blue-200"
                    } focus:outline-none focus:ring-2`}
                  >
                    <option value="">Select state</option>
                    {US_STATES.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                  {errors.state && (
                    <p className="mt-1 text-sm text-red-500">
                      {errors.state.message}
                    </p>
                  )}
                </div>

                <Input
                  id="zipCode"
                  label="ZIP Code"
                  required
                  {...register("zipCode")}
                  error={errors.zipCode?.message}
                  placeholder="10001"
                />
              </div>

              {/* Phone */}
              <Input
                id="phone"
                label="Phone Number"
                required
                type="tel"
                {...register("phone")}
                error={errors.phone?.message}
                placeholder="(555) 123-4567"
              />

              {/* Hidden country field */}
              <input type="hidden" {...register("country")} value="US" />

              {/* Submit Button */}
              <Button
                type="submit"
                className="mt-6 w-full"
                size="lg"
                loading={isSubmitting}
                disabled={isSubmitting}
              >
                <Lock className="mr-2 h-4 w-4" />
                Pay {formatPrice(total)}
              </Button>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                <CreditCard className="h-4 w-4" />
                <span>Secure payment powered by Stripe</span>
              </div>
            </form>
          </div>
        </div>

        {/* Order Summary */}
        <div className="order-1 lg:order-2">
          <div className="sticky top-24 rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-6 text-lg font-semibold text-gray-900">
              Order Summary
            </h2>

            {/* Cart Items */}
            <div className="max-h-64 space-y-4 overflow-y-auto">
              {items.map((item) => (
                <div key={item._id} className="flex gap-3">
                  <div className="h-16 w-16 flex-shrink-0 rounded-lg bg-gray-100 flex items-center justify-center">
                    <span className="text-2xl">
                      {item.product.type === "box" ? "📦" : "👜"}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">
                      {item.product.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="font-medium text-gray-900">
                    {formatPrice(item.itemTotal)}
                  </p>
                </div>
              ))}
            </div>

            <div className="my-4 border-t border-gray-200" />

            {/* Price Breakdown */}
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              {discountCode && discountAmount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount ({discountCode})</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Estimated Tax</span>
                <span>{formatPrice(taxAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className="text-gray-500">Free</span>
              </div>
            </div>

            <div className="my-4 border-t border-gray-200" />

            <div className="flex justify-between">
              <span className="text-lg font-semibold">Total</span>
              <span className="text-lg font-bold">{formatPrice(total)}</span>
            </div>

            <p className="mt-4 text-center text-xs text-gray-500">
              Final tax calculated at payment
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="mb-6 h-5 w-24" />
      <Skeleton className="mb-8 h-8 w-32" />
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="order-2 lg:order-1">
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <Skeleton className="mb-6 h-6 w-40" />
            <div className="space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <div className="grid gap-4 sm:grid-cols-3">
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <Skeleton className="mb-6 h-6 w-32" />
            <div className="space-y-4">
              <div className="flex gap-3">
                <Skeleton className="h-16 w-16 rounded-lg" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="mt-2 h-3 w-12" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
            <div className="my-4 border-t" />
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutContent />
    </Suspense>
  );
}
