"use client";

import { createBrowserClient } from "@supabase/ssr";
import Image from "next/image";
import { demoGames, splitPayment, type ApiResult } from "@marketplace/shared";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { formatEther } from "viem";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Attachment } from "@/components/ui/attachment";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ChatThread } from "@/components/chat-thread";
import { TradeOffers } from "@/components/trade-offers";
import { OrderEvidence } from "@/components/order-evidence";
import { uploadStagedImage } from "@/lib/uploads/client";
import type { Offer } from "@/lib/offers/model";
import { listingStatusLabel } from "@/lib/listings/model";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { maxChatImageBytes, messageBodySchema, type ChatMessage, type Conversation, type MessagePage } from "@/lib/trade/model";

const messageTime = new Intl.DateTimeFormat("en-GB", {
  month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC", timeZoneName: "short",
});

function mergeMessages(current: ChatMessage[], incoming: ChatMessage[]) {
  const byId = new Map(current.map((message) => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
}

async function readResult<T>(response: Response): Promise<T> {
  const result: ApiResult<T> = await response.json();
  if ("error" in result) throw new Error(result.error.message);
  if (!response.ok) throw new Error("The request could not be completed.");
  return result.data;
}

function TradeChat({ room, viewerId, initialHistory }: {
  room: Conversation; viewerId: string; initialHistory: MessagePage;
}) {
  const endpoint = `/api/v1/conversations/${room.id}/messages`;
  const [history, setHistory] = useState(initialHistory);
  const [draft, setDraft] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [loadingEarlier, setLoadingEarlier] = useState(false);
  const [liveUnavailable, setLiveUnavailable] = useState(false);
  const [error, setError] = useState("");
  const [sentId, setSentId] = useState<string>();
  const retry = useRef<{ id: string; body: string; image: File | null } | null>(null);
  const imageInput = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    const recent = await readResult<MessagePage>(await fetch(endpoint, { cache: "no-store", signal }));
    setHistory((current) => {
      if (current.messages.length === 0) return recent;
      if (recent.messages.length === 0) return current;
      const latestLocal = current.messages.at(-1)!;
      const earliestRemote = recent.messages[0];
      // Restart pagination when a long disconnect left a gap between the two pages.
      if (recent.nextBefore && earliestRemote.createdAt > latestLocal.createdAt) return recent;
      return { ...current, messages: mergeMessages(current.messages, recent.messages) };
    });
  }, [endpoint]);

  useEffect(() => {
    const config = getSupabaseConfig();
    if (!config) return;
    const controller = new AbortController();
    const supabase = createBrowserClient(config.url, config.key);
    function sync() {
      void refresh(controller.signal).catch(() => {
        if (!controller.signal.aborted) setLiveUnavailable(true);
      });
    }
    const channel = supabase.channel(`trade:${room.id}`, { config: { postgres_changes_options: { wait: true } } })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${room.id}` }, sync);
    void supabase.realtime.setAuth().then(() => {
      if (controller.signal.aborted) return;
      channel.subscribe((status) => {
        if (controller.signal.aborted) return;
        setLiveUnavailable(status !== "SUBSCRIBED");
        if (status === "SUBSCRIBED") sync();
      });
    }).catch(() => {
      if (!controller.signal.aborted) setLiveUnavailable(true);
    });
    window.addEventListener("focus", sync);
    return () => {
      controller.abort();
      window.removeEventListener("focus", sync);
      void supabase.removeChannel(channel);
    };
  }, [refresh, room.id]);

  async function loadEarlier() {
    if (!history.nextBefore || loadingEarlier) return;
    setLoadingEarlier(true);
    setError("");
    try {
      const page = await readResult<MessagePage>(await fetch(`${endpoint}?before=${history.nextBefore}`, { cache: "no-store" }));
      setHistory((current) => ({ messages: mergeMessages(current.messages, page.messages), nextBefore: page.nextBefore }));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not load earlier messages.");
    } finally {
      setLoadingEarlier(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const body = draft.trim();
    if (!image && !messageBodySchema.safeParse(body).success) return;

    setSending(true);
    setError("");
    try {
      if (retry.current?.body !== body || retry.current.image !== image) {
        retry.current = { id: crypto.randomUUID(), body, image };
      }
      const { id } = retry.current;
      const payload: RequestInit = { method: "POST" };
      if (image) {
        const imageTicketId = await uploadStagedImage(image, "chat", room.id);
        payload.headers = { "Content-Type": "application/json" };
        payload.body = JSON.stringify({ id, body, imageTicketId });
      } else {
        payload.headers = { "Content-Type": "application/json" };
        payload.body = JSON.stringify({ id, body });
      }
      const message = await readResult<ChatMessage>(await fetch(endpoint, payload));
      setHistory((current) => ({ ...current, messages: mergeMessages(current.messages, [message]) }));
      setSentId(message.id);
      retry.current = null;
      setDraft("");
      setImage(null);
      if (imageInput.current) imageInput.current.value = "";
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not send the message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <Card aria-label="Conversation" className="min-w-0 gap-4">
      <CardHeader><CardTitle><h2>Conversation</h2></CardTitle></CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-4">
      {history.nextBefore && <Button type="button" variant="outline" className="self-start" onClick={loadEarlier} disabled={loadingEarlier}>
        {loadingEarlier ? "Loading…" : "Load earlier messages"}
      </Button>}
      {liveUnavailable && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <p role="status">Live updates are temporarily unavailable.</p>
          <Button type="button" variant="outline" onClick={() => void refresh().catch(() => setError("Could not refresh messages."))}>Refresh messages</Button>
        </div>
      )}
      {history.messages.length === 0 ? <Empty className="border border-border bg-background"><EmptyHeader><EmptyTitle>No messages yet</EmptyTitle><EmptyDescription>Send a message to discuss the trade.</EmptyDescription></EmptyHeader></Empty> :
        <ChatThread label="Trade messages" sentId={sentId} messages={history.messages.map(message => {
            const system = message.kind === "SYSTEM";
            const own = message.senderId === viewerId;
            const label = system ? "System" : own ? "You" : message.senderId === room.sellerId ? "Seller" : "Buyer";
            return { id: message.id, label, dateTime: message.createdAt, timeLabel: messageTime.format(new Date(message.createdAt)), body: message.body, outgoing: own, system,
              attachment: message.hasImage ? <Attachment className="max-w-full overflow-hidden"><Image unoptimized src={`${endpoint}/${message.id}/image`} alt={`Chat image from ${label.toLowerCase()}`}
                width={320} height={240} className="h-auto max-h-64 max-w-full object-contain" /></Attachment> : undefined };
          })} />}
      <form onSubmit={submit} className="flex flex-col gap-3">
        <FieldGroup className="gap-3">
          <Field><FieldLabel htmlFor="trade-message">Message</FieldLabel>
            <Textarea id="trade-message" name="message" rows={3} maxLength={4000} value={draft} disabled={sending} required={!image} onChange={event => setDraft(event.target.value)} />
          </Field>
          <Field><FieldLabel htmlFor="trade-image">Attach image</FieldLabel>
            <Input id="trade-image" aria-describedby="trade-image-hint" ref={imageInput} type="file" accept="image/jpeg,image/png,image/webp" disabled={sending}
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                if (file && file.size > maxChatImageBytes) {
                  event.target.value = "";
                  setImage(null);
                  setError("Choose an image up to 3 MB.");
                  return;
                }
                setImage(file);
                setError("");
              }} />
            <FieldDescription id="trade-image-hint">JPEG, PNG, or WebP up to 3 MB</FieldDescription>
          </Field>
        </FieldGroup>
        <div className="flex flex-wrap justify-end gap-2">
          {image && <Button type="button" variant="outline" disabled={sending} onClick={() => {
            setImage(null);
            if (imageInput.current) imageInput.current.value = "";
          }}>Remove image</Button>}
          <Button type="submit" disabled={sending || (!draft.trim() && !image)}>{sending ? "Sending…" : "Send message"}</Button>
        </div>
      </form>
      {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
      </CardContent>
    </Card>
  );
}

export function TradeRoom({ room, viewerId, initialHistory, initialOfferId }: { room: Conversation; viewerId: string; initialHistory: MessagePage; initialOfferId?: string }) {
  const [tab, setTab] = useState(initialOfferId ? "summary" : "chat");
  const [fundedOffers, setFundedOffers] = useState<Offer[]>([]);
  const rememberFunded = useCallback((offer: Offer) => {
    setFundedOffers((current) => current.some(({ id }) => id === offer.id) ? current : [...current, offer]);
  }, []);
  const showEvidence = useCallback(() => setTab("evidence"), []);
  const { listing } = room;
  const game = demoGames.find(({ slug }) => slug === listing.game_slug)?.name ?? listing.game_slug;
  const fee = splitPayment(listing.price_wei).feeWei;

  return (
    <Tabs value={tab} onValueChange={setTab} className="min-w-0 gap-5">
      <TabsList aria-label="Trading room" className="grid w-full max-w-lg grid-cols-3">
        <TabsTrigger value="chat" className="min-h-11">Chat</TabsTrigger>
        <TabsTrigger value="summary" className="min-h-11">Deal summary</TabsTrigger>
        <TabsTrigger value="evidence" className="min-h-11">Evidence</TabsTrigger>
      </TabsList>
      <TabsContent value="summary" forceMount className="flex min-w-0 flex-col gap-4 data-[state=inactive]:hidden">
        <Card className="wrap-anywhere">
          <CardHeader><CardTitle><h2>Deal summary</h2></CardTitle></CardHeader>
          <CardContent><dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            <div><dt className="text-muted-foreground">Game</dt><dd>{game}</dd></div>
            <div><dt className="text-muted-foreground">Your role</dt><dd>{viewerId === room.buyerId ? "Buyer" : "Seller"}</dd></div>
            <div><dt className="text-muted-foreground">Listing status</dt><dd><Badge variant="secondary">{listingStatusLabel[listing.status]}</Badge></dd></div>
            <div><dt className="text-muted-foreground">Listing price</dt><dd>{formatEther(BigInt(listing.price_wei))} Sepolia ETH</dd></div>
            <div><dt className="text-muted-foreground">Estimated platform fee (5%)</dt><dd>{formatEther(BigInt(fee))} Sepolia ETH</dd></div>
            <div><dt className="text-muted-foreground">Quantity</dt><dd>{listing.quantity}</dd></div>
            <div><dt className="text-muted-foreground">Server or region</dt><dd>{listing.region}</dd></div>
            <div><dt className="text-muted-foreground">Delivery method</dt><dd>{listing.delivery_method}</dd></div>
          </dl></CardContent>
        </Card>
        <TradeOffers room={room} viewerId={viewerId} onFunded={rememberFunded} onEvidence={showEvidence} initialOfferId={initialOfferId} />
      </TabsContent>
      <TabsContent value="chat" forceMount className="min-w-0 data-[state=inactive]:hidden">
        <TradeChat room={room} viewerId={viewerId} initialHistory={initialHistory} />
      </TabsContent>
      <TabsContent value="evidence" className="flex min-w-0 flex-col gap-4">
        {fundedOffers.length === 0 && <Alert role="status"><AlertTitle>Waiting for a confirmed deposit</AlertTitle><AlertDescription>Look in Deal summary for signed offers and deposit status.</AlertDescription></Alert>}
        {fundedOffers.map((offer) => <OrderEvidence key={offer.id} offer={offer} buyer={viewerId === room.buyerId} />)}
      </TabsContent>
    </Tabs>
  );
}
