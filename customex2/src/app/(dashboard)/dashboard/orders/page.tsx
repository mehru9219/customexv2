"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { OrderCard, OrderCardSkeleton } from "@/components/features/order-card";
import { Button } from "@/components/ui/button";
import { Package, ShoppingBag } from "lucide-react";

export default function OrdersPage() {
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const ordersData = useQuery(api.orders.getMyOrders, { limit: 10, cursor });

  const isLoading = ordersData === undefined;
  const orders = ordersData?.orders ?? [];
  const nextCursor = ordersData?.nextCursor;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="mt-1 text-gray-600">View and track your orders</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <OrderCardSkeleton />
          <OrderCardSkeleton />
          <OrderCardSkeleton />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
          <Package className="mx-auto h-16 w-16 text-gray-400" />
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            No orders yet
          </h2>
          <p className="mt-2 text-gray-600">
            When you place an order, it will appear here.
          </p>
          <Button asChild className="mt-6">
            <Link href="/products">
              <ShoppingBag className="mr-2 h-4 w-4" />
              Start Shopping
            </Link>
          </Button>
        </div>
      ) : (
        <>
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

          {/* Pagination */}
          {nextCursor && (
            <div className="flex justify-center pt-4">
              <Button
                variant="outline"
                onClick={() => setCursor(nextCursor)}
              >
                Load More Orders
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
