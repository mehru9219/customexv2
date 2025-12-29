"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../../convex/_generated/api";
import { Id } from "../../../../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, parsePriceToCents } from "@/lib/price";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  GripVertical,
  Package,
  ShoppingBag,
} from "lucide-react";

type FieldType =
  | "select"
  | "button_group"
  | "multiselect"
  | "collapsible"
  | "checkbox"
  | "number";

interface FieldOption {
  label: string;
  labelEs: string;
  priceModifier: number;
}

interface ProductField {
  _id?: Id<"productFields">;
  name: string;
  nameEs: string;
  fieldType: FieldType;
  options: FieldOption[];
  min?: number;
  max?: number;
  step?: number;
  isRequired: boolean;
  displayOrder: number;
}

export default function ProductEditorPage() {
  const params = useParams();
  const router = useRouter();
  const isNew = params.id === "new";
  const productId = isNew ? null : (params.id as Id<"products">);

  const productData = useQuery(
    api.products.get,
    productId ? { id: productId } : "skip"
  );

  const createMutation = useMutation(api.products.create);
  const updateMutation = useMutation(api.products.update);
  const addFieldMutation = useMutation(api.products.addField);
  const updateFieldMutation = useMutation(api.products.updateField);
  const removeFieldMutation = useMutation(api.products.removeField);

  // Form state
  const [name, setName] = useState("");
  const [nameEs, setNameEs] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionEs, setDescriptionEs] = useState("");
  const [type, setType] = useState<"box" | "tote_bag">("box");
  const [basePrice, setBasePrice] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [fields, setFields] = useState<ProductField[]>([]);

  const [isSaving, setIsSaving] = useState(false);
  const [editingFieldIndex, setEditingFieldIndex] = useState<number | null>(
    null
  );

  // Load existing product data
  useEffect(() => {
    if (productData) {
      const { product, fields: productFields } = productData;
      setName(product.name);
      setNameEs(product.nameEs);
      setDescription(product.description);
      setDescriptionEs(product.descriptionEs);
      setType(product.type);
      setBasePrice((product.basePrice / 100).toFixed(2));
      setIsActive(product.isActive);
      setFields(
        productFields.map((f) => ({
          _id: f._id,
          name: f.name,
          nameEs: f.nameEs,
          fieldType: f.fieldType,
          options: f.options,
          min: f.min,
          max: f.max,
          step: f.step,
          isRequired: f.isRequired,
          displayOrder: f.displayOrder,
        }))
      );
    }
  }, [productData]);

  const isLoading = !isNew && productData === undefined;

  const handleSave = async () => {
    // Validate
    if (!name.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (!nameEs.trim()) {
      toast.error("Spanish product name is required");
      return;
    }
    const priceInCents = parsePriceToCents(basePrice);
    if (isNaN(priceInCents) || priceInCents < 0) {
      toast.error("Invalid base price");
      return;
    }

    setIsSaving(true);

    try {
      if (isNew) {
        // Create new product
        const result = await createMutation({
          name: name.trim(),
          nameEs: nameEs.trim(),
          description: description.trim(),
          descriptionEs: descriptionEs.trim(),
          type,
          basePrice: priceInCents,
          images: [],
          isActive,
        });

        // Add fields
        for (const field of fields) {
          await addFieldMutation({
            productId: result.productId,
            name: field.name,
            nameEs: field.nameEs,
            fieldType: field.fieldType,
            options: field.options,
            min: field.min,
            max: field.max,
            step: field.step,
            isRequired: field.isRequired,
          });
        }

        toast.success("Product created");
        router.push("/admin/products");
      } else {
        // Update existing product
        await updateMutation({
          productId: productId!,
          name: name.trim(),
          nameEs: nameEs.trim(),
          description: description.trim(),
          descriptionEs: descriptionEs.trim(),
          type,
          basePrice: priceInCents,
          isActive,
        });

        // Update fields
        const existingFieldIds = new Set(
          productData?.fields.map((f) => f._id) ?? []
        );

        for (const field of fields) {
          if (field._id) {
            // Update existing field
            await updateFieldMutation({
              fieldId: field._id,
              name: field.name,
              nameEs: field.nameEs,
              fieldType: field.fieldType,
              options: field.options,
              min: field.min,
              max: field.max,
              step: field.step,
              isRequired: field.isRequired,
              displayOrder: field.displayOrder,
            });
            existingFieldIds.delete(field._id);
          } else {
            // Add new field
            await addFieldMutation({
              productId: productId!,
              name: field.name,
              nameEs: field.nameEs,
              fieldType: field.fieldType,
              options: field.options,
              min: field.min,
              max: field.max,
              step: field.step,
              isRequired: field.isRequired,
            });
          }
        }

        // Remove deleted fields
        for (const deletedId of existingFieldIds) {
          await removeFieldMutation({ fieldId: deletedId });
        }

        toast.success("Product updated");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save product"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const addNewField = () => {
    setFields([
      ...fields,
      {
        name: "",
        nameEs: "",
        fieldType: "select",
        options: [{ label: "", labelEs: "", priceModifier: 0 }],
        isRequired: false,
        displayOrder: fields.length,
      },
    ]);
    setEditingFieldIndex(fields.length);
  };

  const removeField = (index: number) => {
    setFields(fields.filter((_, i) => i !== index));
    setEditingFieldIndex(null);
  };

  const updateField = (index: number, updates: Partial<ProductField>) => {
    setFields(
      fields.map((field, i) =>
        i === index ? { ...field, ...updates } : field
      )
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (!isNew && productData === null) {
    return (
      <div className="text-center">
        <p className="text-gray-600">Product not found</p>
        <Button asChild className="mt-4">
          <Link href="/admin/products">Back to Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/products"
            className="rounded p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            {isNew ? "New Product" : "Edit Product"}
          </h1>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="mr-2 h-4 w-4" />
          {isSaving ? "Saving..." : "Save Product"}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Form */}
        <div className="space-y-6 lg:col-span-2">
          {/* Basic Info */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Basic Information
            </h2>

            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name (English)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                    placeholder="Product name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name (Spanish)
                  </label>
                  <input
                    type="text"
                    value={nameEs}
                    onChange={(e) => setNameEs(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                    placeholder="Nombre del producto"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Description (English)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                  placeholder="Product description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Description (Spanish)
                </label>
                <textarea
                  value={descriptionEs}
                  onChange={(e) => setDescriptionEs(e.target.value)}
                  rows={3}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                  placeholder="Descripcion del producto"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Type
                  </label>
                  <div className="mt-2 flex gap-4">
                    <button
                      type="button"
                      onClick={() => setType("box")}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                        type === "box"
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-gray-300 text-gray-700 hover:bg-gray-50"
                      )}
                    >
                      <Package className="h-4 w-4" />
                      Box
                    </button>
                    <button
                      type="button"
                      onClick={() => setType("tote_bag")}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                        type === "tote_bag"
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-gray-300 text-gray-700 hover:bg-gray-50"
                      )}
                    >
                      <ShoppingBag className="h-4 w-4" />
                      Tote Bag
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Base Price ($)
                  </label>
                  <input
                    type="text"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                    placeholder="0.00"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Dynamic Fields */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Configuration Fields
              </h2>
              <Button size="sm" variant="outline" onClick={addNewField}>
                <Plus className="mr-1 h-4 w-4" />
                Add Field
              </Button>
            </div>

            {fields.length === 0 ? (
              <p className="text-center text-gray-500 py-8">
                No configuration fields yet. Add fields to allow customers to
                customize this product.
              </p>
            ) : (
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <FieldEditor
                    key={index}
                    field={field}
                    isOpen={editingFieldIndex === index}
                    onToggle={() =>
                      setEditingFieldIndex(
                        editingFieldIndex === index ? null : index
                      )
                    }
                    onUpdate={(updates) => updateField(index, updates)}
                    onRemove={() => removeField(index)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Status</h2>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Active (visible to customers)</span>
            </label>
          </div>

          {/* Preview */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Preview</h2>
            <div className="rounded-lg border border-gray-200 p-4">
              <div className="flex h-24 items-center justify-center rounded-lg bg-gray-100">
                {type === "box" ? (
                  <Package className="h-12 w-12 text-gray-400" />
                ) : (
                  <ShoppingBag className="h-12 w-12 text-gray-400" />
                )}
              </div>
              <p className="mt-3 font-medium text-gray-900">
                {name || "Product Name"}
              </p>
              <p className="text-sm text-gray-500">
                {type === "box" ? "Box" : "Tote Bag"}
              </p>
              <p className="mt-2 text-lg font-semibold text-gray-900">
                {basePrice
                  ? formatPrice(parsePriceToCents(basePrice))
                  : "$0.00"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FieldEditor({
  field,
  isOpen,
  onToggle,
  onUpdate,
  onRemove,
}: {
  field: ProductField;
  isOpen: boolean;
  onToggle: () => void;
  onUpdate: (updates: Partial<ProductField>) => void;
  onRemove: () => void;
}) {
  const fieldTypeLabels: Record<FieldType, string> = {
    select: "Dropdown",
    button_group: "Button Group",
    multiselect: "Multi-select",
    collapsible: "Collapsible",
    checkbox: "Checkbox",
    number: "Number",
  };

  const addOption = () => {
    onUpdate({
      options: [...field.options, { label: "", labelEs: "", priceModifier: 0 }],
    });
  };

  const updateOption = (
    optionIndex: number,
    updates: Partial<FieldOption>
  ) => {
    onUpdate({
      options: field.options.map((opt, i) =>
        i === optionIndex ? { ...opt, ...updates } : opt
      ),
    });
  };

  const removeOption = (optionIndex: number) => {
    onUpdate({
      options: field.options.filter((_, i) => i !== optionIndex),
    });
  };

  return (
    <div className="rounded-lg border border-gray-200">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between p-4 text-left hover:bg-gray-50"
      >
        <div className="flex items-center gap-3">
          <GripVertical className="h-4 w-4 text-gray-400" />
          <div>
            <p className="font-medium text-gray-900">
              {field.name || "Untitled Field"}
            </p>
            <p className="text-sm text-gray-500">
              {fieldTypeLabels[field.fieldType]} ·{" "}
              {field.isRequired ? "Required" : "Optional"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </button>

      {isOpen && (
        <div className="border-t border-gray-200 p-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Field Name (English)
              </label>
              <input
                type="text"
                value={field.name}
                onChange={(e) => onUpdate({ name: e.target.value })}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                placeholder="e.g., Size"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Field Name (Spanish)
              </label>
              <input
                type="text"
                value={field.nameEs}
                onChange={(e) => onUpdate({ nameEs: e.target.value })}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                placeholder="e.g., Tamano"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Field Type
              </label>
              <select
                value={field.fieldType}
                onChange={(e) =>
                  onUpdate({ fieldType: e.target.value as FieldType })
                }
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                {Object.entries(fieldTypeLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={field.isRequired}
                  onChange={(e) => onUpdate({ isRequired: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600"
                />
                <span className="text-sm text-gray-700">Required</span>
              </label>
            </div>
          </div>

          {/* Options */}
          {["select", "button_group", "multiselect", "collapsible"].includes(
            field.fieldType
          ) && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-700">
                  Options
                </label>
                <button
                  type="button"
                  onClick={addOption}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Option
                </button>
              </div>
              <div className="space-y-2">
                {field.options.map((option, optIndex) => (
                  <div key={optIndex} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={option.label}
                      onChange={(e) =>
                        updateOption(optIndex, { label: e.target.value })
                      }
                      placeholder="Label (EN)"
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={option.labelEs}
                      onChange={(e) =>
                        updateOption(optIndex, { labelEs: e.target.value })
                      }
                      placeholder="Label (ES)"
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
                    />
                    <div className="relative">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                        +$
                      </span>
                      <input
                        type="number"
                        value={option.priceModifier / 100}
                        onChange={(e) =>
                          updateOption(optIndex, {
                            priceModifier: Math.round(
                              parseFloat(e.target.value || "0") * 100
                            ),
                          })
                        }
                        placeholder="0.00"
                        className="w-20 rounded-lg border border-gray-300 pl-7 pr-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    {field.options.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeOption(optIndex)}
                        className="text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Number field settings */}
          {field.fieldType === "number" && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Min
                </label>
                <input
                  type="number"
                  value={field.min ?? ""}
                  onChange={(e) =>
                    onUpdate({
                      min: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Max
                </label>
                <input
                  type="number"
                  value={field.max ?? ""}
                  onChange={(e) =>
                    onUpdate({
                      max: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Step
                </label>
                <input
                  type="number"
                  value={field.step ?? ""}
                  onChange={(e) =>
                    onUpdate({
                      step: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
