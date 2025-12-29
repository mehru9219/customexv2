"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../../convex/_generated/api";
import { Id } from "../../../../../../convex/_generated/dataModel";
import { OrderStatusBadge } from "@/components/features/order-status-badge";
import { OrderTimeline } from "@/components/features/order-timeline";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/price";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  ArrowLeft,
  Package,
  MapPin,
  Receipt,
  CheckCircle,
  XCircle,
  Truck,
  Factory,
} from "lucide-react";

type OrderStatus =
  | "pending"
  | "accepted"
  | "sent_to_manufacturer"
  | "delivered"
  | "cancelled";

const statusActions: {
  from: OrderStatus[];
  to: OrderStatus;
  label: string;
  icon: typeof CheckCircle;
  color: string;
  requiresNote?: boolean;
}[] = [
  {
    from: ["pending"],
    to: "accepted",
    label: "Accept Order",
    icon: CheckCircle,
    color: "bg-green-600 hover:bg-green-700",
  },
  {
    from: ["pending", "accepted"],
    to: "cancelled",
    label: "Cancel & Refund",
    icon: XCircle,
    color: "bg-red-600 hover:bg-red-700",
    requiresNote: true,
  },
  {
    from: ["accepted"],
    to: "sent_to_manufacturer",
    label: "Send to Manufacturer",
    icon: Factory,
    color: "bg-blue-600 hover:bg-blue-700",
  },
  {
    from: ["sent_to_manufacturer"],
    to: "delivered",
    label: "Mark Delivered",
    icon: Truck,
    color: "bg-green-600 hover:bg-green-700",
  },
];

export default function AdminOrderDetailPage() {
  const params = useParams();
  const orderId = params.id as Id<"orders">;

  const order = useQuery(api.orders.getAdminOrderById, { orderId });
  const updateStatusMutation = useMutation(api.orders.updateStatus);

  const [isUpdating, setIsUpdating] = useState(false);
  const [noteInput, setNoteInput] = useState("");
  const [showNoteModal, setShowNoteModal] = useState<OrderStatus | null>(null);

  const isLoading = order === undefined;

  const handleStatusUpdate = async (newStatus: OrderStatus, note?: string) => {
    setIsUpdating(true);
    try {
      await updateStatusMutation({
        orderId,
        status: newStatus,
        note,
      });
      toast.success(`Order ${newStatus.replace("_", " ")}`);
      setShowNoteModal(null);
      setNoteInput("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update order"
      );
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center">
        <p className="text-gray-600">Order not found</p>
        <Button asChild className="mt-4">
          <Link href="/admin/orders">Back to Orders</Link>
        </Button>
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

  const availableActions = statusActions.filter((action) =>
    action.from.includes(order.status)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/orders"
            className="rounded p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {order.orderNumber}
            </h1>
            <p className="text-gray-500">{formattedDate}</p>
          </div>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="space-y-6 lg:col-span-2">
          {/* Actions */}
          {availableActions.length > 0 && (
            <div className="rounded-lg border border-gray-200 bg-white p-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Actions
              </h2>
              <div className="flex flex-wrap gap-3">
                {availableActions.map((action) => (
                  <Button
                    key={action.to}
                    onClick={() => {
                      if (action.requiresNote) {
                        setShowNoteModal(action.to);
                      } else {
                        handleStatusUpdate(action.to);
                      }
                    }}
                    disabled={isUpdating}
                    className={cn("text-white", action.color)}
                  >
                    <action.icon className="mr-2 h-4 w-4" />
                    {action.label}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Order Items */}
          <div className="rounded-lg border border-gray-200 bg-white">
            <div className="border-b border-gray-200 px-6 py-4">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                <Package className="h-5 w-5" />
                Items ({order.items.length})
              </h2>
            </div>
            <div className="divide-y divide-gray-100">
              {order.items.map((item, index) => (
                <div key={index} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {item.productName}
                      </p>
                      <p className="text-sm text-gray-500">
                        {item.productType === "box" ? "Custom Box" : "Tote Bag"}{" "}
                        × {item.quantity}
                      </p>
                      {item.selectedFields.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {item.selectedFields.map((field, fieldIndex) => (
                            <p
                              key={fieldIndex}
                              className="text-sm text-gray-500"
                            >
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
                      {item.customization &&
                        item.customization.images.length > 0 && (
                          <div className="mt-2">
                            <p className="text-sm text-blue-600">
                              {item.customization.images.length} custom image(s)
                              {item.customization.toteSide &&
                                ` (${item.customization.toteSide === "front_back" ? "Front & Back" : "Front Only"})`}
                            </p>
                            <Button
                              variant="outline"
                              size="sm"
                              className="mt-2"
                              onClick={() => {
                                // TODO: Implement image download
                                toast.info("Image download coming soon");
                              }}
                            >
                              Download Images
                            </Button>
                          </div>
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

          {/* Status Timeline */}
          <div className="rounded-lg border border-gray-200 bg-white">
            <div className="border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Order History
              </h2>
            </div>
            <div className="p-6">
              <OrderTimeline
                statusHistory={order.statusHistory}
                currentStatus={order.status}
              />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Shipping Address */}
          <div className="rounded-lg border border-gray-200 bg-white">
            <div className="border-b border-gray-200 px-6 py-4">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                <MapPin className="h-5 w-5" />
                Shipping
              </h2>
            </div>
            <div className="p-6">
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
              <p className="mt-2 text-gray-600">
                {order.shippingAddress.phone}
              </p>
            </div>
          </div>

          {/* Order Summary */}
          <div className="rounded-lg border border-gray-200 bg-white">
            <div className="border-b border-gray-200 px-6 py-4">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                <Receipt className="h-5 w-5" />
                Summary
              </h2>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>
                    Discount
                    {order.discountCode && (
                      <span className="ml-1 text-sm">
                        ({order.discountCode})
                      </span>
                    )}
                  </span>
                  <span>-{formatPrice(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Tax</span>
                <span>{formatPrice(order.taxAmount)}</span>
              </div>
              <div className="border-t border-gray-200 pt-3">
                <div className="flex justify-between text-lg font-semibold text-gray-900">
                  <span>Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
              {order.refundAmount && order.refundAmount > 0 && (
                <div className="border-t border-gray-200 pt-3">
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

          {/* Payment Info */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-3 text-lg font-semibold text-gray-900">
              Payment
            </h2>
            <div className="space-y-2 text-sm">
              <p className="text-gray-600">
                <span className="font-medium">Stripe Session:</span>
                <br />
                <span className="font-mono text-xs">
                  {order.stripeCheckoutSessionId.slice(0, 30)}...
                </span>
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Payment Intent:</span>
                <br />
                <span className="font-mono text-xs">
                  {order.stripePaymentIntentId.slice(0, 30)}...
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-md rounded-lg bg-white p-6">
            <h3 className="text-lg font-semibold text-gray-900">
              {showNoteModal === "cancelled" ? "Cancel Order" : "Add Note"}
            </h3>
            <p className="mt-2 text-gray-600">
              {showNoteModal === "cancelled"
                ? "Please provide a reason for cancellation. This will initiate a refund."
                : "Add an optional note for this status change."}
            </p>
            <textarea
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              className="mt-4 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              rows={3}
              placeholder={
                showNoteModal === "cancelled"
                  ? "Reason for cancellation..."
                  : "Optional note..."
              }
            />
            <div className="mt-4 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowNoteModal(null);
                  setNoteInput("");
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => handleStatusUpdate(showNoteModal, noteInput)}
                disabled={
                  isUpdating ||
                  (showNoteModal === "cancelled" && !noteInput.trim())
                }
                className={
                  showNoteModal === "cancelled"
                    ? "bg-red-600 hover:bg-red-700"
                    : ""
                }
              >
                {isUpdating ? "Processing..." : "Confirm"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
