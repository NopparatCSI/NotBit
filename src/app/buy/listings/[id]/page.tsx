import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatEther } from "viem";
import { demoCatalog } from "@/components/demo-catalog";
import { StartConversation } from "@/components/start-conversation";
import { Button } from "@/components/ui/button";
import { MarketplaceIcon } from "@/components/marketplace-icon";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { listingIdSchema } from "@/lib/listings/model";
import { findActiveListing, ListingError } from "@/lib/listings/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const configured = Boolean(getSupabaseConfig());
  const demoGame = configured ? undefined : demoCatalog.find((game) => game.listings[0]?.id === id);
  const sample = demoGame?.listings[0];
  let listing = null;
  if (configured && listingIdSchema.safeParse(id).success) {
    try {
      listing = await findActiveListing(id);
    } catch (error) {
      if (!(error instanceof ListingError)) throw error;
      return <div className="page-width flex flex-col gap-4 py-12"><Alert variant="destructive"><AlertTitle>Listing unavailable</AlertTitle><AlertDescription>{error.message}</AlertDescription></Alert><Button asChild variant="outline" className="self-start"><Link href="/#marketplace">Back to the marketplace</Link></Button></div>;
    }
  }

  if (!listing && !sample) notFound();

  const title = listing?.title ?? sample?.name;
  const game = listing ? demoCatalog.find(({ slug }) => slug === listing.gameSlug)?.name ?? listing.gameSlug : demoGame?.name;
  const itemType = listing?.itemType ?? sample?.type;
  const image = listing?.imageUrl ?? sample?.artwork;
  const price = listing ? formatEther(BigInt(listing.priceWei)) : sample?.price;
  const gameSlug = listing?.gameSlug ?? demoGame?.slug;
  const backHref = gameSlug ? `/?game=${encodeURIComponent(gameSlug)}#marketplace` : "/#marketplace";

  return (
    <article className="page-width flex flex-col gap-5 py-8 sm:py-12">
      <Button asChild variant="outline" className="self-start"><Link href={backHref}><MarketplaceIcon name="back" data-icon="inline-start" />Back to the marketplace</Link></Button>
      <header className="flex min-w-0 flex-col gap-2 wrap-anywhere">
        <div className="flex flex-wrap gap-2"><Badge variant="secondary" className="max-w-full whitespace-normal wrap-anywhere">{game}</Badge>{itemType && <Badge variant="outline" className="max-w-full whitespace-normal wrap-anywhere">{itemType}</Badge>}{sample && <Badge variant="outline">Sample listing</Badge>}</div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      </header>
      <div className="grid min-w-0 items-start gap-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card className="min-w-0 wrap-anywhere md:col-start-2 md:row-start-1">
          <CardHeader><CardTitle><h2>Listing price</h2></CardTitle><CardDescription>Sepolia testnet</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="item-price text-2xl font-semibold tabular-nums">{price} <span>Sepolia ETH</span></p>
            {listing && <dl className="grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
              <div><dt className="text-muted-foreground">Quantity</dt><dd className="font-semibold">{listing.quantity}</dd></div>
              <div><dt className="text-muted-foreground">Server or region</dt><dd className="font-semibold">{listing.region}</dd></div>
              <div className="col-span-2"><dt className="text-muted-foreground">Delivery method</dt><dd className="font-semibold">{listing.deliveryMethod}</dd></div>
            </dl>}
          </CardContent>
          {listing && <CardFooter><StartConversation listingId={listing.id} /></CardFooter>}
        </Card>
        {(image || listing) && <div className="flex min-w-0 flex-col gap-5 md:col-start-1 md:row-start-1">
          {image && <div className="store-item-art overflow-hidden rounded-xl border border-border"><Image src={image} alt="" fill loading="eager" unoptimized={typeof image === "string"} sizes="(min-width: 768px) 55vw, 100vw" /></div>}
          {listing && <Card><CardHeader><CardTitle><h2>Item description</h2></CardTitle></CardHeader><CardContent><p className="whitespace-pre-wrap wrap-anywhere">{listing.description}</p></CardContent></Card>}
        </div>}
      </div>
    </article>
  );
}
