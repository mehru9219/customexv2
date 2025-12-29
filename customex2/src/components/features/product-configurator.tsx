"use client";

import { useMemo } from "react";
import { ProductField, SelectedField, Customization } from "@/types";
import { formatPrice, calculateItemPrice } from "@/lib/price";
import { SelectField } from "./fields/select-field";
import { ButtonGroupField } from "./fields/button-group-field";
import { MultiselectField } from "./fields/multiselect-field";
import { CollapsibleField } from "./fields/collapsible-field";
import { CheckboxField } from "./fields/checkbox-field";
import { NumberField } from "./fields/number-field";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Bookmark } from "lucide-react";

interface ProductConfiguratorProps {
  productId: string;
  productType: "box" | "tote_bag";
  basePrice: number;
  fields: ProductField[];
  selectedFields: SelectedField[];
  onFieldChange: (fieldId: string, value: string | string[] | number, priceModifier: number, fieldName: string) => void;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  customization?: Customization;
  onOpenEditor: () => void;
  onAddToCart: () => void;
  onSaveDesign: () => void;
  isLoading?: boolean;
  validationErrors: Map<string, string>;
}

export function ProductConfigurator({
  productType,
  basePrice,
  fields,
  selectedFields,
  onFieldChange,
  quantity,
  onQuantityChange,
  customization,
  onOpenEditor,
  onAddToCart,
  onSaveDesign,
  isLoading = false,
  validationErrors,
}: ProductConfiguratorProps): React.ReactElement {
  // Calculate total price
  const totalPrice = useMemo(() => {
    return calculateItemPrice(basePrice, selectedFields, quantity);
  }, [basePrice, selectedFields, quantity]);

  // Get selected value for a field
  const getSelectedValue = (fieldId: string): string | string[] | number | undefined => {
    const selected = selectedFields.find((sf) => sf.fieldId === fieldId);
    return selected?.selectedValue;
  };

  // Render appropriate field component based on type
  const renderField = (field: ProductField): React.ReactElement => {
    const value = getSelectedValue(field._id);
    const error = validationErrors.get(field._id);

    const handleChange = (newValue: string | string[] | number, priceModifier: number): void => {
      onFieldChange(field._id, newValue, priceModifier, field.name);
    };

    switch (field.fieldType) {
      case "select":
        return (
          <SelectField
            key={field._id}
            field={field}
            value={value as string | undefined}
            onChange={handleChange}
            error={error}
          />
        );
      case "button_group":
        return (
          <ButtonGroupField
            key={field._id}
            field={field}
            value={value as string | undefined}
            onChange={handleChange}
            error={error}
          />
        );
      case "multiselect":
        return (
          <MultiselectField
            key={field._id}
            field={field}
            value={value as string[] | undefined}
            onChange={handleChange}
          />
        );
      case "collapsible":
        return (
          <CollapsibleField
            key={field._id}
            field={field}
            value={value as string[] | undefined}
            onChange={handleChange}
          />
        );
      case "checkbox":
        return (
          <CheckboxField
            key={field._id}
            field={field}
            checked={value === "checked"}
            onChange={handleChange}
          />
        );
      case "number":
        return (
          <NumberField
            key={field._id}
            field={field}
            value={value as number | undefined}
            onChange={handleChange}
            error={error}
          />
        );
      default:
        return <div key={field._id}>Unknown field type</div>;
    }
  };

  const imageCount = customization?.images.length ?? 0;

  return (
    <div className="space-y-6">
      {/* Dynamic Fields */}
      {fields.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-semibold text-gray-900">Configuration</h2>
          {fields.map((field) => renderField(field))}
        </div>
      )}

      {/* Customization Section */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-medium text-blue-900">
              Add Your Custom Design
            </p>
            <p className="text-sm text-blue-700">
              Upload your images and position them on the{" "}
              {productType === "box" ? "box" : "bag"}.
            </p>
            {imageCount > 0 && (
              <p className="mt-1 text-sm font-medium text-blue-800">
                {imageCount}/5 images added
              </p>
            )}
          </div>
          <Button variant="outline" onClick={onOpenEditor}>
            {imageCount > 0 ? "Edit Design" : "Add Images"}
          </Button>
        </div>
      </div>

      {/* Quantity */}
      <div className="flex items-center gap-4">
        <label className="font-medium text-gray-700">Quantity:</label>
        <div className="flex items-center rounded-md border border-gray-300">
          <button
            type="button"
            className="px-3 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
            onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
          >
            -
          </button>
          <input
            type="number"
            className="w-16 border-x border-gray-300 px-2 py-2 text-center focus:outline-none"
            value={quantity}
            min={1}
            max={100}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              if (!isNaN(val) && val >= 1 && val <= 100) {
                onQuantityChange(val);
              }
            }}
          />
          <button
            type="button"
            className="px-3 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
            onClick={() => onQuantityChange(Math.min(100, quantity + 1))}
            disabled={quantity >= 100}
          >
            +
          </button>
        </div>
      </div>

      {/* Price Summary */}
      <div className="border-t border-b py-4">
        <div className="flex items-center justify-between">
          <span className="text-lg font-medium text-gray-700">Total:</span>
          <span className="text-2xl font-bold text-gray-900">
            {formatPrice(totalPrice)}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          size="lg"
          className="flex-1"
          onClick={onAddToCart}
          disabled={isLoading}
        >
          <ShoppingCart className="mr-2 h-4 w-4" />
          {isLoading ? "Adding..." : "Add to Cart"}
        </Button>
        <Button variant="outline" size="lg" onClick={onSaveDesign}>
          <Bookmark className="mr-2 h-4 w-4" />
          Save Design
        </Button>
      </div>
    </div>
  );
}
