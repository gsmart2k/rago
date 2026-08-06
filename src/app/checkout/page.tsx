"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LuxuryButton } from "@/components/ui/luxury-button";
import { useCart } from "@/lib/cart-context";
import { priceLabel } from "@/lib/catalog";
import { generateOrderId, saveOrder } from "@/lib/orders";
import type { ShippingDetails } from "@/lib/orders";

const STEPS = ["Shipping", "Payment", "Review"];

const EMPTY_SHIPPING: ShippingDetails = {
  name: "",
  email: "",
  address: "",
  city: "",
  postalCode: "",
  country: "",
};

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [step, setStep] = useState(0);
  const [shipping, setShipping] = useState<ShippingDetails>(EMPTY_SHIPPING);
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "" });
  const [orderId, setOrderId] = useState<string | null>(null);

  const shippingValid =
    shipping.name.trim() && shipping.email.trim() && shipping.address.trim() && shipping.city.trim() && shipping.postalCode.trim() && shipping.country.trim();
  const cardValid = card.number.replace(/\s/g, "").length >= 12 && card.expiry.trim() && card.cvc.trim().length >= 3;

  const placeOrder = () => {
    const id = generateOrderId();
    const orderItems = items.map(({ product, quantity }) => ({
      productId: product.id,
      name: product.name,
      quantity,
      price: product.pricing.amount,
    }));

    saveOrder({ id, items: orderItems, subtotal, shipping, placedAt: new Date().toISOString() });

    // Best-effort: also persist to Postgres. Signed-in users get this order
    // in their real order history; guests still complete checkout either way.
    fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: orderItems, subtotal, shipping }),
    }).catch(() => {
      // localStorage copy above already covers the guest confirmation flow
    });

    setOrderId(id);
    clearCart();
  };

  if (items.length === 0 && !orderId) {
    return (
      <>
        <Navbar />
        <main className="flex-1 pt-40 pb-24 px-6 text-center">
          <p className="text-gray-soft">Your cart is empty — nothing to check out.</p>
          <LuxuryButton href="/shop" size="md" className="mt-6">
            Shop The Collection
          </LuxuryButton>
        </main>
        <Footer />
      </>
    );
  }

  if (orderId) {
    return (
      <>
        <Navbar />
        <main className="flex-1 pt-40 pb-24 px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-lg mx-auto"
          >
            <span className="text-[11px] uppercase tracking-luxury text-gold">Order Confirmed</span>
            <h1 className="mt-4 font-serif text-4xl text-ink">Thank you.</h1>
            <p className="mt-4 text-gray-soft">
              Order <span className="text-ink">{orderId}</span> has been placed. A confirmation has
              been sent to {shipping.email}.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
              <LuxuryButton href="/profile" size="md">View Order History</LuxuryButton>
              <LuxuryButton href="/shop" variant="ghost" size="md">Continue Shopping</LuxuryButton>
            </div>
          </motion.div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-32 sm:pt-36 pb-24 px-6 sm:px-8 lg:px-12 bg-surface">
        <div className="mx-auto max-w-5xl">
          <h1 className="font-serif text-4xl text-ink">Checkout</h1>

          <div className="mt-8 flex items-center gap-4">
            {STEPS.map((label, i) => (
              <div key={label} className="flex items-center gap-2">
                <span
                  className={`h-6 w-6 flex items-center justify-center text-[11px] border ${
                    i <= step ? "border-gold text-gold" : "border-ink/20 text-gray-soft"
                  }`}
                >
                  {i + 1}
                </span>
                <span className={`text-[11px] uppercase tracking-luxury ${i <= step ? "text-ink" : "text-gray-soft"}`}>
                  {label}
                </span>
                {i < STEPS.length - 1 && <span className="w-8 h-px bg-ink/15 ml-2" />}
              </div>
            ))}
          </div>

          <div className="mt-12 grid lg:grid-cols-[1fr_320px] gap-16">
            <div>
              {step === 0 && (
                <div className="space-y-5 max-w-md">
                  <Field label="Full Name" value={shipping.name} onChange={(v) => setShipping((s) => ({ ...s, name: v }))} />
                  <Field label="Email" type="email" value={shipping.email} onChange={(v) => setShipping((s) => ({ ...s, email: v }))} />
                  <Field label="Address" value={shipping.address} onChange={(v) => setShipping((s) => ({ ...s, address: v }))} />
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="City" value={shipping.city} onChange={(v) => setShipping((s) => ({ ...s, city: v }))} />
                    <Field label="Postal Code" value={shipping.postalCode} onChange={(v) => setShipping((s) => ({ ...s, postalCode: v }))} />
                  </div>
                  <Field label="Country" value={shipping.country} onChange={(v) => setShipping((s) => ({ ...s, country: v }))} />

                  <LuxuryButton
                    onClick={() => setStep(1)}
                    disabled={!shippingValid}
                    size="md"
                    className="mt-4 w-full"
                  >
                    Continue to Payment
                  </LuxuryButton>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5 max-w-md">
                  <p className="text-xs text-gray-soft border border-ink/10 p-4">
                    Demo checkout — no real payment is processed. Enter any values.
                  </p>
                  <Field label="Card Number" value={card.number} onChange={(v) => setCard((c) => ({ ...c, number: v }))} placeholder="4242 4242 4242 4242" />
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Expiry" value={card.expiry} onChange={(v) => setCard((c) => ({ ...c, expiry: v }))} placeholder="MM/YY" />
                    <Field label="CVC" value={card.cvc} onChange={(v) => setCard((c) => ({ ...c, cvc: v }))} placeholder="123" />
                  </div>

                  <div className="flex gap-4 mt-4">
                    <LuxuryButton onClick={() => setStep(0)} variant="ghost" size="md">Back</LuxuryButton>
                    <LuxuryButton onClick={() => setStep(2)} disabled={!cardValid} size="md" className="flex-1">
                      Review Order
                    </LuxuryButton>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="max-w-md space-y-8">
                  <div>
                    <h2 className="text-[11px] uppercase tracking-luxury text-gold mb-3">Shipping To</h2>
                    <p className="text-sm text-gray-soft leading-relaxed">
                      {shipping.name}<br />
                      {shipping.address}, {shipping.city} {shipping.postalCode}<br />
                      {shipping.country}<br />
                      {shipping.email}
                    </p>
                  </div>
                  <div>
                    <h2 className="text-[11px] uppercase tracking-luxury text-gold mb-3">Payment</h2>
                    <p className="text-sm text-gray-soft">Card ending in {card.number.slice(-4) || "----"}</p>
                  </div>

                  <div className="flex gap-4">
                    <LuxuryButton onClick={() => setStep(1)} variant="ghost" size="md">Back</LuxuryButton>
                    <LuxuryButton onClick={placeOrder} size="md" className="flex-1">
                      Place Order
                    </LuxuryButton>
                  </div>
                </div>
              )}
            </div>

            <div className="border border-ink/10 p-8 h-fit">
              <h2 className="text-[11px] uppercase tracking-luxury text-gold mb-6">Order Summary</h2>
              <div className="space-y-3">
                {items.map(({ product, quantity }) => (
                  <div key={product.id} className="flex justify-between text-sm text-gray-soft">
                    <span className="truncate pr-2">{product.name} × {quantity}</span>
                    <span className="text-ink shrink-0">{priceLabel(product.pricing.amount * quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="hairline my-6" />
              <div className="flex items-center justify-between">
                <span className="text-ink">Total</span>
                <span className="font-serif text-2xl text-champagne">{priceLabel(subtotal)}</span>
              </div>
              <Link
                href="/cart"
                className="mt-6 block text-center text-[11px] uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors"
              >
                Edit Cart
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-luxury text-gray-soft block mb-2">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent border border-ink/15 px-4 py-3 text-sm text-ink placeholder:text-gray-soft/50 focus:outline-none focus:border-gold/60"
      />
    </label>
  );
}
