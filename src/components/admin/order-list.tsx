import Link from "next/link";
import { formatEth, formatTime, shortHex, timeLeft } from "@/lib/admin/format";
import type { QueueName } from "@/lib/admin/queue";
import type { OrderOverview } from "@/lib/orders/context";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { OrderStatus } from "./ui";

export type QueueOrder = Pick<OrderOverview, "id" | "status" | "listing_title" | "game_slug" | "amount_wei" | "chain_order_id" | "review_expired" | "in_review_at" | "deadline" | "resolved_at">;

export function OrderList({ orders, queue, detail }: {
  orders: QueueOrder[];
  queue: QueueName;
  detail: (order: QueueOrder) => string;
}) {
  const href = (id: string) => `/admin/orders/${id}${queue === "review" ? "" : `?queue=${queue}`}`;
  return (
    <>
    <div className="hidden md:block">
      <Table className="table-fixed" aria-label="Orders in this queue">
        <TableHeader className="border-b border-border bg-muted/60">
          <TableRow><TableHead className="w-[33%]">Item / Order</TableHead><TableHead className="w-[24%]">Status</TableHead><TableHead className="w-[25%]">{queue === "overdue" ? "Deadline" : queue === "resolved" ? "Decision time" : "Review started"}</TableHead><TableHead>Order value</TableHead></TableRow>
        </TableHeader>
        <TableBody>{orders.map(order => <TableRow key={order.id}>
          <TableCell><Link prefetch={false} href={href(order.id)} className="inline-flex min-h-11 max-w-full flex-col justify-center gap-1 wrap-anywhere hover:underline">
            <span className="font-semibold">{order.listing_title}</span><span className="text-xs text-muted-foreground">{order.game_slug.replaceAll("-", " ")} · {shortHex(order.chain_order_id)}</span>
          </Link></TableCell>
          <TableCell><OrderStatus status={order.status} /></TableCell>
          <TableCell className="wrap-anywhere text-muted-foreground">{detail(order)}</TableCell>
          <TableCell className="wrap-anywhere font-semibold tabular-nums">{formatEth(order.amount_wei)}</TableCell>
        </TableRow>)}</TableBody>
      </Table>
    </div>
    <ul className="admin-order-list md:hidden">
      {orders.map((order) => (
        <li key={order.id}>
          <Link prefetch={false} href={href(order.id)} className="grid min-w-0 gap-2 rounded-md px-2 py-4 hover:bg-muted/50">
            <span className="flex min-w-0 flex-col gap-1 wrap-anywhere"><span className="font-semibold leading-snug">{order.listing_title}</span>
              <span className="text-xs text-muted-foreground">{order.game_slug.replaceAll("-", " ")} <span className="font-mono">· {shortHex(order.chain_order_id)}</span></span>
            </span>
            <span className="flex flex-wrap items-center justify-between gap-2"><OrderStatus status={order.status} /><span className="max-w-full wrap-anywhere text-sm font-semibold tabular-nums">{formatEth(order.amount_wei)}</span></span>
            <span className="text-xs text-muted-foreground">{detail(order)}</span>
          </Link>
        </li>
      ))}
    </ul></>
  );
}

export const reviewDetail = (order: QueueOrder) =>
  `${formatTime(order.in_review_at)}${order.review_expired ? " · Deadline passed" : ""}`;
export const overdueDetail = (order: QueueOrder) => `${formatTime(order.deadline)} · ${timeLeft(order.deadline)}`;
export const resolvedDetail = (order: QueueOrder) => formatTime(order.resolved_at);
