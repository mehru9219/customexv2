"use client";

import { useState, useCallback, useMemo } from "react";
import { ProductField, SelectedField, Customization, ImagePosition } from "@/types";
import { calculateItemPrice } from "@/lib/price";

interface UseProductConfigOptions {
  productId: string;
  productType: "box" | "tote_bag";
  basePrice: number;
  fields: ProductField[];
}

interface UseProductConfigReturn {
  selectedFields: SelectedField[];
  quantity: number;
  customization: Customization | undefined;
  validationErrors: Map<string, string>;
  totalPrice: number;
  updateField: (fieldId: string, value: string | string[] | number, priceModifier: number, fieldName: string) => void;
  setQuantity: (quantity: number) => void;
  setCustomization: (customization: Customization | undefined) => void;
  addImage: (image: ImagePosition) => void;
  removeImage: (fileId: string) => void;
  updateImage: (fileId: string, updates: Partial<ImagePosition>) => void;
  validate: () => boolean;
  reset: () => void;
  hasCustomization: boolean;
  imageCount: number;
}

export function useProductConfig({
  productType,
  basePrice,
  fields,
}: UseProductConfigOptions): UseProductConfigReturn {
  const [selectedFields, setSelectedFields] = useState<SelectedField[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [customization, setCustomization] = useState<Customization | undefined>(undefined);
  const [validationErrors, setValidationErrors] = useState<Map<string, string>>(new Map());

  // Calculate total price
  const totalPrice = useMemo(() => {
    return calculateItemPrice(basePrice, selectedFields, quantity);
  }, [basePrice, selectedFields, quantity]);

  // Update a field value
  const updateField = useCallback(
    (fieldId: string, value: string | string[] | number, priceModifier: number, fieldName: string): void => {
      setSelectedFields((prev) => {
        const existing = prev.findIndex((sf) => sf.fieldId === fieldId);
        const newField: SelectedField = {
          fieldId: fieldId as SelectedField["fieldId"],
          fieldName,
          selectedValue: value,
          priceModifier,
        };

        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = newField;
          return updated;
        }
        return [...prev, newField];
      });

      // Clear validation error for this field
      setValidationErrors((prev) => {
        const updated = new Map(prev);
        updated.delete(fieldId);
        return updated;
      });
    },
    []
  );

  // Add image to customization
  const addImage = useCallback(
    (image: ImagePosition): void => {
      setCustomization((prev) => {
        if (!prev) {
          return {
            type: productType,
            toteSide: productType === "tote_bag" ? "front" : undefined,
            images: [image],
          };
        }
        if (prev.images.length >= 5) {
          return prev; // Max 5 images
        }
        return {
          ...prev,
          images: [...prev.images, image],
        };
      });
    },
    [productType]
  );

  // Remove image from customization
  const removeImage = useCallback((fileId: string): void => {
    setCustomization((prev) => {
      if (!prev) return undefined;
      const newImages = prev.images.filter((img) => img.fileId !== fileId);
      if (newImages.length === 0) {
        return undefined;
      }
      return {
        ...prev,
        images: newImages,
      };
    });
  }, []);

  // Update an existing image
  const updateImage = useCallback(
    (fileId: string, updates: Partial<ImagePosition>): void => {
      setCustomization((prev) => {
        if (!prev) return undefined;
        return {
          ...prev,
          images: prev.images.map((img) =>
            img.fileId === fileId ? { ...img, ...updates } : img
          ),
        };
      });
    },
    []
  );

  // Validate required fields
  const validate = useCallback((): boolean => {
    const errors = new Map<string, string>();

    fields.forEach((field) => {
      if (field.isRequired) {
        const selected = selectedFields.find((sf) => sf.fieldId === field._id);

        if (!selected) {
          errors.set(field._id, `Please select a ${field.name.toLowerCase()}`);
        } else if (
          field.fieldType === "select" ||
          field.fieldType === "button_group"
        ) {
          if (!selected.selectedValue || selected.selectedValue === "") {
            errors.set(field._id, `Please select a ${field.name.toLowerCase()}`);
          }
        } else if (field.fieldType === "number") {
          if (
            typeof selected.selectedValue !== "number" ||
            isNaN(selected.selectedValue)
          ) {
            errors.set(field._id, `Please enter a valid ${field.name.toLowerCase()}`);
          }
        }
      }
    });

    setValidationErrors(errors);
    return errors.size === 0;
  }, [fields, selectedFields]);

  // Reset all state
  const reset = useCallback((): void => {
    setSelectedFields([]);
    setQuantity(1);
    setCustomization(undefined);
    setValidationErrors(new Map());
  }, []);

  // Derived values
  const hasCustomization = (customization?.images.length ?? 0) > 0;
  const imageCount = customization?.images.length ?? 0;

  return {
    selectedFields,
    quantity,
    customization,
    validationErrors,
    totalPrice,
    updateField,
    setQuantity,
    setCustomization,
    addImage,
    removeImage,
    updateImage,
    validate,
    reset,
    hasCustomization,
    imageCount,
  };
}
