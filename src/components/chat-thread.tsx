"use client";

import { useEffect, type ReactNode } from "react";
import { MarketplaceIcon } from "@/components/marketplace-icon";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";
import { Message, MessageContent, MessageHeader } from "@/components/ui/message";
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport, useMessageScroller } from "@/components/ui/message-scroller";

type ThreadMessage = {
  id: string;
  label: string;
  dateTime: string;
  timeLabel: string;
  body: string;
  outgoing?: boolean;
  system?: boolean;
  attachment?: ReactNode;
};

function FollowSentMessage({ id }: { id?: string }) {
  const { scrollToEnd } = useMessageScroller();
  useEffect(() => {
    if (id) scrollToEnd({ behavior: "instant" });
  }, [id, scrollToEnd]);
  return null;
}

export function ChatThread({ label, messages, sentId }: { label: string; messages: ThreadMessage[]; sentId?: string }) {
  return <MessageScrollerProvider defaultScrollPosition="end" autoScroll>
    <MessageScroller className="h-[min(28rem,48dvh)] min-h-36 rounded-lg border border-border bg-background">
      <MessageScrollerViewport aria-label={label} preserveScrollOnPrepend className="focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
        <MessageScrollerContent role="log" className="gap-4 p-3 sm:p-4">
          {messages.map(message => <MessageScrollerItem key={message.id} messageId={message.id}>
            {message.system ? <Marker className="items-start rounded-lg bg-muted px-3 py-2">
              <MarkerIcon><MarketplaceIcon name="info" /></MarkerIcon>
              <MarkerContent className="flex flex-col gap-1">
                <span className="flex flex-wrap gap-x-2 text-xs"><strong>{message.label}</strong><time dateTime={message.dateTime}>{message.timeLabel}</time></span>
                <span className="whitespace-pre-wrap wrap-anywhere">{message.body}</span>
              </MarkerContent>
            </Marker> : <Message align={message.outgoing ? "end" : "start"}>
              <MessageContent>
                <MessageHeader className="flex-wrap gap-x-2 px-1"><strong>{message.label}</strong><time dateTime={message.dateTime}>{message.timeLabel}</time></MessageHeader>
                {message.body && <Bubble variant={message.outgoing ? "secondary" : "outline"}><BubbleContent className="whitespace-pre-wrap wrap-anywhere">{message.body}</BubbleContent></Bubble>}
                {message.attachment}
              </MessageContent>
            </Message>}
          </MessageScrollerItem>)}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      <MessageScrollerButton behavior="instant" />
      <FollowSentMessage id={sentId} />
    </MessageScroller>
  </MessageScrollerProvider>;
}
