import { formatEther } from "viem";
import { demoCatalog } from "@/components/demo-catalog";
import { GameCatalog } from "@/components/game-catalog";
import type { Listing } from "@/lib/listings/model";
import { ListingError, listActiveListings } from "@/lib/listings/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

export default async function Home({ searchParams }: { searchParams: Promise<{ game?: string | string[] }> }) {
  const { game } = await searchParams;
  const initialGame = demoCatalog.find(entry => entry.slug === game)?.slug ?? "warframe";
  if (!getSupabaseConfig()) return <GameCatalog key={initialGame} games={demoCatalog} initialGame={initialGame} />;

  let listings: Listing[] = [];
  let error: string | undefined;
  try {
    listings = await listActiveListings();
  } catch (failure) {
    if (!(failure instanceof ListingError)) throw failure;
    error = failure.message;
  }

  const games = demoCatalog.map((game) => {
    const cards = listings.filter((listing) => listing.gameSlug === game.slug).map((listing) => ({
      id: listing.id,
      name: listing.title,
      type: listing.itemType,
      price: formatEther(BigInt(listing.priceWei)),
      artwork: listing.imageUrl,
      region: listing.region,
      quantity: listing.quantity,
    }));
    const itemTypes = [...new Set(cards.flatMap(({ type }) => type ? [type] : []))];
    return { ...game, itemTypes, listings: cards };
  });

  return <GameCatalog key={initialGame} games={games} initialGame={initialGame} live error={error} />;
}
