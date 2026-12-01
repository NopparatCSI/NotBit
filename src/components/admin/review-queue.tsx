"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { MarketplaceIcon } from "@/components/marketplace-icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OrderList, overdueDetail, resolvedDetail, reviewDetail, type QueueOrder } from "./order-list";
import { AdminEmpty, AdminHeading } from "./ui";
import { RefreshButton } from "./navigation";
import { queueName, queuePath, type QueueName } from "@/lib/admin/queue";

const queues = [
  { key: "review", title: "In review", icon: "inbox", hint: "Disputes and escalated orders. Oldest first.", empty: "You're all caught up", description: "Orders that need a staff decision will appear here. Funds stay in escrow until a decision is confirmed." },
  { key: "overdue", title: "Overdue", icon: "clock", hint: "Past the deadline, waiting to move into review. Oldest first.", empty: "No overdue orders", description: "Orders that pass their delivery or receipt deadline will appear here. You can move them into review." },
  { key: "resolved", title: "Resolved", icon: "check", hint: "The 10 most recent decisions. Newest first.", empty: "No decisions yet", description: "Once a staff decision is confirmed, the order and its outcome will appear here." },
] as const;

export function ReviewQueueContent({ review, overdue, resolved }: Record<QueueName, QueueOrder[]>) {
  const active = queueName(useSearchParams().get("queue"));
  const [search, setSearch] = useState("");
  const needle = search.trim().toLowerCase();
  const data = { review, overdue, resolved };
  return <div className="admin-page-stack">
    <AdminHeading title="Review queue" description="Find disputes awaiting a decision, orders past their deadline, and recent resolutions." action={<RefreshButton />} />
    <Card className="admin-panel admin-queue-panel"><CardContent>
      <Tabs value={active} onValueChange={value => { window.history.replaceState(null, "", queuePath(queueName(value))); setSearch(""); }}>
        <div className="admin-queue-toolbar">
          <TabsList variant="line" aria-label="Order queues">
            {queues.map(queue => <TabsTrigger key={queue.key} value={queue.key}>{queue.title}<Badge variant="secondary" className="px-1 tabular-nums">{data[queue.key].length}{queue.key !== "resolved" && data[queue.key].length === 100 ? "+" : ""}</Badge></TabsTrigger>)}
          </TabsList>
          <div className="admin-search">
            <label htmlFor="queue-search"><MarketplaceIcon name="search" /><span className="sr-only">Search the current queue by item, game, or order ID</span></label>
            <Input id="queue-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Item, game, or order ID" />
          </div>
        </div>
        {queues.map(queue => {
          const orders = data[queue.key].filter(order => `${order.listing_title} ${order.id} ${order.chain_order_id} ${order.game_slug} ${order.game_slug.replaceAll("-", " ")}`.toLowerCase().includes(needle));
          const detail = queue.key === "review" ? reviewDetail : queue.key === "overdue" ? overdueDetail : resolvedDetail;
          return <TabsContent key={queue.key} value={queue.key}>
            <div className="admin-queue-caption"><p>{queue.hint}</p><span role="status">{orders.length} {orders.length === 1 ? "order" : "orders"}</span></div>
            {data[queue.key].length === 0 ? <AdminEmpty icon={queue.icon} title={queue.empty} description={queue.description} />
              : orders.length === 0 ? <div><AdminEmpty icon="search" title="No matching orders" description="Try another item name, game, or order ID in this queue." /><div className="flex justify-center pb-6"><Button variant="outline" onClick={() => setSearch("")}>Clear search</Button></div></div>
                : <OrderList orders={orders} queue={queue.key} detail={detail} />}
          </TabsContent>;
        })}
      </Tabs>
    </CardContent></Card>
    <p className="admin-footnote"><MarketplaceIcon name="shield" />Escrow protects the funds. A missed deadline never triggers an automatic payment or refund.</p>
  </div>;
}
