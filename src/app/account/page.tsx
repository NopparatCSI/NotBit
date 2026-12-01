import Link from "next/link";
import { WalletAccount } from "@/components/wallet-account";
import { PendingPayout } from "@/components/pending-payout";
import { Button } from "@/components/ui/button";
import { MarketplaceIcon } from "@/components/marketplace-icon";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireViewer, ViewerError } from "@/lib/auth/viewer";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { listingIdSchema } from "@/lib/listings/model";
import type { Viewer } from "@marketplace/shared";

export default async function Account({ searchParams }: { searchParams: Promise<{ returnTo?: string | string[] }> }) {
  const { returnTo } = await searchParams;
  const listingPath = "/buy/listings/";
  const destination = typeof returnTo === "string" && (
    ["/trade", "/buy", "/sell", "/sell?view=new", "/sell/orders"].includes(returnTo) ||
    (returnTo.startsWith(listingPath) && listingIdSchema.safeParse(returnTo.slice(listingPath.length)).success)
  ) ? returnTo : undefined;
  let viewer: Viewer | null = null;
  let message = "";
  if (getSupabaseConfig()) {
    try {
      viewer = await requireViewer();
    } catch (error) {
      if (!(error instanceof ViewerError)) throw error;
      if (error.status !== 401) message = error.message;
    }
  }
  return (
    <div className="page-width flex flex-col gap-6 py-8 sm:py-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Wallet account</h1>
      {message && <Alert variant="destructive"><AlertTitle>Wallet unavailable</AlertTitle><AlertDescription>{message}</AlertDescription></Alert>}
      <div className="grid max-w-5xl min-w-0 items-start gap-5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 max-w-xl flex-col gap-5">
          <WalletAccount viewer={viewer} returnTo={destination} />
          {viewer && <Card>
            <CardHeader><CardTitle><h2>{viewer.role === "USER" ? "Trading activity" : "Staff access"}</h2></CardTitle><CardDescription>{viewer.role === "USER" ? "Pick up an order or conversation." : "Review orders and activity from your staff account."}</CardDescription></CardHeader>
            <CardContent>
              {viewer.role === "USER" ? <nav aria-label="Trading account" className="flex flex-wrap gap-2">
                {destination?.startsWith(listingPath) && <Button asChild variant="outline"><Link href={destination}>Back to listing</Link></Button>}
                <Button asChild variant="outline"><Link href="/buy">Purchases</Link></Button>
                <Button asChild variant="outline"><Link href="/sell/orders">Sales orders</Link></Button>
                <Button asChild variant="outline"><Link href="/trade">Messages</Link></Button>
              </nav> : <Button asChild><Link href="/admin"><MarketplaceIcon name="shield" data-icon="inline-start" />Staff console</Link></Button>}
            </CardContent>
          </Card>}
        </div>
        {viewer && <PendingPayout key={viewer.wallet} wallet={viewer.wallet} />}
      </div>
    </div>
  );
}
