"use client";

import { useEffect } from "react";
import { AlertCircle, RefreshCw, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/layouts/header";
import { Footer } from "@/components/layouts/footer";

export default function PublicError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Public page error:", error);
  }, [error]);

  return (
    <>
      <Header />
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-16">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
            <AlertCircle className="h-8 w-8 text-orange-600" />
          </div>

          <h1 className="mb-2 text-2xl font-bold text-gray-900">
            Oops! Something went wrong
          </h1>

          <p className="mb-6 text-gray-600">
            We encountered an error while loading this page. Please try again or
            continue browsing our products.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button onClick={reset} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>

            <Button variant="outline" asChild className="gap-2">
              <Link href="/products">
                <ShoppingBag className="h-4 w-4" />
                Browse Products
              </Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
