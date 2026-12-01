"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ToggleGroup } from "radix-ui";
import { useRef, useState } from "react";
import { GameSpotlight, type SpotlightGame } from "@/components/game-spotlight";
import { MarketplaceIcon } from "@/components/marketplace-icon";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

const allItems = "all";

export type CatalogGame = SpotlightGame & {
  itemTypes: readonly string[];
  listings: readonly { id: string; name: string; type: string | null; price: string; artwork: StaticImageData | string | null }[];
};

export function GameCatalog({ games, initialGame, live = false, error }: {
  games: readonly CatalogGame[];
  initialGame: string;
  live?: boolean;
  error?: string;
}) {
  const [gameSlug, setGameSlug] = useState(initialGame);
  const [query, setQuery] = useState("");
  const [itemType, setItemType] = useState(allItems);
  const searchInput = useRef<HTMLInputElement>(null);
  const game = games.find((entry) => entry.slug === gameSlug);
  if (!game) return null;

  const terms = query.toLowerCase().trim().split(/\s+/);
  const results = game.listings.filter((listing) => {
    const text = `${listing.name} ${listing.type ?? ""}`.toLowerCase();
    return (itemType === allItems || `type:${listing.type}` === itemType) && terms.every((term) => text.includes(term));
  });

  function clearSearch() {
    setQuery("");
    searchInput.current?.focus();
  }

  function selectGame(slug: string) {
    setGameSlug(slug);
    setQuery("");
    setItemType(allItems);
  }

  return (
    <>
      <GameSpotlight games={games} initialGame={initialGame} selectedGame={game} onSelectGame={selectGame} />
      <section id="marketplace" className="item-store" aria-labelledby="store-heading" tabIndex={-1}>
        <div className="store-banner">
          <div className="page-width store-banner-inner">
            <div className="store-banner-title">
              <h2 id="store-heading">Item Store</h2>
              <p>{game.name}</p>
            </div>
            <div className="catalog-search" role="search" aria-label="Search the Item Store">
              <MarketplaceIcon name="search" />
              <label className="sr-only" htmlFor="item-search">Search items in {game.name}</label>
              <input
                id="item-search"
                ref={searchInput}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search items"
                autoComplete="off"
              />
              {query && (
                <Button type="button" variant="quiet" size="icon" onClick={clearSearch} aria-label="Clear search">
                  <MarketplaceIcon name="close" data-icon="inline-start" />
                </Button>
              )}
            </div>
          </div>
        </div>
        <div className="page-width store-products">
          {game.itemTypes.length > 0 && <ToggleGroup.Root
            type="single"
            aria-label={`Item types for ${game.name}`}
            className="item-type-options"
            value={itemType}
            onValueChange={(value) => { if (value) setItemType(value); }}
          >
            <ToggleGroup.Item value={allItems} asChild>
              <Button type="button" variant="filter" size="text">All items</Button>
            </ToggleGroup.Item>
            {game.itemTypes.map((type) => (
              <ToggleGroup.Item key={type} value={`type:${type}`} asChild>
                <Button type="button" variant="filter" size="text">{type}</Button>
              </ToggleGroup.Item>
            ))}
          </ToggleGroup.Root>}
          <div className="store-results-heading">
            <h3>{live ? "Listings" : "Sample listings"}</h3>
            <p role="status" className="result-count">{results.length} {results.length === 1 ? "item" : "items"}</p>
          </div>
          {error ? <Alert variant="destructive"><AlertTitle>Listings unavailable</AlertTitle><AlertDescription>{error}</AlertDescription></Alert> : results.length ? (
            <ul className="item-grid">
              {results.map((listing) => (
                <li key={listing.id} className="store-item">
                  <Link href={`/buy/listings/${listing.id}`} className="block focus-visible:outline-2 focus-visible:outline-ring">
                    {listing.artwork ? (
                      <div className="store-item-art">
                        <Image
                          src={listing.artwork}
                          alt=""
                          fill
                          unoptimized={typeof listing.artwork === "string"}
                          sizes="(min-width: 1360px) 430px, (min-width: 640px) 32vw, 50vw"
                        />
                      </div>
                    ) : <div className="store-item-art grid place-items-center bg-muted text-muted-foreground" aria-hidden="true"><MarketplaceIcon name="image" className="size-9" /></div>}
                    <div className="store-item-details">
                      <div className="min-w-0 wrap-anywhere">
                        <h4>{listing.name}</h4>
                        {listing.type && <p>{listing.type}</p>}
                      </div>
                      <p className="item-price min-w-0 max-w-full wrap-anywhere">{listing.price} <span>ETH</span></p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty className="items-start border border-dashed border-border">
              <EmptyHeader className="items-start text-left"><EmptyMedia variant="icon"><MarketplaceIcon name={game.listings.length ? "search" : "inbox"} /></EmptyMedia>
                <EmptyTitle>{game.listings.length === 0 ? "No listings for this game yet" : live ? "No listings match your filters." :
                  query.trim() || itemType === allItems ? "No sample listings match your filters." : `No sample listings in ${itemType.slice("type:".length)}.`}</EmptyTitle>
                <EmptyDescription>{game.listings.length === 0 ? "Choose another game to browse more items." : "Try a different search or item category."}</EmptyDescription>
              </EmptyHeader>
              {game.listings.length > 0 && <EmptyContent className="items-start"><Button type="button" variant="outline" onClick={() => { setItemType(allItems); clearSearch(); }}>Clear filters</Button></EmptyContent>}
            </Empty>
          )}
        </div>
      </section>
    </>
  );
}
