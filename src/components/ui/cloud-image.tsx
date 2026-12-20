"use client";
import Image, { type ImageLoaderProps, type ImageProps } from "next/image";
function cloudLoader({ src, width }: ImageLoaderProps) {
  const u = new URL(src);
  if (
    u.origin !== "https://res.cloudinary.com" ||
    !/^\/[^/]+\/image\/upload\//.test(u.pathname)
  )
    throw Error("Unexpected image host");
  u.pathname = u.pathname.replace(
    "/image/upload/",
    "/image/upload/f_auto,q_auto,c_limit,w_" + width + "/",
  );
  return u.href;
}
export function CloudImage(props: Omit<ImageProps, "loader">) {
  return (
    <Image {...props} loading="lazy" loader={cloudLoader} alt={props.alt} />
  );
}
