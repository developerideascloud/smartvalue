"use client";
import Image from "next/image";
import { useState } from "react";

export function ProductImages({ images, name }: { images: string[]; name: string }) {
  const [at, setAt] = useState(0);
  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-sm bg-white">
        {images[at]
          ? <Image src={images[at]} alt={name} width={1080} height={1080} sizes="(min-width: 1024px) 46vw, 92vw" quality={80} loading="eager" fetchPriority="high" className="h-full w-full object-contain" />
          : <p className="grid h-full place-items-center text-muted">Photograph not available</p>}
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-3">
          {images.map((src, i) => (
            <li key={src}><button type="button" onClick={() => setAt(i)} aria-label={`Show photo ${i + 1} of ${images.length}`} aria-current={i === at} className={`block h-20 w-20 overflow-hidden rounded-sm border-2 bg-white ${i === at ? "border-forest" : "border-transparent hover:border-line"}`}>
              <Image src={src} alt="" width={80} height={80} quality={70} className="h-full w-full object-contain" /></button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
