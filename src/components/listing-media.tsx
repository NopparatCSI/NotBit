import Image, { type StaticImageData } from "next/image";
import { MarketplaceIcon } from "@/components/marketplace-icon";
import { cn } from "@/lib/utils";

export function ListingMedia({ artwork, detail = false, alt = "" }: {
  artwork?: StaticImageData | string | null;
  detail?: boolean;
  alt?: string;
}) {
  return (
    <div className={cn("listing-media", detail && "listing-media-detail", !artwork && "listing-media-empty")}>
      {artwork ? <Image
        src={artwork}
        alt={alt}
        fill
        unoptimized={typeof artwork === "string"}
        loading={detail ? "eager" : undefined}
        sizes={detail ? "(min-width: 1280px) 680px, (min-width: 768px) 55vw, 100vw" : "(min-width: 1360px) 430px, (min-width: 900px) 32vw, (min-width: 480px) 50vw, 100vw"}
      /> : <div className="listing-media-message">
        <span><MarketplaceIcon name="image" /></span>
        No listing photo
      </div>}
    </div>
  );
}
