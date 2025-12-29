"use client";

import Image from "next/image";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/price";
import { cn } from "@/lib/utils";
import { Minus, Plus, Trash2, ImageIcon } from "lucide-react";
import { SelectedField, Customization } from "@/types";

interface CartItemProps {
  cartItemId: Id<"cartItems">;
  product: {
    _id: Id<"products">;
    name: string;
    type: "box" | "tote_bag";
    basePrice: number;
    images: string[];
  };
  quantity: number;
  selectedFields: SelectedField[];
  customization?: Customization;
  itemTotal: number;
  isPending: boolean;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

export function CartItem({
  cartItemId,
  product,
  quantity,
  selectedFields,
  customization,
  itemTotal,
  isPending,
  onQuantityChange,
  onRemove,
}: CartItemProps) {
  // Get the first product image URL
  const productImageUrl = useQuery(
    api.files.getUrl,
    product.images.length > 0 ? { storageId: product.images[0] } : "skip"
  );

  // Get the first customization image URL if available
  const customizationImageUrl = useQuery(
    api.files.getUrl,
    customization && customization.images.length > 0
      ? { storageId: customization.images[0].fileId }
      : "skip"
  );

  const handleDecrement = () => {
    if (quantity > 1) {
      onQuantityChange(quantity - 1);
    }
  };

  const handleIncrement = () => {
    if (quantity < 100) {
      onQuantityChange(quantity + 1);
    }
  };

  return (
    <div
      className={cn(
        "flex gap-4 rounded-lg border border-gray-200 bg-white p-4 transition-opacity",
        isPending && "opacity-50"
      )}
    >
      {/* Product Image */}
      <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
        {productImageUrl ? (
          <Image
            src={productImageUrl}
            alt={product.name}
            fill
            className="object-cover"
            sizes="96px"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-2xl text-gray-400">
            {product.type === "box" ? "📦" : "👜"}
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col">
        {/* Header row */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">{product.name}</h3>
            <span className="text-xs text-gray-500">
              {product.type === "box" ? "Box" : "Tote Bag"}
            </span>
          </div>
          <p className="text-lg font-bold text-gray-900">
            {formatPrice(itemTotal)}
          </p>
        </div>

        {/* Selected options */}
        {selectedFields.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {selectedFields.map((field) => (
              <span
                key={field.fieldId}
                className="inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
              >
                <span className="font-medium">{field.fieldName}:</span>{" "}
                <span className="ml-1">
                  {Array.isArray(field.selectedValue)
                    ? field.selectedValue.join(", ")
                    : String(field.selectedValue)}
                </span>
                {field.priceModifier !== 0 && (
                  <span className="ml-1 text-gray-500">
                    ({field.priceModifier > 0 ? "+" : ""}
                    {formatPrice(field.priceModifier)})
                  </span>
                )}
              </span>
            ))}
          </div>
        )}

        {/* Customization indicator */}
        {customization && customization.images.length > 0 && (
          <div className="mt-2 flex items-center gap-2">
            <div className="relative h-8 w-8 overflow-hidden rounded bg-gray-100">
              {customizationImageUrl ? (
                <Image
                  src={customizationImageUrl}
                  alt="Customization"
                  fill
                  className="object-cover"
                  sizes="32px"
                />
              ) : (
                <ImageIcon className="h-full w-full p-1 text-gray-400" />
              )}
            </div>
            <span className="text-xs text-gray-500">
              {customization.images.length} custom image
              {customization.images.length !== 1 ? "s" : ""}
              {customization.type === "tote_bag" &&
                customization.toteSide === "front_back" &&
                " (Front + Back)"}
            </span>
          </div>
        )}

        {/* Bottom row: Quantity controls and Remove button */}
        <div className="mt-3 flex items-center justify-between">
          {/* Quantity controls */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDecrement}
              disabled={quantity <= 1 || isPending}
              className="h-8 w-8 p-0"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-8 text-center font-medium">{quantity}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleIncrement}
              disabled={quantity >= 100 || isPending}
              className="h-8 w-8 p-0"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Remove button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            disabled={isPending}
            className="text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="mr-1 h-4 w-4" />
            Remove
          </Button>
        </div>
      </div>
    </div>
  );
}

export function CartItemSkeleton() {
  return (
    <div className="flex gap-4 rounded-lg border border-gray-200 bg-white p-4">
      <div className="h-24 w-24 flex-shrink-0 animate-pulse rounded-lg bg-gray-200" />
      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />
            <div className="h-4 w-16 animate-pulse rounded bg-gray-200" />
          </div>
          <div className="h-6 w-20 animate-pulse rounded bg-gray-200" />
        </div>
        <div className="mt-2 flex gap-2">
          <div className="h-6 w-24 animate-pulse rounded-full bg-gray-200" />
          <div className="h-6 w-20 animate-pulse rounded-full bg-gray-200" />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 animate-pulse rounded bg-gray-200" />
            <div className="h-6 w-8 animate-pulse rounded bg-gray-200" />
            <div className="h-8 w-8 animate-pulse rounded bg-gray-200" />
          </div>
          <div className="h-8 w-20 animate-pulse rounded bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
