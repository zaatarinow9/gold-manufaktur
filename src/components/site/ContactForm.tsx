"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import clsx from "clsx";
import { LoaderCircle, Send, Store } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import type { CatalogProduct } from "@/types/catalog";
import { focusFirstInvalidField } from "@/lib/admin/clientForm";
import {
  contactInquiryDefaults,
  contactInquirySchema,
  type ContactInquiryInput,
} from "@/lib/contact";
import { LuxuryMedia } from "@/components/shared/LuxuryMedia";
import {
  formatKaratOption,
  requestFieldKeys,
  requestKaratValues,
  type RequestKarat,
} from "@/lib/orders/requestFields";

type SubmissionState = "error" | "idle" | "success";

type ContactFormProps = {
  product?: CatalogProduct | null;
};


type FieldShellProps = {
  children: React.ReactNode;
  error?: string | null;
  errorId?: string;
  hint?: string;
  label: string;
  optionalLabel?: string;
  as?: "label" | "div";
};

function FieldShell({ as = "label", children, error, errorId, hint, label, optionalLabel }: FieldShellProps) {
  const Tag = as;
  return (
    <Tag className="site-field">
      <span className="site-field-label">
        {label}
        {optionalLabel ? <span className="site-field-optional">{optionalLabel}</span> : null}
      </span>
      {children}
      {hint ? <span className="site-field-hint">{hint}</span> : null}
      {error ? (
        <span id={errorId} role="alert" className="site-field-error">
          {error}
        </span>
      ) : null}
    </Tag>
  );
}

export function ContactForm({ product }: ContactFormProps) {
  const t = useTranslations("Contact.form");
  const shop = useTranslations("Shop.card");
  const locale = useLocale();
  const [submissionState, setSubmissionState] = useState<SubmissionState>("idle");
  const [karat, setKarat] = useState<RequestKarat | "">("");
  const [karatError, setKaratError] = useState<string | null>(null);

  const defaultMessage = useMemo(
    () => (product ? t("productDefaultMessage") : contactInquiryDefaults.message),
    [product, t]
  );

  const getValidationMessage = (message?: string) =>
    message ? t(`validation.${message}`) : null;

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
    setError,
  } = useForm<ContactInquiryInput>({
    defaultValues: {
      ...contactInquiryDefaults,
      message: defaultMessage,
    },
    resolver: zodResolver(contactInquirySchema),
  });

  const onValid = async (values: ContactInquiryInput) => {
    setSubmissionState("idle");
    setKaratError(null);

    if (product && !karat) {
      setKaratError(t("karatRequired"));
      setSubmissionState("error");
      document.getElementById("karat")?.focus();
      return;
    }

    // Labels stay German: they are read by the staff in the request e-mail
    // and the dashboard, whatever language the visitor uses.
    const requestValues = product
      ? [
          { key: requestFieldKeys.karat, label: "Karat", type: "select", value: karat },
          ...(product.requiresShowroomVisit
            ? [{ key: requestFieldKeys.showroomVisit, label: "Nur im Showroom bestellbar", type: "boolean", value: true }]
            : []),
        ]
      : [];

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          locale,
          optionValues: requestValues,
          productSnapshot: product
            ? {
                categoryName: product.categoryName,
                id: product.id,
                imageUrl: product.imageUrl,
                name: product.name,
                price: "",
                sku: "",
                slug: product.slug,
              }
            : null,
          source: product ? "product" : "contact",
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            fieldErrors?: Partial<Record<keyof ContactInquiryInput, string[]>>;
            success?: boolean;
          }
        | null;

      if (!response.ok || !payload?.success) {
        if (payload?.fieldErrors) {
          for (const [field, messages] of Object.entries(payload.fieldErrors)) {
            const message = messages?.[0];

            if (message) {
              setError(field as keyof ContactInquiryInput, { message });
            }
          }
        }

        setSubmissionState("error");
        return;
      }

      reset({
        ...contactInquiryDefaults,
        message: defaultMessage,
      });
      setKarat("");
      setSubmissionState("success");
    } catch {
      setSubmissionState("error");
    }
  };

  const onInvalid = (formErrors: typeof errors) => {
    focusFirstInvalidField(
      Object.fromEntries(
        Object.entries(formErrors).flatMap(([field, value]) =>
          value?.message ? [[field, String(value.message)]] : []
        )
      )
    );
  };

  const fieldError = (name: keyof ContactInquiryInput) => getValidationMessage(errors[name]?.message);

  return (
    <div className="luxury-panel p-5 sm:p-8">
      <form className="space-y-6 text-start" noValidate onSubmit={handleSubmit(onValid, onInvalid)}>
        {product ? (
          <div className="flex items-center gap-4 border-b border-[var(--border)] pb-6">
            <div className="media-frame relative h-20 w-20 shrink-0">
              <LuxuryMedia src={product.imageUrl} alt="" sizes="80px" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-text-soft">{t("productTitle")}</p>
              <h3 className="card-title mt-0.5 text-2xl text-foreground">{product.name}</h3>
              {product.categoryName ? <p className="text-sm text-muted">{product.categoryName}</p> : null}
              {product.supportsNameCustomization ? (
                <p className="mt-1 text-sm text-gold-soft">{shop("personalization")}</p>
              ) : null}
            </div>
          </div>
        ) : (
          <div>
            <h3 className="card-title text-[1.75rem] text-foreground">{t("title")}</h3>
            <p className="mt-1.5 text-[0.9375rem] text-muted">{t("description")}</p>
          </div>
        )}

        {product?.requiresShowroomVisit ? (
          <p className="flex items-start gap-3 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm leading-6 text-foreground">
            <Store className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft" />
            {t("showroomNotice")}
          </p>
        ) : null}

        {product ? (
          <FieldShell label={t("karatLabel")} error={karatError} errorId="karat-error">
            <select
              id="karat"
              className="site-form-control"
              value={karat}
              aria-invalid={Boolean(karatError)}
              aria-describedby={karatError ? "karat-error" : undefined}
              onChange={(event) => {
                setKarat(event.target.value as RequestKarat | "");
                setKaratError(null);
              }}
            >
              <option value="">{t("karatPlaceholder")}</option>
              {requestKaratValues.map((value) => (
                <option key={value} value={value}>
                  {formatKaratOption(value, t("karatUnit"))}
                </option>
              ))}
            </select>
          </FieldShell>
        ) : null}

        <div className="grid gap-5 md:grid-cols-2">
          <FieldShell label={t("fields.name")} error={fieldError("name")} errorId="name-error">
            <input
              {...register("name")}
              id="name"
              className="site-form-control"
              placeholder={t("placeholders.name")}
              autoComplete="name"
              aria-describedby={errors.name ? "name-error" : undefined}
              aria-invalid={Boolean(errors.name)}
            />
          </FieldShell>
          <FieldShell label={t("fields.phone")} error={fieldError("phone")} errorId="phone-error">
            <input
              {...register("phone")}
              id="phone"
              className="site-form-control"
              placeholder={t("placeholders.phone")}
              autoComplete="tel"
              dir="ltr"
              inputMode="tel"
              type="tel"
              aria-describedby={errors.phone ? "phone-error" : undefined}
              aria-invalid={Boolean(errors.phone)}
            />
          </FieldShell>
        </div>

        <FieldShell label={t("fields.email")} error={fieldError("email")} errorId="email-error">
          <input
            {...register("email")}
            id="email"
            dir="ltr"
            type="email"
            className="site-form-control"
            placeholder={t("placeholders.email")}
            autoComplete="email"
            aria-describedby={errors.email ? "email-error" : undefined}
            aria-invalid={Boolean(errors.email)}
          />
        </FieldShell>

        <FieldShell
          label={product ? t("detailsLabel") : t("fields.message")}
          hint={product ? t("detailsHint") : undefined}
          error={fieldError("message")}
          errorId="message-error"
        >
          <textarea
            {...register("message")}
            id="message"
            className="site-form-control resize-y"
            rows={6}
            placeholder={product ? t("detailsPlaceholder") : t("placeholders.message")}
            aria-describedby={errors.message ? "message-error" : undefined}
            aria-invalid={Boolean(errors.message)}
          />
        </FieldShell>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-text-soft">{t("allRequired")}</p>
          <button type="submit" disabled={isSubmitting} className="gold-button">
            {isSubmitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {isSubmitting ? t("submitPending") : t("submit")}
          </button>
        </div>

        {submissionState !== "idle" ? (
          <p
            role="status"
            className={clsx(
              "rounded-xl border px-4 py-3 text-sm",
              submissionState === "success"
                ? "border-gold/30 bg-gold/10 text-gold-soft"
                : "border-rose-400/30 bg-rose-400/10 text-rose-200"
            )}
          >
            {submissionState === "success" ? t("success") : t("error")}
          </p>
        ) : null}
      </form>
    </div>
  );
}
