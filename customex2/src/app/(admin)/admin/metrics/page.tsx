"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import {
  BarChart3,
  TrendingUp,
  ShoppingCart,
  Package,
  DollarSign,
  Users,
} from "lucide-react";
import { formatPrice } from "@/lib/price";

export default function AdminMetricsPage() {
  const stats = useQuery(api.orders.getAdminStats);

  if (!stats) {
    return (
      <div className="p-6">
        <h1 className="mb-6 text-2xl font-bold">Metrics Dashboard</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-lg bg-gray-200"
            />
          ))}
        </div>
      </div>
    );
  }

  const metricsCards = [
    {
      title: "Total Orders",
      value: stats.totalOrders.toString(),
      icon: ShoppingCart,
      color: "bg-blue-500",
      description: "All-time orders",
    },
    {
      title: "Pending Orders",
      value: stats.pendingCount.toString(),
      icon: Package,
      color: "bg-yellow-500",
      description: "Awaiting processing",
    },
    {
      title: "Today's Orders",
      value: stats.todayCount.toString(),
      icon: TrendingUp,
      color: "bg-green-500",
      description: "Orders placed today",
    },
    {
      title: "Week Revenue",
      value: formatPrice(stats.weekRevenue),
      icon: DollarSign,
      color: "bg-purple-500",
      description: "This week's revenue",
    },
    {
      title: "Month Revenue",
      value: formatPrice(stats.monthRevenue),
      icon: BarChart3,
      color: "bg-indigo-500",
      description: "This month's revenue",
    },
  ];

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Metrics Dashboard</h1>
        <p className="text-gray-600">
          Overview of your store&apos;s performance
        </p>
      </div>

      {/* Key Metrics */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {metricsCards.map((metric) => (
          <div
            key={metric.title}
            className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className={`rounded-lg ${metric.color} p-3`}>
                <metric.icon className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{metric.title}</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metric.value}
                </p>
                <p className="text-xs text-gray-500">{metric.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Conversion Metrics */}
      <div className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Performance Indicators
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Average Order Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalOrders > 0
                    ? formatPrice(
                        Math.round(stats.monthRevenue / Math.max(stats.todayCount, 1))
                      )
                    : "$0.00"}
                </p>
              </div>
              <div className="rounded-full bg-blue-100 p-3">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalOrders > 0
                    ? `${Math.round((stats.pendingCount / stats.totalOrders) * 100)}%`
                    : "0%"}
                </p>
              </div>
              <div className="rounded-full bg-yellow-100 p-3">
                <Package className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Orders awaiting action
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Weekly Growth</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.monthRevenue > 0 && stats.weekRevenue > 0
                    ? `+${Math.round((stats.weekRevenue / stats.monthRevenue) * 100)}%`
                    : "N/A"}
                </p>
              </div>
              <div className="rounded-full bg-green-100 p-3">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Week vs month ratio
            </p>
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-full bg-blue-100 p-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-blue-900">About This Dashboard</h3>
            <p className="mt-1 text-sm text-blue-700">
              This dashboard provides real-time metrics from your Convex
              database. All values update automatically as new orders come in.
              For detailed analytics and historical trends, consider integrating
              with a dedicated analytics service.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
