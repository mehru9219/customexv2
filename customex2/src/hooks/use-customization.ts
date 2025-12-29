"use client";

import { useRef, useCallback, useState, useEffect } from "react";
import * as fabric from "fabric";
import { ImagePosition, Customization } from "@/types";

interface UseCustomizationOptions {
  productType: "box" | "tote_bag";
  initialCustomization?: Customization;
  onUploadImage: (file: File) => Promise<string>; // Returns storage ID
  getImageUrl: (storageId: string) => Promise<string | null>;
}

interface UseCustomizationReturn {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  images: ImagePosition[];
  toteSide: "front" | "front_back";
  setToteSide: (side: "front" | "front_back") => void;
  addImage: (file: File) => Promise<void>;
  removeImage: (fileId: string) => void;
  selectImage: (fileId: string) => void;
  getCustomization: () => Customization | undefined;
  hasChanges: boolean;
  isLoading: boolean;
  error: string | null;
  initCanvas: () => void;
  destroyCanvas: () => void;
}

// Box net layout dimensions (relative to canvas)
const BOX_NET_LAYOUT = {
  width: 650,
  height: 500,
  faces: [
    { id: "top", x: 200, y: 0, width: 150, height: 150, label: "TOP" },
    { id: "left", x: 0, y: 150, width: 150, height: 150, label: "LEFT" },
    { id: "front", x: 150, y: 150, width: 150, height: 150, label: "FRONT" },
    { id: "right", x: 300, y: 150, width: 150, height: 150, label: "RIGHT" },
    { id: "back", x: 450, y: 150, width: 150, height: 150, label: "BACK" },
    { id: "bottom", x: 200, y: 300, width: 150, height: 150, label: "BOTTOM" },
  ],
};

// Tote bag layout dimensions
const TOTE_BAG_LAYOUT = {
  width: 600,
  height: 400,
  front: { x: 50, y: 50, width: 220, height: 300, label: "FRONT" },
  back: { x: 330, y: 50, width: 220, height: 300, label: "BACK" },
};

// Extended FabricObject type with custom properties
interface FabricImageWithStorage extends fabric.FabricImage {
  storageId?: string;
}

export function useCustomization({
  productType,
  initialCustomization,
  onUploadImage,
  getImageUrl,
}: UseCustomizationOptions): UseCustomizationReturn {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const [images, setImages] = useState<ImagePosition[]>(
    initialCustomization?.images ?? []
  );
  const [toteSide, setToteSide] = useState<"front" | "front_back">(
    initialCustomization?.toteSide ?? "front"
  );
  const [hasChanges, setHasChanges] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize canvas
  const initCanvas = useCallback(() => {
    if (!canvasRef.current || fabricCanvasRef.current) return;

    const layout = productType === "box" ? BOX_NET_LAYOUT : TOTE_BAG_LAYOUT;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: layout.width,
      height: layout.height,
      backgroundColor: "#f3f4f6",
      selection: true,
    });

    fabricCanvasRef.current = canvas;

    // Draw face labels as background
    if (productType === "box") {
      // Draw box net faces
      BOX_NET_LAYOUT.faces.forEach((face) => {
        // Face rectangle
        const rect = new fabric.Rect({
          left: face.x,
          top: face.y,
          width: face.width,
          height: face.height,
          fill: "#ffffff",
          stroke: "#e5e7eb",
          strokeWidth: 1,
          selectable: false,
          evented: false,
        });
        canvas.add(rect);

        // Face label
        const text = new fabric.FabricText(face.label, {
          left: face.x + face.width / 2,
          top: face.y + face.height / 2,
          originX: "center",
          originY: "center",
          fontSize: 16,
          fontFamily: "system-ui, sans-serif",
          fill: "rgba(0, 0, 0, 0.2)",
          selectable: false,
          evented: false,
        });
        canvas.add(text);
      });
    } else {
      // Draw tote bag faces
      const drawToteFace = (
        faceConfig: typeof TOTE_BAG_LAYOUT.front,
        visible: boolean
      ): void => {
        if (!visible) return;

        const rect = new fabric.Rect({
          left: faceConfig.x,
          top: faceConfig.y,
          width: faceConfig.width,
          height: faceConfig.height,
          fill: "#ffffff",
          stroke: "#e5e7eb",
          strokeWidth: 1,
          selectable: false,
          evented: false,
        });
        canvas.add(rect);

        const text = new fabric.FabricText(faceConfig.label, {
          left: faceConfig.x + faceConfig.width / 2,
          top: faceConfig.y + faceConfig.height / 2,
          originX: "center",
          originY: "center",
          fontSize: 16,
          fontFamily: "system-ui, sans-serif",
          fill: "rgba(0, 0, 0, 0.2)",
          selectable: false,
          evented: false,
        });
        canvas.add(text);
      };

      drawToteFace(TOTE_BAG_LAYOUT.front, true);
      drawToteFace(TOTE_BAG_LAYOUT.back, toteSide === "front_back");
    }

    // Load existing images
    const loadExistingImages = async (): Promise<void> => {
      for (const img of images) {
        const url = await getImageUrl(img.fileId);
        if (url) {
          fabric.FabricImage.fromURL(url, { crossOrigin: "anonymous" }).then(
            (fabricImg: fabric.FabricImage) => {
              fabricImg.set({
                left: (img.position.x / 100) * layout.width,
                top: (img.position.y / 100) * layout.height,
                scaleX: img.scale,
                scaleY: img.scale,
                angle: img.rotation,
                originX: "center",
                originY: "center",
              });
              (fabricImg as FabricImageWithStorage).storageId = img.fileId;
              canvas.add(fabricImg);
              canvas.renderAll();
            }
          );
        }
      }
    };

    loadExistingImages();

    // Handle object modification
    canvas.on("object:modified", () => {
      setHasChanges(true);
      updateImagesFromCanvas();
    });

    // Handle rotation snapping
    canvas.on("object:rotating", (e: fabric.TEvent<fabric.TPointerEvent>) => {
      const obj = e.target;
      if (!obj) return;

      // Snap to 0, 90, 180, 270 degrees
      const angle = obj.angle ?? 0;
      const snapAngles = [0, 90, 180, 270];
      const snapThreshold = 5;

      for (const snapAngle of snapAngles) {
        if (Math.abs(angle - snapAngle) < snapThreshold) {
          obj.set("angle", snapAngle);
          break;
        }
        // Handle 360 wrap
        if (Math.abs(angle - 360) < snapThreshold) {
          obj.set("angle", 0);
          break;
        }
      }
    });

    canvas.renderAll();
  }, [productType, images, toteSide, getImageUrl]);

  // Update images array from canvas state
  const updateImagesFromCanvas = useCallback(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const layout = productType === "box" ? BOX_NET_LAYOUT : TOTE_BAG_LAYOUT;
    const fabricImages = canvas
      .getObjects()
      .filter(
        (obj): obj is FabricImageWithStorage =>
          obj.type === "image" && !!(obj as FabricImageWithStorage).storageId
      );

    const updatedImages: ImagePosition[] = fabricImages.map(
      (img: FabricImageWithStorage, index: number) => {
        const storageId = img.storageId ?? "";
        return {
          fileId: storageId,
          position: {
            x: ((img.left ?? 0) / layout.width) * 100,
            y: ((img.top ?? 0) / layout.height) * 100,
          },
          scale: img.scaleX ?? 1,
          rotation: img.angle ?? 0,
          zIndex: index,
        };
      }
    );

    setImages(updatedImages);
  }, [productType]);

  // Destroy canvas
  const destroyCanvas = useCallback(() => {
    if (fabricCanvasRef.current) {
      fabricCanvasRef.current.dispose();
      fabricCanvasRef.current = null;
    }
  }, []);

  // Add image to canvas
  const addImage = useCallback(
    async (file: File): Promise<void> => {
      if (images.length >= 5) {
        setError("Maximum 5 images allowed");
        return;
      }

      // Validate file type
      if (!["image/png", "image/jpeg"].includes(file.type)) {
        setError("Only PNG and JPG files accepted");
        return;
      }

      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError("Image must be smaller than 10MB");
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // Upload to storage
        const storageId = await onUploadImage(file);

        // Get URL
        const url = await getImageUrl(storageId);
        if (!url) {
          throw new Error("Failed to get image URL");
        }

        const canvas = fabricCanvasRef.current;
        if (!canvas) return;

        const layout = productType === "box" ? BOX_NET_LAYOUT : TOTE_BAG_LAYOUT;

        // Add to canvas
        fabric.FabricImage.fromURL(url, { crossOrigin: "anonymous" }).then(
          (fabricImg: fabric.FabricImage) => {
            // Scale to fit reasonably on canvas
            const maxSize = 150;
            const imgWidth = fabricImg.width ?? 100;
            const imgHeight = fabricImg.height ?? 100;
            const scale = Math.min(maxSize / imgWidth, maxSize / imgHeight, 1);

            fabricImg.set({
              left: layout.width / 2,
              top: layout.height / 2,
              scaleX: scale,
              scaleY: scale,
              originX: "center",
              originY: "center",
            });

            (fabricImg as FabricImageWithStorage).storageId = storageId;

            canvas.add(fabricImg);
            canvas.setActiveObject(fabricImg);
            canvas.renderAll();

            // Update images state
            const newImage: ImagePosition = {
              fileId: storageId,
              position: { x: 50, y: 50 },
              scale,
              rotation: 0,
              zIndex: images.length,
            };

            setImages((prev) => [...prev, newImage]);
            setHasChanges(true);
          }
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to upload image");
      } finally {
        setIsLoading(false);
      }
    },
    [images.length, onUploadImage, getImageUrl, productType]
  );

  // Remove image from canvas
  const removeImage = useCallback((fileId: string): void => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const objects = canvas.getObjects();
    const toRemove = objects.find(
      (obj): obj is FabricImageWithStorage =>
        obj.type === "image" &&
        (obj as FabricImageWithStorage).storageId === fileId
    );

    if (toRemove) {
      canvas.remove(toRemove);
      canvas.renderAll();
    }

    setImages((prev) => prev.filter((img) => img.fileId !== fileId));
    setHasChanges(true);
  }, []);

  // Select image on canvas
  const selectImage = useCallback((fileId: string): void => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const objects = canvas.getObjects();
    const toSelect = objects.find(
      (obj): obj is FabricImageWithStorage =>
        obj.type === "image" &&
        (obj as FabricImageWithStorage).storageId === fileId
    );

    if (toSelect) {
      canvas.setActiveObject(toSelect);
      canvas.renderAll();
    }
  }, []);

  // Get current customization state
  const getCustomization = useCallback((): Customization | undefined => {
    if (images.length === 0) return undefined;

    // Update from canvas before returning
    updateImagesFromCanvas();

    return {
      type: productType,
      toteSide: productType === "tote_bag" ? toteSide : undefined,
      images,
    };
  }, [images, productType, toteSide, updateImagesFromCanvas]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      destroyCanvas();
    };
  }, [destroyCanvas]);

  return {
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
  };
}
