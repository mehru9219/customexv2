"use client";

import { use, useState, lazy, Suspense } from "react";
import { useQuery, useMutation } from "convex/react";
import { useUser } from "@clerk/nextjs";
import { notFound, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { formatPrice } from "@/lib/price";
import { ProductConfigurator } from "@/components/features/product-configurator";
import { useProductConfig } from "@/hooks/use-product-config";
import { Skeleton } from "@/components/ui/skeleton";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

// Lazy load the customization editor to reduce initial bundle
const CustomizationEditor = lazy(
  () =>
    import("@/components/features/customization-editor").then((mod) => ({
      default: mod.CustomizationEditor,
    }))
);

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductPage({ params }: ProductPageProps): React.ReactElement {
  const { id } = use(params);
  const productId = id as Id<"products">;
  const router = useRouter();
  const { isSignedIn } = useUser();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [showNoImagesWarning, setShowNoImagesWarning] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const data = useQuery(api.products.get, { id: productId });

  // Loading state
  if (data === undefined) {
    return <ProductPageSkeleton />;
  }

  // Not found
  if (data === null) {
    notFound();
  }

  const { product, fields } = data;

  return (
    <ProductPageContent
      productId={productId}
      product={product}
      fields={fields}
      isSignedIn={isSignedIn ?? false}
      isEditorOpen={isEditorOpen}
      setIsEditorOpen={setIsEditorOpen}
      showNoImagesWarning={showNoImagesWarning}
      setShowNoImagesWarning={setShowNoImagesWarning}
      isAddingToCart={isAddingToCart}
      setIsAddingToCart={setIsAddingToCart}
      router={router}
    />
  );
}

interface ProductPageContentProps {
  productId: Id<"products">;
  product: {
    _id: Id<"products">;
    name: string;
    nameEs: string;
    description: string;
    descriptionEs: string;
    type: "box" | "tote_bag";
    basePrice: number;
    images: string[];
    isActive: boolean;
    createdAt: number;
    updatedAt: number;
  };
  fields: Array<{
    _id: Id<"productFields">;
    productId: Id<"products">;
    name: string;
    nameEs: string;
    fieldType: "select" | "button_group" | "multiselect" | "collapsible" | "checkbox" | "number";
    options: Array<{ label: string; labelEs: string; priceModifier: number }>;
    min?: number;
    max?: number;
    step?: number;
    isRequired: boolean;
    displayOrder: number;
    createdAt: number;
  }>;
  isSignedIn: boolean;
  isEditorOpen: boolean;
  setIsEditorOpen: (open: boolean) => void;
  showNoImagesWarning: boolean;
  setShowNoImagesWarning: (show: boolean) => void;
  isAddingToCart: boolean;
  setIsAddingToCart: (loading: boolean) => void;
  router: ReturnType<typeof useRouter>;
}

function ProductPageContent({
  productId,
  product,
  fields,
  isSignedIn,
  isEditorOpen,
  setIsEditorOpen,
  showNoImagesWarning,
  setShowNoImagesWarning,
  isAddingToCart,
  setIsAddingToCart,
  router,
}: ProductPageContentProps): React.ReactElement {
  const config = useProductConfig({
    productId: productId,
    productType: product.type,
    basePrice: product.basePrice,
    fields: fields.map((f) => ({
      ...f,
      _id: f._id,
      productId: f.productId,
    })),
  });

  // Cart mutation
  const addToCartMutation = useMutation(api.cart.addItem);

  const handleOpenEditor = (): void => {
    if (!isSignedIn) {
      toast.error("Please sign in to customize your design");
      router.push("/sign-in");
      return;
    }
    setIsEditorOpen(true);
  };

  const handleAddToCart = (): void => {
    if (!isSignedIn) {
      toast.error("Please sign in to add items to cart");
      router.push("/sign-in");
      return;
    }

    // Validate required fields
    if (!config.validate()) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Show warning if no customization
    if (!config.hasCustomization) {
      setShowNoImagesWarning(true);
      return;
    }

    proceedToAddToCart();
  };

  const proceedToAddToCart = async (): Promise<void> => {
    setIsAddingToCart(true);
    setShowNoImagesWarning(false);

    try {
      await addToCartMutation({
        productId: productId,
        quantity: config.quantity,
        selectedFields: config.selectedFields,
        customization: config.customization,
      });
      toast.success("Added to cart!");
      config.reset();
    } catch (error) {
      console.error("Failed to add to cart:", error);
      toast.error(error instanceof Error ? error.message : "Failed to add to cart");
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleSaveDesign = (): void => {
    if (!isSignedIn) {
      toast.error("Please sign in to save designs");
      router.push("/sign-in");
      return;
    }

    // Validate required fields
    if (!config.validate()) {
      toast.error("Please fill in all required fields");
      return;
    }

    // TODO: Open save design modal when implemented in Phase 8
    toast.info("Save design feature coming soon!");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back link */}
      <Link
        href="/products"
        className="mb-6 inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        Back to Products
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Product Images */}
        <div className="space-y-4">
          <ProductImages images={product.images} name={product.name} />
        </div>

        {/* Product Info & Configuration */}
        <div className="space-y-6">
          <div>
            <span className="inline-block rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-600">
              {product.type === "box" ? "Custom Box" : "Tote Bag"}
            </span>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              {product.name}
            </h1>
            <p className="mt-4 text-gray-600">{product.description}</p>
          </div>

          {/* Base Price Display */}
          <div className="border-t py-4">
            <p className="text-sm text-gray-500">Starting from</p>
            <p className="text-3xl font-bold text-gray-900">
              {formatPrice(product.basePrice)}
            </p>
          </div>

          {/* Product Configurator */}
          <ProductConfigurator
            productId={productId}
            productType={product.type}
            basePrice={product.basePrice}
            fields={fields.map((f) => ({
              ...f,
              _id: f._id,
              productId: f.productId,
            }))}
            selectedFields={config.selectedFields}
            onFieldChange={config.updateField}
            quantity={config.quantity}
            onQuantityChange={config.setQuantity}
            customization={config.customization}
            onOpenEditor={handleOpenEditor}
            onAddToCart={handleAddToCart}
            onSaveDesign={handleSaveDesign}
            isLoading={isAddingToCart}
            validationErrors={config.validationErrors}
          />
        </div>
      </div>

      {/* Customization Editor Modal */}
      <Suspense
        fallback={
          <Modal isOpen={isEditorOpen} onClose={() => setIsEditorOpen(false)}>
            <div className="flex h-96 items-center justify-center">
              <Skeleton className="h-8 w-32" />
            </div>
          </Modal>
        }
      >
        {isEditorOpen && (
          <CustomizationEditor
            isOpen={isEditorOpen}
            onClose={() => setIsEditorOpen(false)}
            productType={product.type}
            initialCustomization={config.customization}
            onSave={config.setCustomization}
          />
        )}
      </Suspense>

      {/* No Images Warning Modal */}
      <Modal
        isOpen={showNoImagesWarning}
        onClose={() => setShowNoImagesWarning(false)}
        size="sm"
      >
        <div className="p-6">
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-yellow-100 p-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                No Custom Design
              </h3>
              <p className="mt-2 text-sm text-gray-600">
                You haven&apos;t added any images to customize your{" "}
                {product.type === "box" ? "box" : "tote bag"}. Are you sure you
                want to add it to cart without a custom design?
              </p>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setShowNoImagesWarning(false);
                setIsEditorOpen(true);
              }}
            >
              Add Images
            </Button>
            <Button onClick={proceedToAddToCart}>
              Continue Without Images
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function ProductImages({
  images,
  name,
}: {
  images: string[];
  name: string;
}): React.ReactElement {
  // Get the first image URL
  const imageUrl = useQuery(
    api.files.getUrl,
    images.length > 0 ? { storageId: images[0] } : "skip"
  );

  if (images.length === 0) {
    return (
      <div className="relative aspect-square rounded-lg bg-gray-100 flex items-center justify-center">
        <span className="text-6xl">📦</span>
      </div>
    );
  }

  return (
    <div className="relative aspect-square overflow-hidden rounded-lg bg-gray-100">
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={name}
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
        />
      ) : (
        <Skeleton className="h-full w-full" />
      )}
    </div>
  );
}

function ProductPageSkeleton(): React.ReactElement {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="mb-6 h-5 w-32" />
      <div className="grid gap-8 lg:grid-cols-2">
        <Skeleton className="aspect-square rounded-lg" />
        <div className="space-y-6">
          <div className="space-y-4">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-20 w-full" />
          </div>
          <div className="border-t border-b py-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-2 h-10 w-32" />
          </div>
          <Skeleton className="h-24 w-full rounded-lg" />
          <div className="flex gap-3">
            <Skeleton className="h-12 flex-1" />
            <Skeleton className="h-12 w-32" />
          </div>
        </div>
      </div>
    </div>
  );
}
