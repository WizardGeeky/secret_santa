"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Crop,
  ImagePlus,
  RefreshCw,
  Trash2,
  UploadCloud,
  ZoomIn,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { ServiceStatus, UploadedPhotoInfo } from "@/types/surprise";

interface ImageUploaderProps {
  uploadedPhoto: UploadedPhotoInfo | null;
  localPreviewUrl: string | null;
  serviceStatus: ServiceStatus | null;
  checkingStatus?: boolean;
  onRecheckStatus?: () => void;
  onUploaded: (info: UploadedPhotoInfo, previewUrl: string) => void;
  onRemove: () => void;
}

type AspectOption = {
  id: "auto" | "1:1" | "4:5" | "4:3" | "16:9";
  label: string;
  ratio: number | null;
};

const ASPECT_OPTIONS: AspectOption[] = [
  { id: "auto", label: "Original", ratio: null },
  { id: "4:5", label: "4:5 Portrait", ratio: 4 / 5 },
  { id: "1:1", label: "1:1 Square", ratio: 1 },
  { id: "4:3", label: "4:3 Classic", ratio: 4 / 3 },
  { id: "16:9", label: "16:9 Wide", ratio: 16 / 9 },
];

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ImageUploader({
  uploadedPhoto,
  localPreviewUrl,
  serviceStatus,
  checkingStatus = false,
  onRecheckStatus,
  onUploaded,
  onRemove,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [draggingFile, setDraggingFile] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Staged local image before upload (enables crop & aspect-ratio editing)
  const [stagedUrl, setStagedUrl] = useState<string | null>(null);
  const [stagedFile, setStagedFile] = useState<File | null>(null);
  const [imgDimensions, setImgDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [aspectId, setAspectId] = useState<AspectOption["id"]>("4:5");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  // Upload progress state
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    return () => {
      if (stagedUrl && stagedUrl.startsWith("blob:")) {
        URL.revokeObjectURL(stagedUrl);
      }
    };
  }, [stagedUrl]);

  const validateAndStage = useCallback((file: File) => {
    setError(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Please select a JPEG, PNG, or WebP photograph.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Photograph must be 5 MB or smaller. Please choose a lighter image.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const probe = new window.Image();
    probe.onload = () => {
      setImgDimensions({ width: probe.naturalWidth, height: probe.naturalHeight });
      setStagedFile(file);
      setStagedUrl(objectUrl);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      const ratio = probe.naturalWidth / probe.naturalHeight;
      if (ratio >= 0.9 && ratio <= 1.1) setAspectId("1:1");
      else if (ratio < 0.9) setAspectId("4:5");
      else if (ratio <= 1.5) setAspectId("4:3");
      else setAspectId("16:9");
    };
    probe.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setError("We could not read that image file. Please try another photo.");
    };
    probe.src = objectUrl;
  }, []);

  const handleFilePick = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    validateAndStage(file);
  };

  const renderCroppedBlob = async (): Promise<{ blob: Blob; dataUrl: string }> => {
    if (!stagedUrl || !imgDimensions || !stagedFile) {
      throw new Error("No image selected.");
    }

    const option =
      ASPECT_OPTIONS.find((a) => a.id === aspectId) ?? ASPECT_OPTIONS[0];
    const targetRatio =
      option.ratio ?? imgDimensions.width / imgDimensions.height;

    const img = new window.Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Could not load selected image."));
      img.src = stagedUrl;
    });

    const maxEdge = 1600;
    let outW: number;
    let outH: number;
    if (targetRatio >= 1) {
      outW = Math.min(maxEdge, Math.max(img.naturalWidth, 900));
      outH = Math.round(outW / targetRatio);
    } else {
      outH = Math.min(maxEdge, Math.max(img.naturalHeight, 900));
      outW = Math.round(outH * targetRatio);
    }

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");

    // Compute cover scaling inside target crop box with user zoom & offset
    const imgRatio = img.naturalWidth / img.naturalHeight;
    let baseDrawW: number;
    let baseDrawH: number;
    if (imgRatio > targetRatio) {
      baseDrawH = outH;
      baseDrawW = baseDrawH * imgRatio;
    } else {
      baseDrawW = outW;
      baseDrawH = baseDrawW / imgRatio;
    }

    const drawW = baseDrawW * zoom;
    const drawH = baseDrawH * zoom;
    const dx = (outW - drawW) / 2 + (offset.x / 100) * outW;
    const dy = (outH - drawH) / 2 + (offset.y / 100) * outH;

    ctx.fillStyle = "#16092B";
    ctx.fillRect(0, 0, outW, outH);
    ctx.drawImage(img, dx, dy, drawW, drawH);

    const outputType =
      stagedFile.type === "image/png" && stagedFile.size < 2.2 * 1024 * 1024
        ? "image/png"
        : "image/jpeg";

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Image export failed."))),
        outputType,
        0.9
      );
    });

    const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
    return { blob, dataUrl };
  };

  const handleUploadCropped = async () => {
    if (!stagedFile) return;
    setError(null);
    setUploading(true);
    setProgress(4);

    try {
      const { blob, dataUrl } = await renderCroppedBlob();
      const extension = blob.type === "image/png" ? "png" : "jpg";
      const uniqueClientName =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `photo-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const fileToSend = new File([blob], `${uniqueClientName}.${extension}`, {
        type: blob.type,
      });

      const formData = new FormData();
      formData.append("file", fileToSend);

      const result = await new Promise<UploadedPhotoInfo>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/upload", true);

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const pct = Math.min(95, Math.round((event.loaded / event.total) * 95));
            setProgress(pct);
          }
        };

        xhr.onload = () => {
          try {
            const payload = JSON.parse(xhr.responseText || "{}");
            if (xhr.status >= 200 && xhr.status < 300) {
              setProgress(100);
              resolve(payload as UploadedPhotoInfo);
            } else {
              reject(new Error(payload.error || "Photo upload failed."));
            }
          } catch {
            reject(new Error("Unexpected server response during upload."));
          }
        };

        xhr.onerror = () => {
          reject(new Error("Network error while uploading your photograph."));
        };

        xhr.send(formData);
      });

      onUploaded(result, dataUrl);
      setStagedUrl(null);
      setStagedFile(null);
      setImgDimensions(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We could not upload your photograph. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  const activeAspect =
    ASPECT_OPTIONS.find((a) => a.id === aspectId) ?? ASPECT_OPTIONS[0];
  const previewFrameRatio =
    activeAspect.ratio ??
    (imgDimensions ? imgDimensions.width / imgDimensions.height : 4 / 5);

  const cloudReady =
    serviceStatus === null ||
    (serviceStatus.cloudinaryConfigured && serviceStatus.encryptionConfigured);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-snow sm:text-3xl">
          Upload Your Photograph
        </h2>
        <p className="mt-2 text-sm text-lavender/78">
          Choose a real photo of you, a favorite memory, or a holiday gift. It
          will be reconstructed piece by piece during the big reveal.
        </p>
      </div>

      {!cloudReady && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-2xl border border-champagne-gold/35 bg-champagne-gold/10 p-4 text-sm text-champagne-gold sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-medium">Something went wrong</p>
              <p className="text-xs leading-relaxed text-cream/80">
                Photo uploads are temporarily unavailable right now. Please try
                again in a moment.
              </p>
            </div>
          </div>
          {onRecheckStatus && (
            <Button
              variant="gold"
              size="sm"
              disabled={checkingStatus}
              onClick={onRecheckStatus}
              className="w-full shrink-0 sm:w-auto"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${checkingStatus ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{checkingStatus ? "Checking..." : "Try Again"}</span>
            </Button>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-christmas-orange/45 bg-christmas-orange/15 px-4 py-3 text-sm text-cream"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-christmas-orange" />
          <span>{error}</span>
        </div>
      )}

      {/* Hidden native file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          handleFilePick(e.target.files);
          e.target.value = "";
        }}
      />

      {/* State 1: Already uploaded photo */}
      {uploadedPhoto && !stagedUrl && (
        <div className="rounded-3xl border border-champagne-gold/35 bg-abyss/50 p-5 sm:p-6">
          <div className="grid items-center gap-6 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-champagne-gold/40 bg-deep shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={localPreviewUrl || uploadedPhoto.previewUrl}
                  alt="Uploaded Secret Santa photograph"
                  className="max-h-72 w-full object-cover"
                />
              </div>
            </div>
            <div className="space-y-4 sm:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/12 px-3 py-1 text-xs font-medium text-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Photo ready</span>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-xs text-lavender/80">
                <div className="rounded-xl border border-lavender/15 bg-white/[0.03] p-3">
                  <dt className="text-lavender/55">Dimensions</dt>
                  <dd className="mt-1 font-medium text-snow">
                    {uploadedPhoto.width} × {uploadedPhoto.height}px
                  </dd>
                </div>
                <div className="rounded-xl border border-lavender/15 bg-white/[0.03] p-3">
                  <dt className="text-lavender/55">Format &amp; Size</dt>
                  <dd className="mt-1 font-medium text-snow uppercase">
                    {uploadedPhoto.format} · {formatFileSize(uploadedPhoto.bytes)}
                  </dd>
                </div>
              </dl>
              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => inputRef.current?.click()}
                  className="w-full sm:w-auto"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Replace Photo</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onRemove}
                  className="w-full sm:w-auto"
                >
                  <Trash2 className="h-3.5 w-3.5 text-christmas-orange" aria-hidden="true" />
                  <span>Remove</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* State 2: Staging / Crop controls before upload */}
      {stagedUrl && (
        <div className="rounded-3xl border border-lavender/25 bg-abyss/55 p-5 sm:p-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="flex flex-col items-center lg:col-span-6">
              <div
                onPointerDown={(e) => {
                  dragStartRef.current = {
                    x: e.clientX,
                    y: e.clientY,
                    ox: offset.x,
                    oy: offset.y,
                  };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (!dragStartRef.current) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const dxPct = ((e.clientX - dragStartRef.current.x) / rect.width) * 100;
                  const dyPct = ((e.clientY - dragStartRef.current.y) / rect.height) * 100;
                  const limit = Math.max(0, (zoom - 1) * 45) + 18;
                  setOffset({
                    x: Math.max(-limit, Math.min(limit, dragStartRef.current.ox + dxPct)),
                    y: Math.max(-limit, Math.min(limit, dragStartRef.current.oy + dyPct)),
                  });
                }}
                onPointerUp={() => {
                  dragStartRef.current = null;
                }}
                className="relative w-full max-w-[280px] max-h-[46vh] cursor-grab overflow-hidden rounded-2xl border border-champagne-gold/45 bg-deep active:cursor-grabbing touch-none select-none sm:max-w-[340px]"
                style={{ aspectRatio: `${previewFrameRatio}` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={stagedUrl}
                  alt="Crop preview"
                  draggable={false}
                  style={{
                    transform: `translate(${offset.x}%, ${offset.y}%) scale(${zoom})`,
                  }}
                  className="h-full w-full object-cover transition-transform duration-75"
                />
                {/* Subtle rule-of-thirds guides */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-25"
                >
                  {Array.from({ length: 9 }).map((_, idx) => (
                    <div key={idx} className="border border-snow/35" />
                  ))}
                </div>
              </div>
              <p className="mt-2.5 text-xs text-lavender/60">
                Drag inside the frame to adjust positioning
              </p>
            </div>

            <div className="flex flex-col justify-between space-y-5 lg:col-span-6">
              <div className="space-y-4">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-champagne-gold">
                    <Crop className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Aspect Ratio</span>
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {ASPECT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setAspectId(opt.id);
                          setOffset({ x: 0, y: 0 });
                        }}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          aspectId === opt.id
                            ? "border-champagne-gold/70 bg-champagne-gold/20 text-champagne-gold"
                            : "border-lavender/25 bg-white/[0.04] text-lavender/80 hover:border-lavender/50"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="photoZoom"
                    className="flex items-center justify-between text-xs font-medium text-lavender-soft"
                  >
                    <span className="inline-flex items-center gap-1.5 uppercase tracking-[0.18em] text-champagne-gold">
                      <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Zoom</span>
                    </span>
                    <span className="tabular-nums text-lavender/75">
                      {zoom.toFixed(2)}×
                    </span>
                  </label>
                  <input
                    id="photoZoom"
                    type="range"
                    min={1}
                    max={2.4}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="mt-2 h-8 w-full accent-[#F47B32] cursor-pointer"
                  />
                </div>
              </div>

              {uploading && (
                <div className="space-y-2" aria-live="polite">
                  <div className="flex items-center justify-between text-xs text-lavender-soft">
                    <span>Uploading your photo...</span>
                    <span className="tabular-nums font-medium text-champagne-gold">
                      {progress}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-christmas-orange to-champagne-gold transition-all duration-200"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
                  <Button
                    variant="primary"
                    size="md"
                    disabled={uploading || !cloudReady}
                    onClick={handleUploadCropped}
                    className="w-full sm:w-auto"
                  >
                    <UploadCloud className="h-4 w-4" aria-hidden="true" />
                    <span>{uploading ? "Uploading..." : "Crop & Upload Photo"}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="md"
                    disabled={uploading}
                    onClick={() => {
                      setStagedUrl(null);
                      setStagedFile(null);
                    }}
                    className="w-full sm:w-auto"
                  >
                    Cancel
                  </Button>
                </div>
                {!cloudReady && (
                  <p className="text-xs leading-relaxed text-christmas-orange">
                    Something went wrong — photo uploads are temporarily
                    unavailable. Please tap Try Again above in a moment.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* State 3: Empty dropzone */}
      {!uploadedPhoto && !stagedUrl && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDraggingFile(true);
          }}
          onDragLeave={() => setDraggingFile(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDraggingFile(false);
            handleFilePick(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-14 text-center transition-all ${
            draggingFile
              ? "border-champagne-gold bg-champagne-gold/10"
              : "border-lavender/30 bg-abyss/40 hover:border-lavender/55"
          }`}
        >
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-champagne-gold/35 bg-midnight/80 text-champagne-gold shadow-lg">
            <ImagePlus className="h-7 w-7" strokeWidth={1.6} />
          </span>
          <h3 className="mt-5 font-serif text-xl font-semibold text-snow">
            Drop your photograph here
          </h3>
          <p className="mt-2 max-w-sm text-sm text-lavender/72">
            Supports JPEG, PNG, or WebP photographs up to 5 MB.
          </p>
          <div className="mt-6">
            <Button
              variant="gold"
              size="md"
              onClick={() => inputRef.current?.click()}
            >
              Choose Photograph
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
