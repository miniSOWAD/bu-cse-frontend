// Upload to Cloudinary from the browser using an UNSIGNED preset.
// Chooses endpoint based on file type (image -> image/upload, pdf -> raw/upload)
// Includes progress + nice error messages.
export function uploadUnsignedToCloudinary(file, onProgress) {
  return new Promise((resolve, reject) => {
    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloud || !preset) {
      return reject(new Error("Missing NEXT_PUBLIC_CLOUDINARY_* env vars"));
    }

    const isImage = file?.type?.startsWith?.("image/");
    // If file.type is missing (rare), fall back to extension check.
    const isPdf = !isImage && /\.pdf$/i.test(file?.name || "");

    const resource = isImage ? "image" : "raw"; // pdf -> raw
    const url = `https://api.cloudinary.com/v1_1/${cloud}/${resource}/upload`;

    const form = new FormData();
    form.append("file", file);
    form.append("upload_preset", preset);
    // No folder param, per your requirement.

    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);

    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          const kind = isImage ? "image" : "pdf";
          resolve({
            url: res.secure_url || res.url,
            secureUrl: res.secure_url,
            publicId: res.public_id,
            format: res.format,
            resourceType: res.resource_type, // "image" | "raw"
            bytes: res.bytes,
            width: res.width,
            height: res.height,
            originalFilename: res.original_filename,
            kind,
          });
        } else {
          reject(new Error(res?.error?.message || "Cloudinary upload failed"));
        }
      } catch (err) {
        reject(err);
      }
    };

    xhr.onerror = () => reject(new Error("Network error while uploading"));

    if (xhr.upload && typeof onProgress === "function") {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      };
    }

    xhr.send(form);
  });
}
