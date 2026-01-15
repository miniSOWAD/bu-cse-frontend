"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { uploadUnsignedToCloudinary } from "@/lib/cloudinaryClient";

export default function NoticeModal({ open, onClose, initial, onSave }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [published, setPublished] = useState(true);
  const [file, setFile] = useState(null);
  const [asset, setAsset] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title || "");
    setBody(initial?.body || "");
    setPublished(!!initial?.published);
    setFile(null);
    setAsset(initial?.attachment || null);
    setPreviewUrl(
      initial?.attachment?.kind === "image"
        ? (initial.attachment.secureUrl || initial.attachment.url)
        : ""
    );
    setErr("");
    setUploading(false);
    setProgress(0);
  }, [open, initial]);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (!open) return null;

  const isPdfFile = (f) => f?.type === "application/pdf" || /\.pdf$/i.test(f?.name || "");

  const doUpload = async () => {
    if (!file) return;
    setErr("");
    setUploading(true);
    setProgress(0);
    try {
      const uploaded = await uploadUnsignedToCloudinary(file, (p) => setProgress(p));
      setAsset(uploaded);
    } catch (e) {
      setErr(e.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };
  console.log(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET)


  const handleSave = () => {
    if (!asset) { setErr("Please upload an image/PDF first."); return; }
    onSave({
      title,
      body,
      published,
      attachment: asset,
      prevPublicId: initial?.attachment?.publicId || null,
    });
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/40 grid place-items-center p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-soft">
        <div className="p-4 border-b">
          <div className="text-lg font-semibold">{initial ? "Edit Notice" : "New Notice"}</div>
        </div>

        <div className="p-4 grid sm:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium">Title</label>
              <input
                className="mt-1 w-full rounded-md border px-3 py-2"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Body (optional)</label>
              <textarea
                className="mt-1 w-full rounded-md border px-3 py-2 min-h-[120px]"
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
              />
              Published
            </label>
            {err && <div className="text-sm text-red-600">{err}</div>}
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium">Attachment (image or PDF)</label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full rounded-md border px-3 py-2"
            />

            <button
              type="button"
              disabled={!file || uploading}
              onClick={doUpload}
              className="rounded-md bg-bu-600 text-white px-4 py-2 disabled:opacity-60"
            >
              {uploading ? `Uploading… ${progress}%` : "Upload to Cloudinary"}
            </button>

            {/* Preview */}
            {asset ? (
              asset.kind === "image" ? (
                <div className="rounded-lg border p-2">
                  <Image
                    src={asset.secureUrl || asset.url}
                    alt="Preview"
                    width={400}
                    height={250}
                    className="w-full h-auto object-contain"
                  />
                  <div className="mt-1 text-xs text-slate-600 break-all">{asset.publicId}</div>
                </div>
              ) : (
                <div className="rounded-lg border p-3 text-sm">
                  <div className="font-semibold">PDF attached</div>
                  <a
                    href={asset.secureUrl || asset.url}
                    target="_blank"
                    className="text-bu-600 underline"
                  >
                    Open PDF
                  </a>
                  <div className="mt-1 text-xs text-slate-600 break-all">{asset.publicId}</div>
                </div>
              )
            ) : previewUrl && file && !isPdfFile(file) ? (
              <div className="rounded-lg border p-2">
                <Image
                  src={previewUrl}
                  alt="Local preview"
                  width={400}
                  height={250}
                  className="w-full h-auto object-contain"
                />
              </div>
            ) : null}
          </div>
        </div>

        <div className="p-4 border-t flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded-md border">Cancel</button>
          <button onClick={handleSave} className="px-4 py-2 rounded-md bg-bu-600 text-white">Save</button>
        </div>
      </div>
    </div>
  );
}
