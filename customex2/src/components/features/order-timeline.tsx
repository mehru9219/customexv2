"use client";

import { cn } from "@/lib/utils";
import {
  Clock,
  CheckCircle,
  Truck,
  Package,
  XCircle,
} from "lucide-react";

interface StatusEntry {
  status: string;
  timestamp: number;
  adminId?: string;
  note?: string;
}

interface OrderTimelineProps {
  statusHistory: StatusEntry[];
  currentStatus: string;
}

const statusConfig: Record<
  string,
  {
    label: string;
    description: string;
    color: string;
    bgColor: string;
    icon: typeof Clock;
  }
> = {
  pending: {
    label: "Order Placed",
    description: "Your order has been received",
    color: "text-yellow-600",
    bgColor: "bg-yellow-100",
    icon: Clock,
  },
  accepted: {
    label: "Order Accepted",
    description: "Your order has been confirmed",
    color: "text-green-600",
    bgColor: "bg-green-100",
    icon: CheckCircle,
  },
  sent_to_manufacturer: {
    label: "In Production",
    description: "Your order is being manufactured",
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    icon: Truck,
  },
  delivered: {
    label: "Delivered",
    description: "Your order has been delivered",
    color: "text-green-600",
    bgColor: "bg-green-100",
    icon: Package,
  },
  cancelled: {
    label: "Cancelled",
    description: "Your order has been cancelled",
    color: "text-red-600",
    bgColor: "bg-red-100",
    icon: XCircle,
  },
};

export function OrderTimeline({
  statusHistory,
  currentStatus,
}: OrderTimelineProps) {
  // Sort history by timestamp (oldest first)
  const sortedHistory = [...statusHistory].sort(
    (a, b) => a.timestamp - b.timestamp
  );

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {sortedHistory.map((entry, index) => {
          const config = statusConfig[entry.status] ?? {
            label: entry.status,
            description: "",
            color: "text-gray-600",
            bgColor: "bg-gray-100",
            icon: Clock,
          };
          const Icon = config.icon;
          const isLast = index === sortedHistory.length - 1;
          const isCurrent = entry.status === currentStatus;

          const formattedDate = new Date(entry.timestamp).toLocaleDateString(
            "en-US",
            {
              year: "numeric",
              month: "short",
              day: "numeric",
            }
          );
          const formattedTime = new Date(entry.timestamp).toLocaleTimeString(
            "en-US",
            {
              hour: "numeric",
              minute: "2-digit",
            }
          );

          return (
            <li key={index}>
              <div className="relative pb-8">
                {!isLast && (
                  <span
                    className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-gray-200"
                    aria-hidden="true"
                  />
                )}
                <div className="relative flex space-x-3">
                  <div>
                    <span
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full",
                        isCurrent ? config.bgColor : "bg-gray-100"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4",
                          isCurrent ? config.color : "text-gray-400"
                        )}
                      />
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1">
                    <div>
                      <p
                        className={cn(
                          "text-sm font-medium",
                          isCurrent ? "text-gray-900" : "text-gray-500"
                        )}
                      >
                        {config.label}
                      </p>
                      {config.description && (
                        <p className="text-sm text-gray-500">
                          {config.description}
                        </p>
                      )}
                      {entry.note && (
                        <p className="mt-1 text-sm italic text-gray-500">
                          &quot;{entry.note}&quot;
                        </p>
                      )}
                    </div>
                    <div className="whitespace-nowrap text-right text-sm text-gray-500">
                      <p>{formattedDate}</p>
                      <p>{formattedTime}</p>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Compact horizontal progress indicator
export function OrderProgressBar({ currentStatus }: { currentStatus: string }) {
  const steps = [
    { status: "pending", label: "Placed" },
    { status: "accepted", label: "Accepted" },
    { status: "sent_to_manufacturer", label: "Production" },
    { status: "delivered", label: "Delivered" },
  ];

  const currentIndex = steps.findIndex((s) => s.status === currentStatus);
  const isCancelled = currentStatus === "cancelled";

  if (isCancelled) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-center">
        <XCircle className="mx-auto h-8 w-8 text-red-500" />
        <p className="mt-2 text-sm font-medium text-red-700">Order Cancelled</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex justify-between">
        {steps.map((step, index) => {
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={step.status} className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2",
                  isCompleted
                    ? "border-green-500 bg-green-500 text-white"
                    : "border-gray-300 bg-white text-gray-400"
                )}
              >
                {isCompleted ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <span className="text-sm font-medium">{index + 1}</span>
                )}
              </div>
              <p
                className={cn(
                  "mt-2 text-xs font-medium",
                  isCurrent ? "text-gray-900" : "text-gray-500"
                )}
              >
                {step.label}
              </p>
            </div>
          );
        })}
      </div>
      <div className="relative mt-2">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="h-0.5 w-full bg-gray-200" />
        </div>
        <div
          className="absolute inset-0 flex items-center"
          aria-hidden="true"
        >
          <div
            className="h-0.5 bg-green-500 transition-all duration-500"
            style={{
              width: `${(currentIndex / (steps.length - 1)) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
