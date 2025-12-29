"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Customization, ImagePosition } from "@/types";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useCustomization } from "@/hooks/use-customization";
import { X, Upload, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface CustomizationEditorProps {
  isOpen: boolean;
  onClose: () => void;
  productType: "box" | "tote_bag";
  initialCustomization?: Customization;
  onSave: (customization: Customization | undefined) => void;
}

export function CustomizationEditor({
  isOpen,
  onClose,
  productType,
  initialCustomization,
  onSave,
}: CustomizationEditorProps): React.ReactElement {
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateUploadUrl = useMutation(api.files.generateUploadUrl);

  // Upload image handler
  const handleUploadImage = useCallback(
    async (file: File): Promise<string> => {
      // Get upload URL
      const uploadUrl = await generateUploadUrl();

      // Upload the file
      const response = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!response.ok) {
        throw new Error("Failed to upload image");
      }

      const { storageId } = await response.json();
      return storageId;
    },
    [generateUploadUrl]
  );

  // Get image URL handler - using a simple approach
  const handleGetImageUrl = useCallback(
    async (storageId: string): Promise<string | null> => {
      // We'll use a different approach - store URLs when images are added
      // For now, we return null and let the component handle it
      return null;
    },
    []
  );

  const {
    canvasRef,
    images,
    toteSide,
    setToteSide,
    addImage,
    removeImage,
    selectImage,
    getCustomization,
    hasChanges,
    isLoading,
    error,
    initCanvas,
    destroyCanvas,
  } = useCustomization({
    productType,
    initialCustomization,
    onUploadImage: handleUploadImage,
    getImageUrl: handleGetImageUrl,
  });

  // Initialize canvas when modal opens
  useEffect(() => {
    if (isOpen) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        initCanvas();
      }, 100);
      return () => clearTimeout(timer);
    } else {
      destroyCanvas();
    }
  }, [isOpen, initCanvas, destroyCanvas]);

  // Handle error display
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Handle file selection
  const handleFileSelect = async (
    e: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    await addImage(file);

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle drag and drop
  const handleDrop = async (e: React.DragEvent): Promise<void> => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    await addImage(file);
  };

  const handleDragOver = (e: React.DragEvent): void => {
    e.preventDefault();
  };

  // Handle cancel
  const handleCancel = (): void => {
    if (hasChanges) {
      setShowDiscardConfirm(true);
    } else {
      onClose();
    }
  };

  // Handle discard confirmation
  const handleDiscard = (): void => {
    setShowDiscardConfirm(false);
    onClose();
  };

  // Handle done
  const handleDone = (): void => {
    const customization = getCustomization();
    onSave(customization);
    onClose();
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={handleCancel} size="xl">
        <div className="flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b px-6 py-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Customize Your {productType === "box" ? "Box" : "Tote Bag"}
            </h2>
            <button
              onClick={handleCancel}
              className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Tote side toggle */}
          {productType === "tote_bag" && (
            <div className="border-b px-6 py-3">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-700">Side:</span>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="toteSide"
                    value="front"
                    checked={toteSide === "front"}
                    onChange={() => setToteSide("front")}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Front only</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="toteSide"
                    value="front_back"
                    checked={toteSide === "front_back"}
                    onChange={() => setToteSide("front_back")}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Front + Back</span>
                </label>
              </div>
            </div>
          )}

          {/* Canvas Area */}
          <div
            className="flex flex-1 items-center justify-center bg-gray-100 p-4"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <div className="overflow-auto rounded-lg bg-white shadow-inner">
              <canvas ref={canvasRef} />
            </div>
          </div>

          {/* Image Strip */}
          <div className="border-t px-6 py-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">
                Images ({images.length}/5):
              </span>

              {/* Image thumbnails */}
              <div className="flex gap-2">
                {images.map((img) => (
                  <ImageThumbnail
                    key={img.fileId}
                    image={img}
                    onSelect={() => selectImage(img.fileId)}
                    onRemove={() => removeImage(img.fileId)}
                  />
                ))}

                {/* Add more button */}
                {images.length < 5 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading}
                    className="flex h-16 w-16 items-center justify-center rounded-md border-2 border-dashed border-gray-300 text-gray-400 hover:border-gray-400 hover:text-gray-500 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Upload className="h-5 w-5" />
                    )}
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={handleFileSelect}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t px-6 py-4">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button onClick={handleDone}>Done</Button>
          </div>
        </div>
      </Modal>

      {/* Discard Confirmation Modal */}
      <Modal
        isOpen={showDiscardConfirm}
        onClose={() => setShowDiscardConfirm(false)}
        size="sm"
      >
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Discard changes?
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            You have unsaved changes. Are you sure you want to discard them?
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setShowDiscardConfirm(false)}
            >
              Keep Editing
            </Button>
            <Button variant="danger" onClick={handleDiscard}>
              Discard
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

// Image thumbnail component
interface ImageThumbnailProps {
  image: ImagePosition;
  onSelect: () => void;
  onRemove: () => void;
}

function ImageThumbnail({
  image,
  onSelect,
  onRemove,
}: ImageThumbnailProps): React.ReactElement {
  // Get the URL for this image
  const imageUrl = useQuery(api.files.getUrl, { storageId: image.fileId });

  return (
    <div className="group relative">
      <button
        type="button"
        onClick={onSelect}
        className="h-16 w-16 overflow-hidden rounded-md border-2 border-gray-200 bg-gray-100 hover:border-blue-500"
      >
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt="Customization"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          </div>
        )}
      </button>
      <button
        type="button"
        onClick={onRemove}
        className="absolute -right-1 -top-1 hidden rounded-full bg-red-500 p-0.5 text-white hover:bg-red-600 group-hover:block"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
