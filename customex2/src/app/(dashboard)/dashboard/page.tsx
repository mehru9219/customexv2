"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { OrderCard, OrderCardSkeleton } from "@/components/features/order-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/price";
import { Package, Palette, ShoppingBag, ArrowRight } from "lucide-react";

export default function DashboardPage() {
  const ordersData = useQuery(api.orders.getMyOrders, { limit: 3 });
  const designsData = useQuery(api.savedDesigns.list);

  const isLoading = ordersData === undefined;
  const orders = ordersData?.orders ?? [];
  const designs = designsData ?? [];

  // Calculate stats
  const totalOrders = orders.length;
  const totalDesigns = designs.length;
  const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-gray-600">
          Welcome back! Here&apos;s an overview of your account.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={Package}
          label="Total Orders"
          value={isLoading ? undefined : String(totalOrders)}
          href="/dashboard/orders"
        />
        <StatCard
          icon={Palette}
          label="Saved Designs"
          value={isLoading ? undefined : String(totalDesigns)}
          href="/dashboard/designs"
        />
        <StatCard
          icon={ShoppingBag}
          label="Total Spent"
          value={isLoading ? undefined : formatPrice(totalSpent)}
        />
      </div>

      {/* Recent Orders */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
          {orders.length > 0 && (
            <Link
              href="/dashboard/orders"
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              View all
              <ArrowRight className="ml-1 inline h-4 w-4" />
            </Link>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <OrderCardSkeleton />
            <OrderCardSkeleton />
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
            <Package className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-4 text-gray-600">No orders yet</p>
            <Button asChild className="mt-4">
              <Link href="/products">Start Shopping</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <OrderCard
                key={order._id}
                orderId={order._id}
                orderNumber={order.orderNumber}
                status={order.status}
                total={order.total}
                itemCount={order.items.length}
                createdAt={order.createdAt}
              />
            ))}
          </div>
        )}
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Quick Actions
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <QuickActionCard
            title="Browse Products"
            description="Explore our collection of custom boxes and tote bags"
            href="/products"
            icon={ShoppingBag}
          />
          <QuickActionCard
            title="View Saved Designs"
            description="Access your saved product configurations"
            href="/dashboard/designs"
            icon={Palette}
          />
        </div>
      </section>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Package;
  label: string;
  value: string | undefined;
  href?: string;
}) {
  const content = (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-blue-50 p-2">
          <Icon className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          {value === undefined ? (
            <Skeleton className="mt-1 h-6 w-16" />
          ) : (
            <p className="text-xl font-semibold text-gray-900">{value}</p>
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
