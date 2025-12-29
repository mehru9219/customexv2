"use client";

import { useState } from "react";
import { ProductField } from "@/types";
import { formatPrice } from "@/lib/price";
import { ChevronDown, ChevronRight } from "lucide-react";

interface CollapsibleFieldProps {
  field: ProductField;
  value?: string[];
  onChange: (value: string[], priceModifier: number) => void;
}

export function CollapsibleField({
  field,
  value = [],
  onChange,
}: CollapsibleFieldProps): React.ReactElement {
  const [isExpanded, setIsExpanded] = useState(false);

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

  const selectedCount = value.length;

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between rounded-md border border-gray-300 bg-white px-4 py-3 text-left hover:bg-gray-50"
      >
        <span className="font-medium text-gray-700">
          {field.name}
          {selectedCount > 0 && (
            <span className="ml-2 text-sm text-gray-500">
              ({selectedCount} selected)
            </span>
          )}
        </span>
        {isExpanded ? (
          <ChevronDown className="h-5 w-5 text-gray-400" />
        ) : (
          <ChevronRight className="h-5 w-5 text-gray-400" />
        )}
      </button>

      {isExpanded && (
        <div className="space-y-2 rounded-md border border-gray-200 bg-gray-50 p-3">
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
      )}
    </div>
  );
}
