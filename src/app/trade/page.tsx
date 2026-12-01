import Link from "next/link";
import { demoGames } from "@marketplace/shared";
import { MarketplaceIcon } from "@/components/marketplace-icon";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { requireTradeUser, ViewerError } from "@/lib/auth/viewer";
import { ChatError, listConversations } from "@/lib/trade/server";

async function Inbox() {
  try {
    const viewer = await requireTradeUser();
    const rooms = await listConversations(viewer.id);
    if (rooms.length === 0) return <Empty className="border border-border bg-card">
      <EmptyHeader><EmptyMedia variant="icon"><MarketplaceIcon name="inbox" /></EmptyMedia><EmptyTitle>No conversations yet</EmptyTitle><EmptyDescription>Open a listing and select Chat with seller to start a conversation.</EmptyDescription></EmptyHeader>
      <EmptyContent><Button asChild variant="outline"><Link href="/#marketplace">Browse items</Link></Button></EmptyContent>
    </Empty>;

    return (
      <Card className="py-0"><CardContent className="p-1"><ul className="divide-y divide-border text-sm">
        {rooms.map(({ id, buyerId, listing }) => (
          <li key={id}>
            <Link href={`/trade/${id}`} className="flex min-h-16 items-center gap-3 rounded-lg p-3 hover:bg-muted sm:p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><MarketplaceIcon name="file" /></span>
              <span className="flex min-w-0 flex-1 flex-col gap-1 wrap-anywhere"><span className="font-semibold">{listing.title}</span><span className="text-muted-foreground">{demoGames.find(game => game.slug === listing.game_slug)?.name ?? listing.game_slug}</span></span>
              <Badge variant="secondary">{buyerId === viewer.id ? "Buying" : "Selling"}</Badge>
              <MarketplaceIcon name="chevron" className="hidden shrink-0 sm:block" />
            </Link>
          </li>
        ))}
      </ul></CardContent></Card>
    );
  } catch (error) {
    if (error instanceof ViewerError && error.status === 401) {
      return <Button asChild className="self-start"><Link href="/account?returnTo=%2Ftrade">Sign in with MetaMask</Link></Button>;
    }
    if (!(error instanceof ViewerError || error instanceof ChatError)) throw error;
    return <Alert variant="destructive"><AlertTitle>Messages unavailable</AlertTitle><AlertDescription>{error.message}</AlertDescription></Alert>;
  }
}

export default function MessagesPage() {
  return (
    <div className="page-width flex max-w-4xl flex-col gap-5 py-8 sm:py-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Messages</h1>
      <Inbox />
    </div>
  );
}
