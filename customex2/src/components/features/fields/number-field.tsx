"use client";

import { ProductField } from "@/types";
import { formatPrice } from "@/lib/price";

interface NumberFieldProps {
  field: ProductField;
  value?: number;
  onChange: (value: number, priceModifier: number) => void;
  error?: string;
}

export function NumberField({
  field,
  value,
  onChange,
  error,
}: NumberFieldProps): React.ReactElement {
  const min = field.min ?? 0;
  const max = field.max ?? 100;
  const step = field.step ?? 1;
  // For number fields, price modifier is per unit (from first option)
  const modifierPerUnit = field.options[0]?.priceModifier ?? 0;

  const currentValue = value ?? min;

  const handleChange = (newValue: number): void => {
    const clampedValue = Math.min(max, Math.max(min, newValue));
    const totalModifier = clampedValue * modifierPerUnit;
    onChange(clampedValue, totalModifier);
  };

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">
        {field.name}
        {field.isRequired && <span className="ml-1 text-red-500">*</span>}
        {modifierPerUnit !== 0 && (
          <span className="ml-2 text-xs text-gray-500">
            ({modifierPerUnit > 0 ? "+" : ""}{formatPrice(modifierPerUnit)} each)
          </span>
        )}
      </label>
      <div className="flex items-center rounded-md border border-gray-300">
        <button
          type="button"
          className="px-3 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
          onClick={() => handleChange(currentValue - step)}
          disabled={currentValue <= min}
        >
          -
        </button>
        <input
          type="number"
          className={`w-20 border-x border-gray-300 px-2 py-2 text-center focus:outline-none ${
            error ? "bg-red-50" : ""
          }`}
          value={currentValue}
          min={min}
          max={max}
          step={step}
          onChange={(e) => {
            const val = parseFloat(e.target.value);
            if (!isNaN(val)) {
              handleChange(val);
            }
          }}
        />
        <button
          type="button"
          className="px-3 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
          onClick={() => handleChange(currentValue + step)}
          disabled={currentValue >= max}
        >
          +
        </button>
      </div>
      {currentValue > 0 && modifierPerUnit !== 0 && (
        <p className="text-sm text-gray-500">
          Subtotal: {formatPrice(currentValue * modifierPerUnit)}
        </p>
      )}
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
