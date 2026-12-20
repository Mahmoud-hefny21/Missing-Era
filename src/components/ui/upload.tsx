"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
export function Upload({ src }: { src?: string }) {
  const [preview, setPreview] = useState("");
  const image = preview || src;
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  return (
    <label className="sm:col-span-2 text-sm space-y-2">
      <span>Public image · JPEG, PNG or WebP · up to 4 MB</span>
      {image && (
        <Image
          src={image}
          alt="Image preview"
          width={160}
          height={100}
          className="rounded-lg"
        />
      )}
      <input
        type="file"
        name="image"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          const file = e.target.files?.[0];
          setPreview(
            file && file.size <= 4000000 ? URL.createObjectURL(file) : "",
          );
        }}
      />
    </label>
  );
}
