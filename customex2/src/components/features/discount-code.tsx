"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/price";
import { Tag, X, Loader2 } from "lucide-react";

interface DiscountCodeProps {
  appliedCode: string | null;
  discountAmount: number;
  onApply: (code: string) => Promise<{ success: boolean; error?: string }>;
  onRemove: () => void;
  isLoading?: boolean;
}

export function DiscountCode({
  appliedCode,
  discountAmount,
  onApply,
  onRemove,
  isLoading = false,
}: DiscountCodeProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  const handleApply = async () => {
    if (!code.trim()) {
      setError("Please enter a discount code");
      return;
    }

    setError(null);
    setIsApplying(true);

    try {
      const result = await onApply(code.trim().toUpperCase());
      if (result.success) {
        setCode("");
      } else {
        setError(result.error || "Invalid discount code");
      }
    } catch (err) {
      setError("Failed to apply discount code");
    } finally {
      setIsApplying(false);
    }
  };

  // If a code is already applied, show the applied state
  if (appliedCode) {
    return (
      <div className="rounded-lg bg-green-50 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-green-600" />
            <div>
              <span className="font-medium text-green-800">{appliedCode}</span>
              <span className="ml-2 text-sm text-green-600">
                -{formatPrice(discountAmount)} applied
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            disabled={isLoading}
            className="text-green-600 hover:text-green-800 hover:bg-green-100"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          type="text"
          placeholder="Discount code"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError(null);
          }}
          disabled={isApplying}
          className="flex-1 uppercase"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleApply();
            }
          }}
        />
        <Button
          variant="outline"
          onClick={handleApply}
          disabled={isApplying || !code.trim()}
        >
          {isApplying ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Apply"
          )}
        </Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
