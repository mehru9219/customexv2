"use client";

import { cn } from "@/lib/utils";
import {
  Clock,
  CheckCircle,
  Truck,
  Package,
  XCircle,
} from "lucide-react";

type OrderStatus =
  | "pending"
  | "accepted"
  | "sent_to_manufacturer"
  | "delivered"
  | "cancelled";

interface OrderStatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

const statusConfig: Record<
  OrderStatus,
  {
    label: string;
    bgColor: string;
    textColor: string;
    icon: typeof Clock;
  }
> = {
  pending: {
    label: "Pending",
    bgColor: "bg-yellow-100",
    textColor: "text-yellow-800",
    icon: Clock,
  },
  accepted: {
    label: "Accepted",
    bgColor: "bg-green-100",
    textColor: "text-green-800",
    icon: CheckCircle,
  },
  sent_to_manufacturer: {
    label: "In Production",
    bgColor: "bg-blue-100",
    textColor: "text-blue-800",
    icon: Truck,
  },
  delivered: {
    label: "Delivered",
    bgColor: "bg-green-100",
    textColor: "text-green-800",
    icon: Package,
  },
  cancelled: {
    label: "Cancelled",
    bgColor: "bg-red-100",
    textColor: "text-red-800",
    icon: XCircle,
  },
};

export function OrderStatusBadge({ status, size = "md" }: OrderStatusBadgeProps) {
  const config = statusConfig[status as OrderStatus] ?? {
    label: status,
    bgColor: "bg-gray-100",
    textColor: "text-gray-800",
    icon: Clock,
  };

  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium",
        config.bgColor,
        config.textColor,
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm"
      )}
    >
      <Icon className={size === "sm" ? "h-3 w-3" : "h-4 w-4"} />
      {config.label}
    </span>
  );
}

// Status dot indicator for timeline
export function StatusDot({ status }: { status: string }) {
  const colorMap: Record<string, string> = {
    pending: "bg-yellow-500",
    accepted: "bg-green-500",
    sent_to_manufacturer: "bg-blue-500",
    delivered: "bg-green-600",
    cancelled: "bg-red-500",
  };

  return (
    <div
      className={cn(
        "h-3 w-3 rounded-full",
        colorMap[status] ?? "bg-gray-400"
      )}
    />
  );
}
