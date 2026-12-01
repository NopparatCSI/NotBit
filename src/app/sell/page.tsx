import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatEther } from "viem";
import { ListingForm } from "@/components/listing-form";
import { MarketplaceIcon } from "@/components/marketplace-icon";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { requireTradeUser, ViewerError } from "@/lib/auth/viewer";
import { listingIdSchema, listingStatusLabel, type Listing } from "@/lib/listings/model";
import { ListingError, loadSellerListings } from "@/lib/listings/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Sell | NOTBIT" };

const filters = { all: "All", active: "Active", paused: "Paused", sold: "Sold" } as const;
type ListingFilter = keyof typeof filters;
type SellParams = { view?: string | string[]; edit?: string | string[]; status?: string | string[]; published?: string | string[] };

function listingFilter(value: SellParams["status"]): ListingFilter {
  return value === "active" || value === "paused" || value === "sold" ? value : "all";
}

function listingStatus(listing: Listing) {
  return <Badge variant={listing.status === "ACTIVE" ? "success" : listing.status === "PAUSED" ? "warning" : "outline"}>{listingStatusLabel[listing.status]}</Badge>;
}

function SellerLinks() {
  return <nav aria-label="Seller account" className="flex flex-wrap gap-2">
    <Button asChild variant="outline"><Link href="/sell/orders">Sales orders</Link></Button>
    <Button asChild variant="outline"><Link href="/trade">Messages</Link></Button>
  </nav>;
}

function ListingRow({ listing, game }: { listing: Listing; game: string }) {
  return <li className="border-b border-border px-4 py-4 last:border-b-0 sm:px-5">
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="flex min-w-0 flex-1 basis-48 items-center gap-3">
        <div className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
          {listing.imageUrl ? <Image src={listing.imageUrl} alt="" fill unoptimized sizes="48px" className="object-cover" /> : <MarketplaceIcon name="file" />}
        </div>
        <div className="flex min-w-0 flex-col gap-1 wrap-anywhere">
          <h3 className="font-semibold">{listing.title}</h3>
          <p className="text-sm text-muted-foreground">{game} · Qty {listing.quantity}</p>
        </div>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-3 sm:justify-end">
        <span className="wrap-anywhere text-sm font-semibold tabular-nums">{formatEther(BigInt(listing.priceWei))} ETH</span>
        {listingStatus(listing)}
      </div>
      <Button asChild variant="outline"><Link href={`/sell?edit=${listing.id}`} aria-label={`${listing.status === "SOLD" ? "View details" : "Edit listing"}: ${listing.title}`}>
        {listing.status === "SOLD" ? "View details" : "Edit listing"}
      </Link></Button>
    </div>
  </li>;
}

async function SellerListings({ params }: { params: SellParams }) {
  try {
    const seller = await requireTradeUser();
    const { listings, games } = await loadSellerListings(seller.id);
    const gameName = (slug: string) => games.find(game => game.slug === slug)?.name ?? slug;
    const edit = params.edit === undefined ? undefined : listingIdSchema.safeParse(params.edit);
    const listing = edit?.success ? listings.find(item => item.id === edit.data) : undefined;
    if (edit && !listing) notFound();

    if (listing || params.view === "new") return <>
      <Button asChild variant="outline" className="self-start"><Link href="/sell"><MarketplaceIcon name="back" data-icon="inline-start" />Back to my listings</Link></Button>
      <section className="flex min-w-0 flex-col gap-5" aria-labelledby="listing-editor">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3"><h2 id="listing-editor" className="text-2xl font-semibold">{listing?.status === "SOLD" ? "Listing details" : listing ? "Edit listing" : "Create a listing"}</h2>{listing && listingStatus(listing)}</div>
          {listing?.status === "ACTIVE" && <Button asChild variant="outline"><Link href={`/buy/listings/${listing.id}`}>View in marketplace</Link></Button>}
        </div>
        {listing?.status === "SOLD" ? <Card><CardContent className="flex flex-col gap-4 wrap-anywhere">
          <h3 className="text-lg font-semibold">{listing.title}</h3>
          <p className="text-sm text-muted-foreground">{gameName(listing.gameSlug)}{listing.itemType && ` · ${listing.itemType}`} · Qty {listing.quantity} · {listing.region}</p>
          <p className="font-semibold tabular-nums">{formatEther(BigInt(listing.priceWei))} Sepolia ETH</p>
          <p>{listing.deliveryMethod}</p><p className="whitespace-pre-wrap">{listing.description}</p>
          {listing.imageUrl && <Image src={listing.imageUrl} alt="Listing image" width={480} height={360} unoptimized className="max-h-72 max-w-full rounded-lg object-contain" />}
        </CardContent></Card> : games.length || listing ? <ListingForm key={listing?.id ?? "new"} games={games} listing={listing} /> : <Alert><AlertTitle>No games available</AlertTitle><AlertDescription>Try creating a listing when a game is available.</AlertDescription></Alert>}
      </section>
    </>;

    const filter = listingFilter(params.status);
    const visible = listings.filter(item => filter === "all" || item.status.toLowerCase() === filter);
    const published = listings.find(item => item.id === params.published);
    return <>
      {published && <Alert role="status"><MarketplaceIcon name="check" /><AlertTitle>Listing published</AlertTitle><AlertDescription><span className="wrap-anywhere">{published.title}</span>{published.status === "ACTIVE" && <Link href={`/buy/listings/${published.id}`} className="font-semibold underline underline-offset-4">View in marketplace</Link>}</AlertDescription></Alert>}
      <section aria-labelledby="my-listings" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h2 id="my-listings" className="text-2xl font-semibold">My listings</h2><p className="text-sm text-muted-foreground">{listings.length} {listings.length === 1 ? "listing" : "listings"}</p></div>
          <Button asChild><Link href="/sell?view=new">Create listing</Link></Button>
        </div>
        <SellerLinks />
        <Card className="gap-0 py-0">
          <CardContent className="p-0">
            <nav aria-label="Listing status" className="flex flex-wrap gap-3 border-b border-border px-4 py-1 sm:px-5">
              {(Object.keys(filters) as ListingFilter[]).map(status => <Button asChild key={status} variant="filter" size="text" data-state={status === filter ? "on" : "off"}>
                <Link aria-current={status === filter ? "page" : undefined} href={status === "all" ? "/sell" : `/sell?status=${status}`} scroll={false}>{filters[status]}</Link>
              </Button>)}
            </nav>
            {visible.length ? <ul>{visible.map(item => <ListingRow key={item.id} listing={item} game={gameName(item.gameSlug)} />)}</ul> : <Empty>
              <EmptyHeader><EmptyMedia variant="icon"><MarketplaceIcon name="inbox" /></EmptyMedia><EmptyTitle>{filter === "all" ? "No listings yet" : `No ${filter} listings`}</EmptyTitle><EmptyDescription>{filter === "all" ? "Create a listing to put your first item in the marketplace." : "Choose another status to see your other listings."}</EmptyDescription></EmptyHeader>
              {filter !== "all" && <EmptyContent><Button asChild variant="outline"><Link href="/sell">Show all listings</Link></Button></EmptyContent>}
            </Empty>}
          </CardContent>
        </Card>
      </section>
    </>;
  } catch (error) {
    if (error instanceof ViewerError && error.status === 401) {
      const returnTo = params.view === "new" ? "/sell?view=new" : "/sell";
      return <Empty><EmptyHeader><EmptyTitle>Sign in to sell</EmptyTitle><EmptyDescription>Connect your MetaMask wallet to create and manage listings.</EmptyDescription></EmptyHeader><EmptyContent><Button asChild><Link href={`/account?returnTo=${encodeURIComponent(returnTo)}`}>Sign in with MetaMask</Link></Button></EmptyContent></Empty>;
    }
    if (!(error instanceof ViewerError || error instanceof ListingError)) throw error;
    const message = error instanceof ListingError ? error.message : error.status === 403 ? "Sign in with a trading account to manage listings." : "Account services are unavailable. Check your Supabase configuration.";
    return <Alert variant="destructive"><AlertTitle>Could not open Sell</AlertTitle><AlertDescription>{message}</AlertDescription></Alert>;
  }
}

export default async function SellPage({ searchParams }: { searchParams: Promise<SellParams> }) {
  const params = await searchParams;
  const isListingEditor = params.view === "new" || params.edit !== undefined;

  return <div className={cn("page-width flex flex-col gap-6 py-8 sm:py-12", isListingEditor && "max-w-4xl")}>
    <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Sell</h1>
    <SellerListings params={params} />
  </div>;
}
