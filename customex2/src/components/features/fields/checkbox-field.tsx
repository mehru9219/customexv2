"use client";

import { ProductField } from "@/types";
import { formatPrice } from "@/lib/price";

interface CheckboxFieldProps {
  field: ProductField;
  checked?: boolean;
  onChange: (value: string, priceModifier: number) => void;
}

export function CheckboxField({
  field,
  checked = false,
  onChange,
}: CheckboxFieldProps): React.ReactElement {
  // For checkbox type, we use the first option for label and price modifier
  const option = field.options[0];
  const priceModifier = option?.priceModifier ?? 0;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const newChecked = e.target.checked;
    onChange(newChecked ? "checked" : "", newChecked ? priceModifier : 0);
  };

  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-md border border-gray-300 bg-white p-3 hover:bg-gray-50">
      <input
        type="checkbox"
        checked={checked}
        onChange={handleChange}
        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
      />
      <span className="text-gray-700">
        {option?.label ?? field.name}
      </span>
      {priceModifier !== 0 && (
        <span className="text-sm text-gray-500">
          ({priceModifier > 0 ? "+" : ""}
          {formatPrice(priceModifier)})
        </span>
      )}
    </label>
  );
}
