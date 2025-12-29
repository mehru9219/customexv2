"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { SelectedField, Customization } from "@/types";
import { calculateSubtotal, formatPrice } from "@/lib/price";
import { useCallback, useState } from "react";

export interface CartItemWithProduct {
  _id: Id<"cartItems">;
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
  quantity: number;
  selectedFields: SelectedField[];
  customization?: Customization;
  itemTotal: number;
  createdAt: number;
}

export interface UseCartReturn {
  // Data
  items: CartItemWithProduct[];
  itemCount: number;
  subtotal: number;
  formattedSubtotal: string;
  isLoading: boolean;
  isEmpty: boolean;

  // Actions
  addItem: (params: {
    productId: Id<"products">;
    quantity: number;
    selectedFields: SelectedField[];
    customization?: Customization;
  }) => Promise<{ cartItemId: Id<"cartItems"> }>;
  updateQuantity: (
    cartItemId: Id<"cartItems">,
    quantity: number
  ) => Promise<{ success: boolean }>;
  removeItem: (cartItemId: Id<"cartItems">) => Promise<{ success: boolean }>;
  clearCart: () => Promise<{ itemsRemoved: number }>;

  // State for pending operations
  pendingOperations: Set<string>;
  isPending: (cartItemId: Id<"cartItems">) => boolean;

  // Undo support for removals
  undoRemoval: () => Promise<void>;
  canUndo: boolean;
}

interface RemovedItem {
  productId: Id<"products">;
  quantity: number;
  selectedFields: SelectedField[];
  customization?: Customization;
  removedAt: number;
}

export function useCart(): UseCartReturn {
  const items = useQuery(api.cart.getItems) ?? [];
  const itemCount = useQuery(api.cart.getItemCount) ?? 0;

  const addItemMutation = useMutation(api.cart.addItem);
  const updateQuantityMutation = useMutation(api.cart.updateQuantity);
  const removeItemMutation = useMutation(api.cart.removeItem);
  const clearCartMutation = useMutation(api.cart.clear);

  // Track pending operations for optimistic UI
  const [pendingOperations, setPendingOperations] = useState<Set<string>>(
    new Set()
  );

  // Store last removed item for undo
  const [lastRemovedItem, setLastRemovedItem] = useState<RemovedItem | null>(
    null
  );
  const [undoTimeout, setUndoTimeout] = useState<NodeJS.Timeout | null>(null);

  const isLoading = items === undefined;
  const isEmpty = items.length === 0;

  // Calculate subtotal
  const subtotal = calculateSubtotal(
    items.map((item) => ({ itemTotal: item.itemTotal }))
  );
  const formattedSubtotal = formatPrice(subtotal);

  // Add pending operation helper
  const addPending = useCallback((id: string) => {
    setPendingOperations((prev) => new Set(prev).add(id));
  }, []);

  const removePending = useCallback((id: string) => {
    setPendingOperations((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const isPending = useCallback(
    (cartItemId: Id<"cartItems">) => {
      return pendingOperations.has(cartItemId.toString());
    },
    [pendingOperations]
  );

  // Add item to cart
  const addItem = useCallback(
    async (params: {
      productId: Id<"products">;
      quantity: number;
      selectedFields: SelectedField[];
      customization?: Customization;
    }) => {
      const operationId = `add-${params.productId}-${Date.now()}`;
      addPending(operationId);
      try {
        const result = await addItemMutation(params);
        return result;
      } finally {
        removePending(operationId);
      }
    },
    [addItemMutation, addPending, removePending]
  );

  // Update quantity
  const updateQuantity = useCallback(
    async (cartItemId: Id<"cartItems">, quantity: number) => {
      addPending(cartItemId.toString());
      try {
        const result = await updateQuantityMutation({ cartItemId, quantity });
        return result;
      } finally {
        removePending(cartItemId.toString());
      }
    },
    [updateQuantityMutation, addPending, removePending]
  );

  // Remove item with undo support
  const removeItem = useCallback(
    async (cartItemId: Id<"cartItems">) => {
      // Find the item before removing
      const itemToRemove = items.find((item) => item._id === cartItemId);

      addPending(cartItemId.toString());
      try {
        const result = await removeItemMutation({ cartItemId });

        // Store for undo (5 second window)
        if (itemToRemove) {
          // Clear any existing timeout
          if (undoTimeout) {
            clearTimeout(undoTimeout);
          }

          setLastRemovedItem({
            productId: itemToRemove.product._id,
            quantity: itemToRemove.quantity,
            selectedFields: itemToRemove.selectedFields,
            customization: itemToRemove.customization,
            removedAt: Date.now(),
          });

          // Clear undo option after 5 seconds
          const timeout = setTimeout(() => {
            setLastRemovedItem(null);
          }, 5000);
          setUndoTimeout(timeout);
        }

        return result;
      } finally {
        removePending(cartItemId.toString());
      }
    },
    [
      removeItemMutation,
      addPending,
      removePending,
      items,
      undoTimeout,
    ]
  );

  // Undo last removal
  const undoRemoval = useCallback(async () => {
    if (!lastRemovedItem) return;

    // Clear the timeout
    if (undoTimeout) {
      clearTimeout(undoTimeout);
      setUndoTimeout(null);
    }

    // Re-add the item
    await addItemMutation({
      productId: lastRemovedItem.productId,
      quantity: lastRemovedItem.quantity,
      selectedFields: lastRemovedItem.selectedFields,
      customization: lastRemovedItem.customization,
    });

    // Clear the stored item
    setLastRemovedItem(null);
  }, [lastRemovedItem, undoTimeout, addItemMutation]);

  const canUndo = lastRemovedItem !== null;

  // Clear cart
  const clearCart = useCallback(async () => {
    const operationId = "clear-cart";
    addPending(operationId);
    try {
      const result = await clearCartMutation();
      return result;
    } finally {
      removePending(operationId);
    }
  }, [clearCartMutation, addPending, removePending]);

  return {
    items: items as CartItemWithProduct[],
    itemCount,
    subtotal,
    formattedSubtotal,
    isLoading,
    isEmpty,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    pendingOperations,
    isPending,
    undoRemoval,
    canUndo,
  };
}
