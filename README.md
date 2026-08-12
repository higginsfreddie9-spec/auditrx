import { NextResponse } from "next/server";

/**
 * Creates a Stripe Checkout Session for the $49 dispute-letter unlock.
 *
 * Setup:
 *   1. `npm install stripe`
 *   2. Set STRIPE_SECRET_KEY in your environment (.env.local, Vercel, etc).
 *   3. Optionally set NEXT_PUBLIC_SITE_URL for accurate success/cancel URLs.
 *
 * Until STRIPE_SECRET_KEY is configured, this route responds with
 * { demo: true } so the UI can fall back to a simulated success state —
 * this lets the full flow be demoed/tested without live payment credentials.
 */
export async function POST() {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

  if (!stripeSecretKey) {
    return NextResponse.json({ demo: true });
  }

  try {
    // Dynamic import keeps the `stripe` package optional for the demo path.
    const { default: Stripe } = await import("stripe");
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2024-06-20",
    });

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "AuditRx AI — Dispute Letter Unlock",
              description:
                "Full dispute letter, CPT-code discrepancy report, and certified-mail-ready formatting.",
            },
            unit_amount: 4900, // $49.00
          },
          quantity: 1,
        },
      ],
      success_url: `${siteUrl}/?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/?payment=cancelled`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout session creation failed:", error);
    return NextResponse.json(
      { error: "Unable to start checkout. Please try again." },
      { status: 500 }
    );
  }
}
