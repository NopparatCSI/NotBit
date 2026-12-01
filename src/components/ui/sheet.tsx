"use client";

import type { ComponentProps } from "react";
import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export const SheetTitle = Dialog.Title;
export const SheetDescription = Dialog.Description;

export function SheetContent({ className, children, ...props }: ComponentProps<typeof Dialog.Content>) {
  return <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-50 bg-black/65" />
    <Dialog.Content className={cn("fixed inset-y-0 left-0 z-50 flex w-[min(22rem,calc(100%-2rem))] flex-col gap-5 overflow-y-auto border-r border-border bg-card p-5 text-foreground shadow-xl", className)} {...props}>
      {children}
      <Dialog.Close asChild><Button variant="outline" className="mt-auto self-start">Close menu</Button></Dialog.Close>
    </Dialog.Content>
  </Dialog.Portal>;
}
