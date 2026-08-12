"use client";

import { useState } from "react";
import { X, ShieldCheck, Loader2 } from "lucide-react";

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  potentialSavings: number;
}

export default function PaymentModal({
  open,
  onClose,
  onSuccess,
  potentialSavings,
}: PaymentModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleCheckout = async () => {
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      // Real integration: POST to our server route, which creates a Stripe
      // Checkout Session and returns its redirect URL. See
      // app/api/checkout/route.ts for the server-side implementation.
      const res = await fetch("/api/checkout", { method: "POST" });
      const data = await res.json();

      if (data?.url) {
        window.location.href = data.url as string;
        return;
      }

      // Demo fallback so the flow is fully clickable without live Stripe
      // keys configured. Remove once STRIPE_SECRET_KEY is set in production.
      if (data?.demo) {
        await new Promise((r) => setTimeout(r, 1100));
        onSuccess();
        return;
      }

      throw new Error(data?.error || "Checkout failed to start.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div className="w-full max-w-md rounded-sm border border-hairline bg-paper p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="eyebrow">One-time review fee</p>
            <h2
              id="payment-modal-title"
              className="mt-1 font-display text-2xl font-semibold text-ink"
            >
              Unlock your dispute letter
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-sm p-1 text-slate hover:bg-paper-dim hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 rounded-sm border border-hairline bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="font-body text-sm text-ink">
              Full dispute letter + CPT audit report
            </span>
            <span className="font-display text-lg font-semibold text-ink">
              $49.00
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-verified">
            <ShieldCheck size={13} />
            Flagged {potentialSavings.toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
            })}{" "}
            in disputable charges — often 10&times; the review fee.
          </div>
        </div>

        <ul className="mt-4 space-y-1.5 font-body text-sm text-slate">
          <li>&bull; Editable, downloadable dispute letter (.txt)</li>
          <li>&bull; Full CPT-code discrepancy report</li>
          <li>&bull; Certified-mail-ready formatting</li>
        </ul>

        <button
          onClick={handleCheckout}
          disabled={isProcessing}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-sm bg-flag px-5 py-3 font-mono text-sm font-medium uppercase tracking-wide text-white transition-colors hover:bg-flag-light disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isProcessing ? (
            <>
              <Loader2 size={15} className="animate-spin" /> Redirecting to
              checkout&hellip;
            </>
          ) : (
            "Pay $49 & unlock letter"
          )}
        </button>

        {errorMsg && (
          <p className="mt-2 text-center font-mono text-xs text-flag">
            {errorMsg}
          </p>
        )}

        <p className="mt-3 text-center font-mono text-[11px] text-slate-dim">
          Secured by Stripe. Refundable within 7 days if no error was found.
        </p>
      </div>
    </div>
  );
}
