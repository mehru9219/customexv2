"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { ProductCard, ProductCardSkeleton } from "@/components/features/product-card";
import { Package, Palette, Truck, ArrowRight } from "lucide-react";

const features = [
  {
    icon: Package,
    title: "Custom Boxes",
    description: "Design boxes for any occasion with your own images and text.",
  },
  {
    icon: Palette,
    title: "Easy Customization",
    description: "Use our intuitive editor to position and resize your designs.",
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Quick production and shipping to your door in the US.",
  },
];

export default function HomePage() {
  const featuredProducts = useQuery(api.products.getFeatured);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-50 to-white">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
              Custom Boxes & Tote Bags
              <span className="block text-blue-600">Designed by You</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
              Create unique packaging and merchandise with your own designs.
              Upload your images, customize placement, and order with ease.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <Button asChild size="lg">
                <Link href="/products">
                  Browse Products
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/products?type=box">
                  Custom Boxes
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-lg border border-gray-200 bg-white p-6 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                  <feature.icon className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              Featured Products
            </h2>
            <Link
              href="/products"
              className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              View all
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts === undefined ? (
              // Loading state
              <>
                <ProductCardSkeleton />
                <ProductCardSkeleton />
                <ProductCardSkeleton />
                <ProductCardSkeleton />
              </>
            ) : featuredProducts.length === 0 ? (
              // Empty state
              <div className="col-span-full py-12 text-center">
                <Package className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">
                  No products yet
                </h3>
                <p className="mt-2 text-gray-600">
                  Check back soon for new products!
                </p>
              </div>
            ) : (
              // Products grid
              featuredProducts.map((product) => (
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
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-blue-600 px-8 py-16 text-center">
            <h2 className="text-3xl font-bold text-white">
              Ready to create your custom design?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-blue-100">
              Start designing your perfect boxes or tote bags today. No design
              experience needed!
            </p>
            <Button
              asChild
              variant="secondary"
              size="lg"
              className="mt-8 bg-white text-blue-600 hover:bg-gray-100"
            >
              <Link href="/products">Get Started</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
