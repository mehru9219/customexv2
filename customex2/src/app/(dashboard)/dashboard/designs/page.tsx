"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { DesignCard, DesignCardSkeleton } from "@/components/features/design-card";
import { Button } from "@/components/ui/button";
import { Palette, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

export default function DesignsPage() {
  const designs = useQuery(api.savedDesigns.list);
  const addToCartMutation = useMutation(api.savedDesigns.addToCart);
  const [addingDesignId, setAddingDesignId] = useState<string | null>(null);

  const isLoading = designs === undefined;

  const handleAddToCart = async (designId: Id<"savedDesigns">) => {
    setAddingDesignId(designId);
    try {
      await addToCartMutation({ designId });
      toast.success("Design added to cart");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add to cart"
      );
    } finally {
      setAddingDesignId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Saved Designs</h1>
        <p className="mt-1 text-gray-600">
          Manage your saved product configurations
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DesignCardSkeleton />
          <DesignCardSkeleton />
          <DesignCardSkeleton />
        </div>
      ) : designs.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
          <Palette className="mx-auto h-16 w-16 text-gray-400" />
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            No saved designs yet
          </h2>
          <p className="mt-2 text-gray-600">
            When you customize a product and save your design, it will appear
            here for easy reordering.
          </p>
          <Button asChild className="mt-6">
            <Link href="/products">
              <ShoppingBag className="mr-2 h-4 w-4" />
              Browse Products
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {designs.map((design) => (
            <DesignCard
              key={design._id}
              designId={design._id}
              name={design.name}
              productName={design.product?.name ?? "Unknown Product"}
              productType={design.product?.type ?? "box"}
              totalPrice={design.totalPrice}
              createdAt={design.createdAt}
              onAddToCart={handleAddToCart}
              isAddingToCart={addingDesignId === design._id}
            />
          ))}
        </div>
      )}

      {/* Info about design limit */}
      {designs && designs.length > 0 && (
        <p className="text-center text-sm text-gray-500">
          {designs.length} of 50 designs saved
        </p>
      )}
    </div>
  );
}
