"use client";

import { ProductField } from "@/types";
import { formatPrice } from "@/lib/price";
import { cn } from "@/lib/utils";

interface ButtonGroupFieldProps {
  field: ProductField;
  value?: string;
  onChange: (value: string, priceModifier: number) => void;
  error?: string;
}

export function ButtonGroupField({
  field,
  value,
  onChange,
  error,
}: ButtonGroupFieldProps): React.ReactElement {
  const handleSelect = (optionLabel: string): void => {
    const option = field.options.find((opt) => opt.label === optionLabel);
    const priceModifier = option?.priceModifier ?? 0;
    onChange(optionLabel, priceModifier);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        {field.name}
        {field.isRequired && <span className="ml-1 text-red-500">*</span>}
      </label>
      <div className="flex flex-wrap gap-2">
        {field.options.map((option) => {
          const isSelected = value === option.label;
          return (
            <button
              key={option.label}
              type="button"
              onClick={() => handleSelect(option.label)}
              className={cn(
                "rounded-md border px-4 py-2 text-sm font-medium transition-colors",
                isSelected
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50"
              )}
            >
              <span>{option.label}</span>
              {option.priceModifier !== 0 && (
                <span className="ml-1 text-xs opacity-80">
                  {option.priceModifier > 0 ? "+" : ""}
                  {formatPrice(option.priceModifier)}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
