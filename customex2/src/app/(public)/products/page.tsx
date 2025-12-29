"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { ProductCard, ProductCardSkeleton } from "@/components/features/product-card";
import { Button } from "@/components/ui/button";
import { Package } from "lucide-react";

type ProductFilter = "all" | "box" | "tote_bag";

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const typeParam = searchParams.get("type");
  const currentFilter: ProductFilter =
    typeParam === "box" || typeParam === "tote_bag" ? typeParam : "all";

  const products = useQuery(api.products.list, {
    type: currentFilter === "all" ? undefined : currentFilter,
    activeOnly: true,
  });

  const handleFilterChange = (filter: ProductFilter) => {
    if (filter === "all") {
      router.push("/products");
    } else {
      router.push(`/products?type=${filter}`);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Products</h1>
        <p className="mt-2 text-gray-600">
          Browse our collection of customizable boxes and tote bags.
        </p>
      </div>

      {/* Filter Buttons */}
      <div className="mb-8 flex flex-wrap gap-2">
        <Button
          variant={currentFilter === "all" ? "primary" : "outline"}
          onClick={() => handleFilterChange("all")}
        >
          All Products
        </Button>
        <Button
          variant={currentFilter === "box" ? "primary" : "outline"}
          onClick={() => handleFilterChange("box")}
        >
          Boxes
        </Button>
        <Button
          variant={currentFilter === "tote_bag" ? "primary" : "outline"}
          onClick={() => handleFilterChange("tote_bag")}
        >
          Tote Bags
        </Button>
      </div>

      {/* Products Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products === undefined ? (
          // Loading state
          <>
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
          </>
        ) : products.length === 0 ? (
          // Empty state
          <div className="col-span-full py-16 text-center">
            <Package className="mx-auto h-16 w-16 text-gray-400" />
            <h3 className="mt-4 text-xl font-medium text-gray-900">
              No products found
            </h3>
            <p className="mt-2 text-gray-600">
              {currentFilter === "all"
                ? "Check back soon for new products!"
                : `No ${currentFilter === "box" ? "boxes" : "tote bags"} available right now.`}
            </p>
            {currentFilter !== "all" && (
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => handleFilterChange("all")}
              >
                View All Products
              </Button>
            )}
          </div>
        ) : (
          // Products grid
          products.map((product) => (
            <ProductCard
              key={product._id}
              productId={product._id}
              name={product.name}
              type={product.type}
              basePrice={product.basePrice}
              images={product.images}
            />
          ))
        )}
      </div>

      {/* Product count */}
      {products && products.length > 0 && (
        <p className="mt-8 text-center text-sm text-gray-500">
          Showing {products.length} product{products.length !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}
