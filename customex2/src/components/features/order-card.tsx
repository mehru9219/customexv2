"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/price";
import { OrderStatusBadge } from "./order-status-badge";
import { Id } from "../../../convex/_generated/dataModel";
import { ChevronRight } from "lucide-react";

interface OrderCardProps {
  orderId: Id<"orders">;
  orderNumber: string;
  status: string;
  total: number;
  itemCount: number;
  createdAt: number;
}

export function OrderCard({
  orderId,
  orderNumber,
  status,
  total,
  itemCount,
  createdAt,
}: OrderCardProps) {
  const formattedDate = new Date(createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <Link
      href={`/dashboard/orders/${orderId}`}
      className="block rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="font-semibold text-gray-900">{orderNumber}</p>
          <p className="text-sm text-gray-500">{formattedDate}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-semibold text-gray-900">{formatPrice(total)}</p>
            <p className="text-sm text-gray-500">
              {itemCount} item{itemCount !== 1 ? "s" : ""}
            </p>
          </div>
          <OrderStatusBadge status={status} />
          <ChevronRight className="h-5 w-5 text-gray-400" />
        </div>
      </div>
    </Link>
  );
}

export function OrderCardSkeleton() {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right space-y-2">
            <div className="h-5 w-20 animate-pulse rounded bg-gray-200" />
            <div className="h-4 w-16 animate-pulse rounded bg-gray-200" />
          </div>
          <div className="h-6 w-20 animate-pulse rounded-full bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
