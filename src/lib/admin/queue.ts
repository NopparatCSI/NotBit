export const queueNames = ["review", "overdue", "resolved"] as const;
export type QueueName = (typeof queueNames)[number];

export function queueName(value: unknown): QueueName {
  return value === "overdue" || value === "resolved" ? value : "review";
}

export function queuePath(queue: QueueName) {
  return queue === "review" ? "/admin" : `/admin?queue=${queue}`;
}
