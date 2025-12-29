"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/price";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  MoreVertical,
  Pencil,
  Copy,
  Trash2,
  ShoppingCart,
  Package,
  ShoppingBag,
  Check,
  X,
} from "lucide-react";

interface DesignCardProps {
  designId: Id<"savedDesigns">;
  name: string;
  productName: string;
  productType: "box" | "tote_bag";
  totalPrice: number;
  createdAt: number;
  onAddToCart: (designId: Id<"savedDesigns">) => void;
  isAddingToCart?: boolean;
}

export function DesignCard({
  designId,
  name,
  productName,
  productType,
  totalPrice,
  createdAt,
  onAddToCart,
  isAddingToCart,
}: DesignCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(name);
  const [showMenu, setShowMenu] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const renameMutation = useMutation(api.savedDesigns.rename);
  const duplicateMutation = useMutation(api.savedDesigns.duplicate);
  const removeMutation = useMutation(api.savedDesigns.remove);

  const formattedDate = new Date(createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const handleRename = async () => {
    if (editedName.trim() === "") {
      toast.error("Design name cannot be empty");
      return;
    }
    if (editedName.trim() === name) {
      setIsEditing(false);
      return;
    }

    try {
      await renameMutation({ designId, name: editedName.trim() });
      toast.success("Design renamed");
      setIsEditing(false);
    } catch (error) {
      toast.error("Failed to rename design");
    }
  };

  const handleDuplicate = async () => {
    setShowMenu(false);
    try {
      await duplicateMutation({ designId });
      toast.success("Design duplicated");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to duplicate design"
      );
    }
  };

  const handleDelete = async () => {
    setShowMenu(false);
    setIsDeleting(true);
    try {
      await removeMutation({ designId });
      toast.success("Design deleted");
    } catch (error) {
      toast.error("Failed to delete design");
      setIsDeleting(false);
    }
  };

  const ProductIcon = productType === "box" ? Package : ShoppingBag;

  return (
    <div
      className={cn(
        "relative rounded-lg border border-gray-200 bg-white p-4 transition-all",
        isDeleting && "opacity-50 pointer-events-none"
      )}
    >
      {/* Menu Button */}
      <div className="absolute right-2 top-2">
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <MoreVertical className="h-4 w-4" />
          </button>

          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowMenu(false)}
              />
              <div className="absolute right-0 top-8 z-20 w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                <button
                  onClick={() => {
                    setShowMenu(false);
                    setIsEditing(true);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Pencil className="h-4 w-4" />
                  Rename
                </button>
                <button
                  onClick={handleDuplicate}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Copy className="h-4 w-4" />
                  Duplicate
                </button>
                <button
                  onClick={handleDelete}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Product Icon */}
      <div className="mb-3 flex h-24 items-center justify-center rounded-lg bg-gray-50">
        <ProductIcon className="h-12 w-12 text-gray-400" />
      </div>

      {/* Name */}
      {isEditing ? (
        <div className="mb-2 flex items-center gap-1">
          <input
            type="text"
            value={editedName}
            onChange={(e) => setEditedName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleRename();
              if (e.key === "Escape") {
                setIsEditing(false);
                setEditedName(name);
              }
            }}
            className="flex-1 rounded border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none"
            autoFocus
          />
          <button
            onClick={handleRename}
            className="rounded p-1 text-green-600 hover:bg-green-50"
          >
            <Check className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setIsEditing(false);
              setEditedName(name);
            }}
            className="rounded p-1 text-gray-400 hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <h3 className="mb-1 truncate pr-6 font-semibold text-gray-900">
          {name}
        </h3>
      )}

      {/* Product Info */}
      <p className="text-sm text-gray-500">
        {productName} · {productType === "box" ? "Box" : "Tote Bag"}
      </p>

      {/* Price and Date */}
      <div className="mt-2 flex items-center justify-between">
        <span className="font-medium text-gray-900">
          {formatPrice(totalPrice)}
        </span>
        <span className="text-xs text-gray-400">{formattedDate}</span>
      </div>

      {/* Add to Cart Button */}
      <Button
        onClick={() => onAddToCart(designId)}
        disabled={isAddingToCart}
        className="mt-3 w-full"
        size="sm"
      >
        <ShoppingCart className="mr-2 h-4 w-4" />
        {isAddingToCart ? "Adding..." : "Add to Cart"}
      </Button>
    </div>
  );
}

export function DesignCardSkeleton() {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <Skeleton className="mb-3 h-24 w-full rounded-lg" />
      <Skeleton className="mb-2 h-5 w-3/4" />
      <Skeleton className="mb-2 h-4 w-1/2" />
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-3 w-20" />
      </div>
      <Skeleton className="mt-3 h-9 w-full" />
    </div>
  );
}
