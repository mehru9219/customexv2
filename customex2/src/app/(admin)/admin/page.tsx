"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { OrderStatusBadge } from "@/components/features/order-status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/price";
import {
  Package,
  ShoppingCart,
  Clock,
  DollarSign,
  TrendingUp,
  ArrowRight,
} from "lucide-react";

export default function AdminDashboardPage() {
  const stats = useQuery(api.orders.getAdminStats);
  const ordersData = useQuery(api.orders.getAdminOrders, { limit: 5 });

  const isLoading = stats === undefined || ordersData === undefined;
  const recentOrders = ordersData?.orders ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-gray-600">
          Overview of your store performance
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Clock}
          label="Pending Orders"
          value={isLoading ? undefined : String(stats.pendingCount)}
          color="yellow"
          href="/admin/orders?status=pending"
        />
        <StatCard
          icon={ShoppingCart}
          label="Today's Orders"
          value={isLoading ? undefined : String(stats.todayCount)}
          color="blue"
        />
        <StatCard
          icon={DollarSign}
          label="This Week"
          value={isLoading ? undefined : formatPrice(stats.weekRevenue)}
          color="green"
        />
        <StatCard
          icon={TrendingUp}
          label="This Month"
          value={isLoading ? undefined : formatPrice(stats.monthRevenue)}
          color="purple"
        />
      </div>

      {/* Recent Orders */}
      <div className="rounded-lg border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
          <Link
            href="/admin/orders"
            className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="divide-y divide-gray-100">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center justify-between px-6 py-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-6 w-20" />
              </div>
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Package className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-4 text-gray-600">No orders yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentOrders.map((order) => {
              const formattedDate = new Date(order.createdAt).toLocaleDateString(
                "en-US",
                {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                }
              );

              return (
                <Link
                  key={order._id}
                  href={`/admin/orders/${order._id}`}
                  className="flex items-center justify-between px-6 py-4 hover:bg-gray-50"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {order.orderNumber}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formattedDate} · {order.items.length} item
                      {order.items.length !== 1 ? "s" : ""} ·{" "}
                      {formatPrice(order.total)}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} size="sm" />
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <QuickActionCard
          title="Manage Orders"
          description="View and process customer orders"
          href="/admin/orders"
          icon={ShoppingCart}
        />
        <QuickActionCard
          title="Manage Products"
          description="Add, edit, or remove products"
          href="/admin/products"
          icon={Package}
        />
        <QuickActionCard
          title="View Pending"
          description="Orders that need attention"
          href="/admin/orders?status=pending"
          icon={Clock}
        />
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  href,
}: {
  icon: typeof Package;
  label: string;
  value: string | undefined;
  color: "yellow" | "blue" | "green" | "purple";
  href?: string;
}) {
  const colorClasses = {
    yellow: "bg-yellow-100 text-yellow-600",
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    purple: "bg-purple-100 text-purple-600",
  };

  const content = (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <div className="flex items-center gap-4">
        <div className={`rounded-lg p-3 ${colorClasses[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          {value === undefined ? (
            <Skeleton className="mt-1 h-7 w-16" />
          ) : (
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          )}
        </div>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block transition-shadow hover:shadow-md">
        {content}
      </Link>
    );
  }

  return content;
}

function QuickActionCard({
  title,
  description,
  href,
  icon: Icon,
}: {
  title: string;
  description: string;
  href: string;
  icon: typeof Package;
}) {
  return (
    <Link
      href={href}
      className="flex items-start gap-4 rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md"
    >
      <div className="rounded-lg bg-gray-100 p-2">
        <Icon className="h-5 w-5 text-gray-600" />
      </div>
      <div>
        <p className="font-medium text-gray-900">{title}</p>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>
    </Link>
  );
}
