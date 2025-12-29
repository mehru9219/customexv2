"use client";

import Link from "next/link";
import Image from "next/image";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { formatPrice } from "@/lib/price";
import { Id } from "../../../convex/_generated/dataModel";
import { Skeleton } from "@/components/ui/skeleton";

interface ProductCardProps {
  productId: Id<"products">;
  name: string;
  type: "box" | "tote_bag";
  basePrice: number;
  images: string[];
}

export function ProductCard({
  productId,
  name,
  type,
  basePrice,
  images,
}: ProductCardProps) {
  // Get the first image URL
  const imageUrl = useQuery(
    api.files.getUrl,
    images.length > 0 ? { storageId: images[0] } : "skip"
  );

  return (
    <Link
      href={`/products/${productId}`}
      className="group block rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md"
    >
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden rounded-lg bg-gray-100">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            {type === "box" ? "📦" : "👜"}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="mt-4 space-y-2">
        <span className="inline-block rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
          {type === "box" ? "Box" : "Tote Bag"}
        </span>
        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600">
          {name}
        </h3>
        <p className="text-lg font-bold text-gray-900">
          From {formatPrice(basePrice)}
        </p>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <Skeleton className="aspect-square w-full rounded-lg" />
      <div className="mt-4 space-y-2">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-6 w-1/2" />
      </div>
    </div>
  );
}
