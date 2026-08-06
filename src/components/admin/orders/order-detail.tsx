"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Printer } from "lucide-react";
import { StatusBadge } from "@/components/admin/ui/status-badge";
import { ConfirmDialog } from "@/components/admin/ui/confirm-dialog";
import { Modal } from "@/components/admin/ui/modal";
import { Field, TextInput, Select, TextArea, PrimaryButton, SecondaryButton, DangerButton } from "@/components/admin/ui/form-fields";
import { priceLabel } from "@/lib/catalog";
import { updateOrderStatus, setTrackingNumber, cancelOrder, refundOrder } from "@/app/admin/orders/actions";

interface OrderDetailProps {
  order: {
    id: string;
    orderNumber: string;
    status: string;
    subtotalAmount: number;
    trackingNumber: string | null;
    refundedAmount: number | null;
    refundReason: string | null;
    shippingName: string;
    shippingEmail: string;
    shippingAddress: string;
    shippingCity: string;
    shippingPostalCode: string;
    shippingCountry: string;
    createdAt: string;
    user: { id: string; name: string | null; email: string } | null;
    items: { id: string; name: string; quantity: number; priceAmount: number; product: { slug: string } | null }[];
  };
}

const paymentStatusFor = (status: string) =>
  status === "PENDING" ? "Unpaid" : status === "CANCELLED" ? "Cancelled" : status === "REFUNDED" ? "Refunded" : "Paid";

export function OrderDetail({ order }: OrderDetailProps) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [refunding, setRefunding] = useState(false);
  const [trackingDraft, setTrackingDraft] = useState(order.trackingNumber ?? "");
  const [savingTracking, setSavingTracking] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl text-ink">{order.orderNumber}</h1>
          <p className="text-sm text-gray-soft mt-1">Placed {new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/orders/${order.id}/invoice`}
            target="_blank"
            className="flex items-center gap-2 px-4 py-2 text-sm rounded-md border border-ink/15 text-ink hover:bg-ink/5 transition-colors"
          >
            <Printer className="h-4 w-4" />
            Print Invoice
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <div className="border border-ink/10 rounded-lg bg-obsidian-soft p-5">
            <h2 className="text-sm font-medium text-ink mb-4">Items</h2>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  {item.product ? (
                    <Link href={`/admin/products/${item.product.slug}`} className="text-ink hover:text-gold transition-colors">
                      {item.name}
                    </Link>
                  ) : (
                    <span className="text-ink">{item.name}</span>
                  )}
                  <span className="text-gray-soft">
                    {item.quantity} × {priceLabel(item.priceAmount)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-ink/10 mt-4 pt-4 flex items-center justify-between">
              <span className="text-sm text-ink">Total</span>
              <span className="font-serif text-xl text-champagne">{priceLabel(order.subtotalAmount)}</span>
            </div>
          </div>

          <div className="border border-ink/10 rounded-lg bg-obsidian-soft p-5">
            <h2 className="text-sm font-medium text-ink mb-4">Shipping</h2>
            <p className="text-sm text-gray-soft leading-relaxed">
              {order.shippingName}
              <br />
              {order.shippingAddress}, {order.shippingCity} {order.shippingPostalCode}
              <br />
              {order.shippingCountry}
              <br />
              {order.shippingEmail}
            </p>
            <div className="mt-4 flex items-end gap-3">
              <Field label="Tracking Number">
                <TextInput value={trackingDraft} onChange={(e) => setTrackingDraft(e.target.value)} />
              </Field>
              <SecondaryButton
                type="button"
                disabled={savingTracking}
                onClick={async () => {
                  setSavingTracking(true);
                  await setTrackingNumber(order.id, trackingDraft);
                  toast.success("Tracking updated");
                  setSavingTracking(false);
                }}
              >
                Save
              </SecondaryButton>
            </div>
          </div>

          {order.refundedAmount !== null && (
            <div className="border border-red-400/20 rounded-lg bg-red-400/5 p-5">
              <h2 className="text-sm font-medium text-red-400 mb-2">Refunded</h2>
              <p className="text-sm text-gray-soft">
                {priceLabel(order.refundedAmount)} — {order.refundReason}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="border border-ink/10 rounded-lg bg-obsidian-soft p-5 space-y-4">
            <h2 className="text-sm font-medium text-ink">Status</h2>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-soft">Order Status</span>
              <StatusBadge status={order.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-soft">Payment Status</span>
              <span className="text-xs text-ink">{paymentStatusFor(order.status)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-soft">Shipping Status</span>
              <span className="text-xs text-ink">{order.trackingNumber ? "Shipped" : "Not Shipped"}</span>
            </div>

            <Field label="Update Status">
              <Select
                value={order.status}
                disabled={order.status === "CANCELLED" || order.status === "REFUNDED"}
                onChange={async (e) => {
                  await updateOrderStatus(order.id, e.target.value as "PENDING" | "PAID" | "FULFILLED" | "CANCELLED");
                  toast.success("Order status updated");
                }}
              >
                <option value="PENDING">Pending</option>
                <option value="PAID">Paid</option>
                <option value="FULFILLED">Fulfilled</option>
                <option value="CANCELLED">Cancelled</option>
              </Select>
            </Field>

            <div className="flex flex-col gap-2 pt-2">
              <SecondaryButton type="button" onClick={() => setRefunding(true)} disabled={order.status === "REFUNDED"}>
                Issue Refund
              </SecondaryButton>
              <DangerButton
                type="button"
                onClick={() => setConfirmCancel(true)}
                disabled={order.status === "CANCELLED" || order.status === "REFUNDED"}
              >
                Cancel Order
              </DangerButton>
            </div>
          </div>

          <div className="border border-ink/10 rounded-lg bg-obsidian-soft p-5">
            <h2 className="text-sm font-medium text-ink mb-3">Customer</h2>
            {order.user ? (
              <Link href={`/admin/customers/${order.user.id}`} className="text-sm text-ink hover:text-gold transition-colors">
                {order.user.name ?? order.user.email}
              </Link>
            ) : (
              <p className="text-sm text-gray-soft">Guest checkout</p>
            )}
          </div>
        </div>
      </div>

      {confirmCancel && (
        <ConfirmDialog
          title="Cancel this order?"
          description="The customer will need to be notified separately — this only updates the order status."
          confirmLabel="Cancel Order"
          danger
          onClose={() => setConfirmCancel(false)}
          onConfirm={async () => {
            await cancelOrder(order.id);
            toast.success("Order cancelled");
            setConfirmCancel(false);
          }}
        />
      )}

      {refunding && (
        <RefundModal orderId={order.id} maxAmount={order.subtotalAmount} onClose={() => setRefunding(false)} />
      )}
    </div>
  );
}

function RefundModal({ orderId, maxAmount, onClose }: { orderId: string; maxAmount: number; onClose: () => void }) {
  const [amount, setAmount] = useState(maxAmount);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  return (
    <Modal title="Issue Refund" description="Placeholder — no payment provider is connected yet; this records the refund on the order." onClose={onClose} size="sm">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setSaving(true);
          await refundOrder(orderId, amount, reason || "Refund issued");
          toast.success("Refund recorded");
          setSaving(false);
          onClose();
        }}
        className="space-y-4"
      >
        <Field label="Refund Amount (USD)">
          <TextInput type="number" min={0} max={maxAmount} value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
        </Field>
        <Field label="Reason">
          <TextArea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <SecondaryButton type="button" onClick={onClose}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Processing…" : "Confirm Refund"}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
