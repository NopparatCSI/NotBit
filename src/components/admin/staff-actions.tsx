"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Address, Hex } from "viem";
import type { ApiResult } from "@marketplace/shared";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { explainTxError, explorerUrl, sendEscrowTransaction, type TxUpdate } from "./staff-transaction";
import { useStaffTransaction } from "./use-staff-transaction";

const statusText: Record<TxUpdate["status"], string> = {
  AWAITING_SIGNATURE: "Waiting for MetaMask…",
  SUBMITTED: "Transaction sent",
  CONFIRMING: "Waiting for 3 confirmations…",
  SUCCEEDED: "Confirmed on-chain. Refresh after the next status update to see the result.",
  FAILED: "Transaction failed",
  UNKNOWN: "Transaction submitted. Verification is pending; do not resend.",
};

type ChainTarget = { chainId: number; escrowAddress: string; staffWallet: string };

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const result = (await response.json().catch(() => null)) as ApiResult<T> | null;
  if (!result || "error" in result) throw new Error(result?.error.message ?? "The server could not be reached.");
  return result.data;
}

function TxStatusLine({ update, chainId }: { update: TxUpdate | null; chainId: number }) {
  if (!update) return null;
  const link = update.hash ? explorerUrl(chainId, update.hash) : null;
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {statusText[update.status]}
      {update.message ? ` — ${update.message}` : ""}
      {update.hash && (link
        ? <> · <a className="underline" href={link} target="_blank" rel="noreferrer">View on Etherscan</a></>
        : <span className="font-mono break-all"> · {update.hash}</span>)}
    </p>
  );
}

export function DecisionForm({ orderId, chainId, escrowAddress, staffWallet, refundText, releaseText }: ChainTarget & {
  orderId: string; refundText: string; releaseText: string;
}) {
  const router = useRouter();
  const tx = useStaffTransaction({ chainId, escrowAddress, staffWallet }, "DECISION_SUBMITTED", orderId);
  const [choice, setChoice] = useState<"refund" | "release" | "">("");
  const [reason, setReason] = useState("");
  const [preparing, setPreparing] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [invalid, setInvalid] = useState<"choice" | "reason" | null>(null);
  const formId = useId();
  const reasonInput = useRef<HTMLTextAreaElement>(null);
  const firstChoice = useRef<HTMLButtonElement>(null);
  const reviewButton = useRef<HTMLButtonElement>(null);
  const busy = preparing || tx.pending || tx.update?.status === "SUCCEEDED";

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || reviewing) return;
    tx.setError("");
    if (!choice) {
      setInvalid("choice"); tx.setError("Choose refund or release."); firstChoice.current?.focus(); return;
    }
    if (!reason.trim()) {
      setInvalid("reason"); tx.setError("Write the reason for the decision."); reasonInput.current?.focus(); return;
    }
    setInvalid(null);
    setReviewing(true);
  }

  async function confirm() {
    if (busy || !choice || !reason.trim()) return;
    setReviewing(false);
    setPreparing(true);
    let signing = false;
    try {
      const draft = await postJson<{ chainOrderId: Hex; refundBuyer: boolean; decisionHash: Hex }>(`/api/v1/admin/orders/${orderId}/decision`, { refundBuyer: choice === "refund", reason });
      signing = true;
      tx.setUpdate(null);
      await sendEscrowTransaction({
        chainId, escrowAddress: escrowAddress as Address, staffWallet,
        call: { functionName: "resolveDispute", args: [draft.chainOrderId, draft.refundBuyer, draft.decisionHash] },
        onUpdate: tx.setUpdate,
        onSubmitted: tx.submitted,
      });
      router.refresh();
    } catch (error) {
      tx.setError(signing ? explainTxError(error) : error instanceof Error ? error.message : "Could not save the decision.");
      // Keep the hash visible if one was sent, so staff can check it before retrying.
      if (signing) tx.setUpdate((current) => (current?.hash ? { ...current, status: "UNKNOWN" } : null));
    } finally {
      setPreparing(false);
    }
  }

  return (
    <>
    <form onSubmit={submit} noValidate className="flex flex-col gap-5" aria-label="Decide dispute">
      <FieldGroup>
        <FieldSet disabled={busy}>
          <FieldLegend>Choose an outcome</FieldLegend>
          <RadioGroup value={choice} onValueChange={value => { setChoice(value as "refund" | "release"); setInvalid(null); tx.setError(""); }} aria-label="Decision outcome" aria-invalid={invalid === "choice"} aria-describedby={invalid === "choice" ? `${formId}-error` : undefined} disabled={busy}>
            <FieldLabel htmlFor={`${formId}-refund`} className="admin-decision-choice">
              <RadioGroupItem ref={firstChoice} id={`${formId}-refund`} value="refund" /><span>Refund buyer<span className="mt-2 block text-xs font-normal leading-relaxed text-muted-foreground">{refundText}</span></span>
            </FieldLabel>
            <FieldLabel htmlFor={`${formId}-release`} className="admin-decision-choice">
              <RadioGroupItem id={`${formId}-release`} value="release" /><span>Pay seller per the deal<span className="mt-2 block text-xs font-normal leading-relaxed text-muted-foreground">{releaseText}</span></span>
            </FieldLabel>
          </RadioGroup>
        </FieldSet>
        <Field data-invalid={invalid === "reason"}>
          <FieldLabel htmlFor={`${formId}-reason`}>Reason for this decision</FieldLabel>
          <Textarea ref={reasonInput} id={`${formId}-reason`} value={reason} onChange={event => { setReason(event.target.value); if (invalid === "reason") { setInvalid(null); tx.setError(""); } }} maxLength={2000} rows={5} disabled={busy} required aria-invalid={invalid === "reason"} aria-describedby={`${formId}-hint${invalid === "reason" ? ` ${formId}-error` : ""}`} placeholder="Explain what the evidence shows and why this outcome is appropriate." />
          <FieldDescription id={`${formId}-hint`}>Keep the explanation clear and specific. {reason.length}/2,000 characters.</FieldDescription>
        </Field>
      </FieldGroup>
      {tx.error && <p id={`${formId}-error`} role="alert" className="text-sm leading-relaxed text-destructive">{tx.error}</p>}
      <Button ref={reviewButton} type="submit" disabled={busy}>{tx.pending ? "Transaction in progress" : preparing ? "Preparing decision…" : tx.update?.status === "SUCCEEDED" ? "Decision confirmed" : "Review decision"}</Button>
      <TxStatusLine update={tx.update} chainId={chainId} />
      {tx.warning && <p role="status" className="text-sm text-muted-foreground">{tx.warning}</p>}
    </form>
    <AlertDialog open={reviewing} onOpenChange={setReviewing}>
      <AlertDialogContent onCloseAutoFocus={event => { event.preventDefault(); reviewButton.current?.focus(); }}>
        <AlertDialogTitle className="text-xl font-semibold">Review decision</AlertDialogTitle>
        <AlertDialogDescription className="text-sm leading-relaxed text-muted-foreground">Check the recipient, payout, and reason before signing. The decision is final once confirmed.</AlertDialogDescription>
        <div className="flex flex-col gap-2 rounded-lg border border-border p-4 wrap-anywhere">
          <p className="font-semibold">{choice === "refund" ? "Refund buyer" : "Pay seller per the deal"}</p>
          <p className="text-sm text-muted-foreground">{choice === "refund" ? refundText : releaseText}</p>
          <p className="mt-2 text-sm font-semibold">Decision reason</p>
          <blockquote className="whitespace-pre-wrap text-sm">{reason.trim()}</blockquote>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <AlertDialogCancel asChild><Button variant="outline">Back to editing</Button></AlertDialogCancel>
          <AlertDialogAction asChild><Button onClick={() => void confirm()}>Confirm in MetaMask</Button></AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
    </>
  );
}

export function EscalateButton({ orderId, chainOrderId, chainId, escrowAddress, staffWallet }: ChainTarget & {
  orderId: string; chainOrderId: string;
}) {
  const router = useRouter();
  const tx = useStaffTransaction({ chainId, escrowAddress, staffWallet }, "ESCALATION_SUBMITTED", orderId);
  const [escalating, setEscalating] = useState(false);
  const busy = escalating || tx.pending || tx.update?.status === "SUCCEEDED";
  async function escalate() {
    if (busy) return;
    setEscalating(true);
    tx.setError("");
    tx.setUpdate(null);
    try {
      await sendEscrowTransaction({
        chainId, escrowAddress: escrowAddress as Address, staffWallet,
        call: { functionName: "escalateExpiredOrder", args: [chainOrderId as Hex] },
        onUpdate: tx.setUpdate,
        onSubmitted: tx.submitted,
      });
      router.refresh();
    } catch (error) {
      tx.setError(explainTxError(error));
      tx.setUpdate(current => current?.hash ? { ...current, status: "UNKNOWN" } : null);
    } finally {
      setEscalating(false);
    }
  }
  return (
    <div className="flex flex-col items-start gap-2">
      <Button type="button" variant="outline" onClick={escalate} disabled={busy}>
        Move to review
      </Button>
      <TxStatusLine update={tx.update} chainId={chainId} />
      {tx.warning && <p role="status" className="text-sm text-muted-foreground">{tx.warning}</p>}
      {tx.error && <p role="alert" className="text-sm text-destructive">{tx.error}</p>}
    </div>
  );
}

export function FundingPauseToggle({ paused, chainId, escrowAddress, staffWallet }: ChainTarget & { paused: boolean }) {
  const router = useRouter();
  const tx = useStaffTransaction({ chainId, escrowAddress, staffWallet }, "FUNDING_PAUSE_SUBMITTED", undefined, !paused);
  const [requestedPaused, setRequestedPaused] = useState<boolean | null>(null);
  const [sending, setSending] = useState(false);
  const busy = sending || tx.pending || (tx.update?.status === "SUCCEEDED" && paused !== tx.submittedPaused);
  useEffect(() => { setRequestedPaused(null); }, [paused]);
  async function toggle() {
    if (busy || requestedPaused !== !paused) return;
    setRequestedPaused(null);
    setSending(true);
    tx.setError("");
    tx.setUpdate(null);
    try {
      await sendEscrowTransaction({
        chainId, escrowAddress: escrowAddress as Address, staffWallet,
        call: { functionName: "setFundingPaused", args: [!paused] },
        onUpdate: tx.setUpdate,
        onSubmitted: tx.submitted,
      });
      router.refresh();
    } catch (error) {
      tx.setError(explainTxError(error));
      tx.setUpdate(current => current?.hash ? { ...current, status: "UNKNOWN" } : null);
    } finally {
      setSending(false);
    }
  }
  return (
    <div className="flex flex-col items-start gap-3">
      <AlertDialog open={requestedPaused === !paused} onOpenChange={open => setRequestedPaused(open ? !paused : null)}>
        <AlertDialogTrigger asChild><Button type="button" variant={paused ? "default" : "outline"} disabled={busy}>{paused ? "Resume new deposits…" : "Pause new deposits…"}</Button></AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle className="text-xl font-semibold">{paused ? "Resume new deposits?" : "Pause new deposits?"}</AlertDialogTitle>
          <AlertDialogDescription className="text-sm leading-relaxed text-muted-foreground">{paused ? "Buyers will be able to fund offers again." : "Buyers will be unable to fund new offers. Delivery, receipt, disputes, decisions, and withdrawals remain available."}</AlertDialogDescription>
          <div className="flex flex-wrap justify-end gap-2">
            <AlertDialogCancel asChild><Button variant="outline">Cancel</Button></AlertDialogCancel>
            <AlertDialogAction asChild><Button onClick={() => void toggle()} disabled={busy}>{paused ? "Resume deposits" : "Pause deposits"}</Button></AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
      <TxStatusLine update={tx.update} chainId={chainId} />
      {tx.warning && <p role="status" className="text-sm text-muted-foreground">{tx.warning}</p>}
      {tx.error && <p role="alert" className="text-sm text-destructive">{tx.error}</p>}
    </div>
  );
}
