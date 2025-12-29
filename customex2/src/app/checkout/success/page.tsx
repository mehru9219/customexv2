"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/price";
import { CheckCircle, Package, ArrowRight } from "lucide-react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const order = useQuery(
    api.orders.getBySessionId,
    sessionId ? { sessionId } : "skip"
  );

  // Loading state
  if (order === undefined) {
    return <SuccessSkeleton />;
  }

  // No order found
  if (!order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100">
          <Package className="h-8 w-8 text-yellow-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          Processing Your Order
        </h1>
        <p className="mt-4 text-gray-600">
          Your order is being processed. You will receive a confirmation email
          shortly.
        </p>
        <Button asChild className="mt-8">
          <Link href="/dashboard/orders">View Orders</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      {/* Success Icon */}
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          Thank You for Your Order!
        </h1>
        <p className="mt-2 text-gray-600">
          Your order has been placed successfully.
        </p>
      </div>

      {/* Order Details */}
      <div className="mt-8 rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between border-b pb-4">
          <div>
            <p className="text-sm text-gray-500">Order Number</p>
            <p className="text-lg font-semibold text-gray-900">
              {order.orderNumber}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatPrice(order.total)}
            </p>
          </div>
        </div>

        {/* Order Items */}
        <div className="mt-4 space-y-3">
          <p className="text-sm font-medium text-gray-700">
            {order.items.length} item{order.items.length !== 1 ? "s" : ""}
          </p>
          {order.items.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between text-sm"
            >
              <div>
                <span className="font-medium">{item.productName}</span>
                <span className="ml-2 text-gray-500">x{item.quantity}</span>
              </div>
              <span>{formatPrice(item.itemTotal)}</span>
            </div>
          ))}
        </div>

        {/* Shipping Address */}
        <div className="mt-4 border-t pt-4">
          <p className="text-sm font-medium text-gray-700">Shipping to:</p>
          <p className="mt-1 text-sm text-gray-600">
            {order.shippingAddress.fullName}
            <br />
            {order.shippingAddress.addressLine1}
            {order.shippingAddress.addressLine2 && (
              <>
                <br />
                {order.shippingAddress.addressLine2}
              </>
            )}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.zipCode}
          </p>
        </div>

        {/* Order Status */}
        <div className="mt-4 border-t pt-4">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-yellow-500" />
            <span className="text-sm font-medium text-gray-700">
              Status: Pending
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            We&apos;ll email you when your order has been accepted.
          </p>
        </div>
      </div>

      {/* Confirmation Email Notice */}
      <p className="mt-6 text-center text-sm text-gray-600">
        A confirmation email has been sent to your email address.
      </p>

      {/* Actions */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button asChild>
          <Link href="/dashboard/orders">
            View Order Details
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/products">Continue Shopping</Link>
        </Button>
      </div>
    </div>
  );
}

function SuccessSkeleton() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="text-center">
        <Skeleton className="mx-auto h-16 w-16 rounded-full" />
        <Skeleton className="mx-auto mt-6 h-8 w-64" />
        <Skeleton className="mx-auto mt-2 h-5 w-48" />
      </div>
      <div className="mt-8 rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex justify-between border-b pb-4">
          <div>
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-1 h-6 w-32" />
          </div>
          <div className="text-right">
            <Skeleton className="ml-auto h-4 w-16" />
            <Skeleton className="ml-auto mt-1 h-6 w-24" />
          </div>
        </div>
        <div className="mt-4 space-y-3">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
      <div className="mt-8 flex justify-center gap-3">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-10 w-40" />
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<SuccessSkeleton />}>
      <SuccessContent />
    </Suspense>
  );
}
