"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, Trash2 } from "lucide-react";
import { uploadImage } from "@/lib/upload-image";
import { cx } from "./ui";

const inputClass =
  "w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-[#0B1424] text-slate-800 dark:text-slate-100 " +
  "border border-slate-200 dark:border-white/10 placeholder-slate-300 dark:placeholder-slate-500 " +
  "focus:outline-none focus:ring-2 focus:ring-[#1A9EDB]/30 focus:border-[#1A9EDB]";

/** Drop an image, click to choose one, or (as a fallback) paste a link. */
export default function ImageDrop({ label, hint, value, onChange, onError }) {
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [failed, setFailed] = useState(false);
  const fileInput = useRef(null);

  const handleFiles = async (files) => {
    const file = [...(files || [])].find((f) => f.type.startsWith("image/")) || files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      setFailed(false);
      onChange(await uploadImage(file));
    } catch (error) {
      onError?.(error.message);
    } finally {
      setBusy(false);
    }
  };

  const hasImage = Boolean(value) && !failed;

  return (
    <div>
      <span className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-1.5">
        {label}
        {hint && <span className="normal-case tracking-normal italic font-normal">{hint}</span>}
      </span>

      <div
        onDragOver={(e) => {
          if (![...(e.dataTransfer?.types || [])].includes("Files")) return;
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={cx(
          "relative h-32 rounded-lg overflow-hidden border-2 transition-colors",
          over
            ? "border-[#1A9EDB] bg-[#E8F4FC] dark:bg-[#1A9EDB]/15"
            : hasImage
            ? "border-transparent bg-slate-100 dark:bg-white/5"
            : "border-dashed border-slate-300 dark:border-white/20 hover:border-[#1A9EDB]"
        )}
      >
        {hasImage ? (
          <>
            {/* Uploaded or external image: a plain <img> is intentional. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" onError={() => setFailed(true)} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 flex items-end justify-end gap-2 p-2 opacity-0 hover:opacity-100 focus-within:opacity-100 bg-gradient-to-t from-black/60 to-transparent transition-opacity">
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="px-2.5 py-1.5 rounded-md bg-white/90 text-slate-800 text-xs font-semibold hover:bg-white"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => onChange("")}
                aria-label="Remove image"
                className="p-1.5 rounded-md bg-white/90 text-red-600 hover:bg-white"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-slate-400 hover:text-[#1A9EDB] transition-colors"
          >
            <ImagePlus className="h-6 w-6" />
            <span className="text-xs font-medium">
              {failed ? "Image could not be loaded. Upload another" : "Drop an image here or click to upload"}
            </span>
          </button>
        )}

        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-[#0B1424]/80">
            <Loader2 className="h-6 w-6 animate-spin text-[#1A9EDB]" />
          </div>
        )}
      </div>

      <input
        ref={fileInput}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <button
        type="button"
        onClick={() => setShowLink((v) => !v)}
        className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#1A9EDB]"
      >
        <Link2 className="h-3 w-3" /> {showLink ? "Hide link" : "Use an image link instead"}
      </button>
      {showLink && (
        <input
          type="url"
          value={value}
          onChange={(e) => {
            setFailed(false);
            onChange(e.target.value);
          }}
          placeholder="https://…"
          className={cx(inputClass, "mt-2")}
        />
      )}
    </div>
  );
}
