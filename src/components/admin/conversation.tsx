"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { ChatMessage, ConversationPage } from "@/lib/admin/queries";
import type { ApiResult } from "@marketplace/shared";
import { mergeChatMessages, refreshConversation } from "@/lib/admin/conversation-model";
import { formatTime } from "@/lib/admin/format";
import { Button } from "@/components/ui/button";
import { Attachment } from "@/components/ui/attachment";
import { ChatThread } from "@/components/chat-thread";
import { AdminEmpty } from "./ui";

function ChatImage({ orderId, messageId }: { orderId: string; messageId: string }) {
  const [opened, setOpened] = useState(false);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const url = `/api/v1/admin/orders/${orderId}/chat/${messageId}/image`;
  return <Attachment className="flex max-w-full flex-col items-start gap-2 p-2">
    {opened && !failed && <a href={url} target="_blank" rel="noreferrer" aria-label="Open original chat image"><Image key={revision} src={url} alt="Image attached to this message" unoptimized width={520} height={390} className="max-h-80 w-full object-contain" onError={() => setFailed(true)} /></a>}
    {failed && <p role="alert" className="text-sm text-destructive">Could not open this image. Try again.</p>}
    <Button type="button" variant="outline" onClick={() => { setFailed(false); setOpened(true); setRevision(value => value + 1); }}>{opened ? "Reload attached image" : "View attached image"}</Button>
  </Attachment>;
}

export function OrderConversation({ orderId, page }: { orderId: string; page: ConversationPage }) {
  const [history, setHistory] = useState(page);
  const { messages, nextBefore: before } = history;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { setHistory(current => refreshConversation(current, page)); }, [page]);
  async function earlier() {
    if (!before || loading) return;
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/v1/admin/orders/${orderId}/chat?before=${before}`, { cache: "no-store" });
      const body: ApiResult<ConversationPage> = await response.json();
      if ("error" in body) throw new Error(body.error.message);
      if (!response.ok) throw new Error("Could not load earlier messages.");
      setHistory(current => current.nextBefore !== before ? current : { messages: mergeChatMessages(current.messages, body.data.messages), nextBefore: body.data.nextBefore });
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Could not load earlier messages."); }
    finally { setLoading(false); }
  }
  if (!messages.length) return <AdminEmpty icon="file" title="No messages recorded" description="Messages from the buyer and seller will appear here when available." />;
  return <div className="flex flex-col gap-3">
    {before && <Button type="button" variant="outline" className="self-start" disabled={loading} onClick={earlier}>{loading ? "Loading earlier messages…" : "Load earlier messages"}</Button>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <ChatThread label="Order conversation" messages={messages.map(message => ({
      id: message.id, label: message.from === "SYSTEM" ? "NOTBIT system" : message.from === "BUYER" ? "Buyer" : "Seller",
      dateTime: message.created_at, timeLabel: formatTime(message.created_at), body: message.body,
      outgoing: message.from === "SELLER", system: message.from === "SYSTEM",
      attachment: message.hasImage ? <ChatImage orderId={orderId} messageId={message.id} /> : undefined,
    }))} />
  </div>;
}
