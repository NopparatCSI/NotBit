"use client";

import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const sections = [
  ["evidence", "Evidence"],
  ["agreement", "Agreement"],
  ["chat", "Conversation"],
  ["timeline", "Timeline"],
] as const;

export function ReviewSections({ evidence, agreement, chat, timeline }: Record<(typeof sections)[number][0], ReactNode>) {
  const content = { evidence, agreement, chat, timeline };
  return <Tabs defaultValue="evidence" className="min-w-0 gap-4" activationMode="manual">
    <TabsList aria-label="Order sections" className="grid w-full grid-cols-2 gap-1 sm:grid-cols-4">
      {sections.map(([key, label]) => <TabsTrigger key={key} value={key} className="min-h-11">{label}</TabsTrigger>)}
    </TabsList>
    {sections.map(([key]) => <TabsContent key={key} value={key} forceMount className="min-w-0 data-[state=inactive]:hidden">{content[key]}</TabsContent>)}
  </Tabs>;
}
