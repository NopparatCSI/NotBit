"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useEffect, useId, useRef, useState, useTransition, type FormEvent } from "react";
import { formatEther, parseEther } from "viem";
import type { ApiResult } from "@marketplace/shared";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { uploadStagedImage } from "@/lib/uploads/client";
import { createListingSchema, listingImageMaxBytes, listingImageTypes, type Listing, type ListingChanges } from "@/lib/listings/model";

const fieldMessages = {
  title: "Enter an item name.", gameSlug: "Choose a game.", itemType: "Enter a category of up to 80 characters.",
  description: "Enter an item description.", price: "Enter a price greater than 0 ETH with up to 18 decimal places.",
  quantity: "Enter a whole quantity from 1 to 2,147,483,647.", region: "Enter a server or region.",
  deliveryMethod: "Enter a delivery method.", listingImage: "Choose a JPEG, PNG, or WebP image up to 10 MB.",
} as const;
type FieldName = keyof typeof fieldMessages;

export function ListingForm({ games, listing }: {
  games: { slug: string; name: string }[];
  listing?: Listing;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const formId = useId();
  const busy = saving || refreshing;
  useEffect(() => {
    if (!image) { setPreview(null); return; }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  async function save(changes: ListingChanges, selectedImage?: File) {
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const imageTicketId = selectedImage ? await uploadStagedImage(selectedImage, "listing", listing?.id) : undefined;
      const body = JSON.stringify({ ...changes, imageTicketId });
      const headers = { "Content-Type": "application/json" };
      const response = await fetch(listing ? `/api/v1/listings/${listing.id}` : "/api/v1/listings", {
        method: listing ? "PATCH" : "POST",
        headers, body,
      });
      const result: ApiResult<Listing> = await response.json();
      if ("error" in result) {
        setError(result.error.message);
        return;
      }
      if (!response.ok) throw new Error("Listing request failed");
      if (!listing) {
        startTransition(() => router.replace(`/sell?published=${result.data.id}`));
        return;
      }
      if (selectedImage) {
        setImage(null);
        if (imageInput.current) imageInput.current.value = "";
      }
      setMessage(changes.status === "PAUSED" ? "Listing paused." : changes.status === "ACTIVE" ? "Listing resumed." : "Listing saved.");
      startTransition(() => router.refresh());
    } catch {
      setError("Could not save the listing. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const price = String(fields.get("price")).trim();
    setMessage("");
    setError("");
    const input = createListingSchema.safeParse({
      gameSlug: fields.get("gameSlug"),
      title: fields.get("title"),
      itemType: String(fields.get("itemType")).trim() || null,
      description: fields.get("description"),
      quantity: Number(fields.get("quantity")),
      region: fields.get("region"),
      deliveryMethod: fields.get("deliveryMethod"),
      priceWei: /^\d{1,60}(\.\d{1,18})?$/.test(price) ? parseEther(price).toString() : "0",
    });
    const errors: Partial<Record<FieldName, string>> = fieldErrors.listingImage ? { listingImage: fieldErrors.listingImage } : {};
    if (!input.success) {
      for (const issue of input.error.issues) {
        const key = issue.path[0] === "priceWei" ? "price" : issue.path[0];
        if (typeof key === "string" && Object.hasOwn(fieldMessages, key)) errors[key as FieldName] = fieldMessages[key as FieldName];
      }
    }
    setFieldErrors(errors);
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      const control = form.elements.namedItem(firstError);
      if (control instanceof HTMLElement) requestAnimationFrame(() => control.focus());
      return;
    }
    if (input.success) await save(input.data, image ?? undefined);
  }

  function control(name: FieldName, hint = false) {
    return { id: `${formId}-${name}`, name, "aria-invalid": !!fieldErrors[name],
      "aria-describedby": [hint && `${formId}-${name}-hint`, fieldErrors[name] && `${formId}-${name}-error`].filter(Boolean).join(" ") || undefined };
  }

  function inlineError(name: FieldName) {
    return fieldErrors[name] && <FieldError id={`${formId}-${name}-error`}>{fieldErrors[name]}</FieldError>;
  }

  const imagePreview = preview ?? listing?.imageUrl;
  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={submit}>
      <Card><CardContent>
        <FieldSet disabled={busy}>
          <FieldLegend>Item information</FieldLegend>
          <FieldGroup className="grid sm:grid-cols-2">
            <Field data-invalid={!!fieldErrors.title}>
              <FieldLabel htmlFor={control("title").id}>Item name</FieldLabel>
              <Input {...control("title")} defaultValue={listing?.title} required maxLength={120} />
              {inlineError("title")}
            </Field>
            <Field data-invalid={!!fieldErrors.gameSlug}>
              <FieldLabel htmlFor={control("gameSlug").id}>Game</FieldLabel>
              <NativeSelect {...control("gameSlug")} defaultValue={listing?.gameSlug ?? ""} required>
                <option value="" disabled>Select a game</option>
                {listing && !games.some(game => game.slug === listing.gameSlug) && <option value={listing.gameSlug}>{listing.gameSlug}</option>}
                {games.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
              </NativeSelect>
              {inlineError("gameSlug")}
            </Field>
            <Field data-invalid={!!fieldErrors.itemType}>
              <FieldLabel htmlFor={control("itemType").id}>Item category (optional)</FieldLabel>
              <Input {...control("itemType")} defaultValue={listing?.itemType ?? ""} maxLength={80} />
              {inlineError("itemType")}
            </Field>
            <Field data-invalid={!!fieldErrors.description} className="sm:col-span-2">
              <FieldLabel htmlFor={control("description").id}>Item description</FieldLabel>
              <Textarea {...control("description")} defaultValue={listing?.description} required rows={4} maxLength={4000} />
              {inlineError("description")}
            </Field>
          </FieldGroup>
        </FieldSet>
      </CardContent></Card>
      <Card><CardContent>
        <FieldSet disabled={busy}>
          <FieldLegend>Price and delivery</FieldLegend>
          <FieldGroup className="grid sm:grid-cols-2">
            <Field data-invalid={!!fieldErrors.price}>
              <FieldLabel htmlFor={control("price").id}>Price in Sepolia ETH</FieldLabel>
              <Input {...control("price")} inputMode="decimal" defaultValue={listing && formatEther(BigInt(listing.priceWei))} required maxLength={79} placeholder="0.001" />
              {inlineError("price")}
            </Field>
            <Field data-invalid={!!fieldErrors.quantity}>
              <FieldLabel htmlFor={control("quantity").id}>Quantity</FieldLabel>
              <Input {...control("quantity")} type="number" min={1} max={2_147_483_647} step={1} defaultValue={listing?.quantity ?? 1} required />
              {inlineError("quantity")}
            </Field>
            <Field data-invalid={!!fieldErrors.region}>
              <FieldLabel htmlFor={control("region").id}>Server or region</FieldLabel>
              <Input {...control("region")} defaultValue={listing?.region} required maxLength={80} />
              {inlineError("region")}
            </Field>
            <Field data-invalid={!!fieldErrors.deliveryMethod}>
              <FieldLabel htmlFor={control("deliveryMethod").id}>Delivery method</FieldLabel>
              <Input {...control("deliveryMethod")} defaultValue={listing?.deliveryMethod} required maxLength={240} />
              {inlineError("deliveryMethod")}
            </Field>
          </FieldGroup>
        </FieldSet>
      </CardContent></Card>
      <Card><CardContent>
        <FieldSet disabled={busy}>
          <FieldLegend>Listing photo</FieldLegend>
          <FieldGroup>
            <Field data-invalid={!!fieldErrors.listingImage}>
              <FieldLabel htmlFor={control("listingImage").id}>Listing image (optional)</FieldLabel>
              <Input {...control("listingImage", true)} ref={imageInput} type="file" accept={listingImageTypes.join(",")}
                onChange={event => {
                  const file = event.target.files?.[0] ?? null;
                  const invalid = !!file && (file.size === 0 || file.size > listingImageMaxBytes ||
                    (file.type !== "" && !listingImageTypes.some(type => type === file.type)));
                  setMessage("");
                  setFieldErrors(current => ({ ...current, listingImage: invalid ? fieldMessages.listingImage : undefined }));
                  if (invalid) event.target.value = "";
                  setImage(invalid ? null : file);
                }} />
              <FieldDescription id={formId + "-listingImage-hint"}>JPEG, PNG, or WebP up to 10 MB. The image is visible in the marketplace.</FieldDescription>
              {inlineError("listingImage")}
            </Field>
            {imagePreview && <Image unoptimized src={imagePreview} alt="Listing image preview" width={640} height={480} className="max-h-64 w-full rounded-lg object-contain" />}
            {(image || fieldErrors.listingImage) && <Button type="button" variant="outline" className="self-start" onClick={() => {
              setImage(null);
              setFieldErrors(current => ({ ...current, listingImage: undefined }));
              if (imageInput.current) imageInput.current.value = "";
            }}>{listing ? "Cancel image change" : "Clear image selection"}</Button>}
          </FieldGroup>
        </FieldSet>
      </CardContent></Card>
      {error && <Alert variant="destructive"><AlertTitle>Could not save the listing</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={busy}>{listing ? "Save changes" : "Publish listing"}</Button>
        {listing && <Button type="button" variant="outline" disabled={busy}
          onClick={() => void save({ status: listing.status === "ACTIVE" ? "PAUSED" : "ACTIVE" })}>
          {listing.status === "ACTIVE" ? "Pause listing" : "Resume listing"}
        </Button>}
      </div>
      {(message || busy) && <p role="status" className="text-sm text-muted-foreground">{busy ? "Saving listing…" : message}</p>}
    </form>
  );
}
