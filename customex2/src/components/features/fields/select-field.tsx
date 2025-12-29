"use client";

import { ProductField } from "@/types";
import { formatPrice } from "@/lib/price";

interface SelectFieldProps {
  field: ProductField;
  value?: string;
  onChange: (value: string, priceModifier: number) => void;
  error?: string;
}

export function SelectField({
  field,
  value,
  onChange,
  error,
}: SelectFieldProps): React.ReactElement {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    const selectedValue = e.target.value;
    const option = field.options.find((opt) => opt.label === selectedValue);
    const priceModifier = option?.priceModifier ?? 0;
    onChange(selectedValue, priceModifier);
  };

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">
        {field.name}
        {field.isRequired && <span className="ml-1 text-red-500">*</span>}
      </label>
      <select
        className={`w-full rounded-md border px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 ${
          error ? "border-red-500" : "border-gray-300"
        }`}
        value={value ?? ""}
        onChange={handleChange}
      >
        <option value="">Select an option</option>
        {field.options.map((option) => (
          <option key={option.label} value={option.label}>
            {option.label}
            {option.priceModifier !== 0 && (
              ` (${option.priceModifier > 0 ? "+" : ""}${formatPrice(option.priceModifier)})`
            )}
          </option>
        ))}
      </select>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
