"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../../../../convex/_generated/api";
import { Id } from "../../../../../../convex/_generated/dataModel";
import { OrderStatusBadge } from "@/components/features/order-status-badge";
import {
  OrderTimeline,
  OrderProgressBar,
} from "@/components/features/order-timeline";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/price";
import { ArrowLeft, Package, MapPin, Receipt } from "lucide-react";

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params.id as string;

  const order = useQuery(api.orders.getById, {
    orderId: orderId as Id<"orders">,
  });

  const isLoading = order === undefined;

  if (isLoading) {
    return <OrderDetailSkeleton />;
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
          <Package className="mx-auto h-16 w-16 text-gray-400" />
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            Order not found
          </h2>
          <p className="mt-2 text-gray-600">
            This order doesn&apos;t exist or you don&apos;t have permission to
            view it.
          </p>
          <Button asChild className="mt-6">
            <Link href="/dashboard/orders">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Orders
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(order.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Back Link */}
      <Link
        href="/dashboard/orders"
        className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        Back to Orders
      </Link>

      {/* Order Header */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Order {order.orderNumber}
            </h1>
            <p className="mt-1 text-gray-600">Placed on {formattedDate}</p>
          </div>
          <OrderStatusBadge status={order.status} size="md" />
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <OrderProgressBar currentStatus={order.status} />
        </div>
      </div>

      {/* Order Items */}
      <div className="rounded-lg border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <Package className="h-5 w-5" />
            Items ({order.items.length})
          </h2>
        </div>
        <div className="divide-y divide-gray-100">
          {order.items.map((item, index) => (
            <div key={index} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{item.productName}</p>
                  <p className="text-sm text-gray-500">
                    {item.productType === "box" ? "Custom Box" : "Tote Bag"} ×{" "}
                    {item.quantity}
                  </p>
                  {item.selectedFields.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {item.selectedFields.map((field, fieldIndex) => (
                        <p key={fieldIndex} className="text-sm text-gray-500">
                          {field.fieldName}:{" "}
                          <span className="text-gray-700">
                            {Array.isArray(field.selectedValue)
                              ? field.selectedValue.join(", ")
                              : field.selectedValue}
                          </span>
                          {field.priceModifier > 0 && (
                            <span className="ml-1 text-gray-400">
                              (+{formatPrice(field.priceModifier)})
                            </span>
                          )}
                        </p>
                      ))}
                    </div>
                  )}
                  {item.customization && item.customization.images.length > 0 && (
                    <p className="mt-1 text-sm text-blue-600">
                      {item.customization.images.length} custom image(s) applied
                      {item.customization.toteSide &&
                        ` (${item.customization.toteSide === "front_back" ? "Front & Back" : "Front Only"})`}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">
                    {formatPrice(item.itemTotal)}
                  </p>
                  <p className="text-sm text-gray-500">
                    {formatPrice(item.unitPrice)} each
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Shipping Address */}
        <div className="rounded-lg border border-gray-200 bg-white">
          <div className="border-b border-gray-200 p-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
              <MapPin className="h-5 w-5" />
              Shipping Address
            </h2>
          </div>
          <div className="p-4">
            <p className="font-medium text-gray-900">
              {order.shippingAddress.fullName}
            </p>
            <p className="mt-1 text-gray-600">
              {order.shippingAddress.addressLine1}
            </p>
            {order.shippingAddress.addressLine2 && (
              <p className="text-gray-600">
                {order.shippingAddress.addressLine2}
              </p>
            )}
            <p className="text-gray-600">
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.zipCode}
            </p>
            <p className="text-gray-600">{order.shippingAddress.country}</p>
            <p className="mt-2 text-gray-600">{order.shippingAddress.phone}</p>
          </div>
        </div>

        {/* Order Summary */}
        <div className="rounded-lg border border-gray-200 bg-white">
          <div className="border-b border-gray-200 p-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
              <Receipt className="h-5 w-5" />
              Order Summary
            </h2>
          </div>
          <div className="p-4 space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>
                  Discount
                  {order.discountCode && (
                    <span className="ml-1 text-sm">({order.discountCode})</span>
                  )}
                </span>
                <span>-{formatPrice(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600">
              <span>Tax</span>
              <span>{formatPrice(order.taxAmount)}</span>
            </div>
            <div className="border-t border-gray-200 pt-2 mt-2">
              <div className="flex justify-between text-lg font-semibold text-gray-900">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
            {order.refundAmount && order.refundAmount > 0 && (
              <div className="border-t border-gray-200 pt-2 mt-2">
                <div className="flex justify-between text-red-600">
                  <span>Refunded</span>
                  <span>-{formatPrice(order.refundAmount)}</span>
                </div>
                {order.refundReason && (
                  <p className="text-sm text-gray-500 mt-1">
                    Reason: {order.refundReason}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Timeline */}
      <div className="rounded-lg border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-4">
          <h2 className="text-lg font-semibold text-gray-900">Order History</h2>
        </div>
        <div className="p-4">
          <OrderTimeline
            statusHistory={order.statusHistory}
            currentStatus={order.status}
          />
        </div>
      </div>
    </div>
  );
}

function OrderDetailSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Skeleton className="h-5 w-32" />

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-start justify-between">
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="mt-2 h-4 w-32" />
          </div>
          <Skeleton className="h-8 w-24" />
        </div>
        <Skeleton className="mt-6 h-12 w-full" />
      </div>

      <div className="rounded-lg border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-4">
          <Skeleton className="h-6 w-24" />
        </div>
        <div className="p-4 space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <Skeleton className="h-6 w-40 mb-4" />
          <Skeleton className="h-32 w-full" />
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <Skeleton className="h-6 w-32 mb-4" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    </div>
  );
}
