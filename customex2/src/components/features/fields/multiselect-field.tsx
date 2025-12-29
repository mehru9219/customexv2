"use client";

import { ProductField } from "@/types";
import { formatPrice } from "@/lib/price";

interface MultiselectFieldProps {
  field: ProductField;
  value?: string[];
  onChange: (value: string[], priceModifier: number) => void;
}

export function MultiselectField({
  field,
  value = [],
  onChange,
}: MultiselectFieldProps): React.ReactElement {
  const handleToggle = (optionLabel: string): void => {
    const newValue = value.includes(optionLabel)
      ? value.filter((v) => v !== optionLabel)
      : [...value, optionLabel];

    // Calculate total price modifier for selected options
    const totalModifier = field.options
      .filter((opt) => newValue.includes(opt.label))
      .reduce((sum, opt) => sum + opt.priceModifier, 0);

    onChange(newValue, totalModifier);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        {field.name}
      </label>
      <div className="space-y-2 rounded-md border border-gray-300 p-3">
        {field.options.map((option) => {
          const isChecked = value.includes(option.label);
          return (
            <label
              key={option.label}
              className="flex cursor-pointer items-center gap-3"
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => handleToggle(option.label)}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-gray-700">{option.label}</span>
              {option.priceModifier !== 0 && (
                <span className="text-sm text-gray-500">
                  ({option.priceModifier > 0 ? "+" : ""}
                  {formatPrice(option.priceModifier)})
                </span>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}
