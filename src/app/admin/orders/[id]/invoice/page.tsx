import { notFound } from "next/navigation";
import { getOrderDetail } from "@/lib/admin/orders";
import { priceLabel } from "@/lib/catalog";
import { PrintButton } from "@/components/admin/orders/print-button";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrderDetail(id);
  if (!order) notFound();

  return (
    <div className="bg-white text-obsidian print:bg-white rounded-lg print:rounded-none p-10 max-w-2xl mx-auto">
      <div className="flex items-start justify-between mb-10">
        <div>
          <h1 className="font-serif text-2xl">RAGO</h1>
          <p className="text-xs text-gray-500 mt-1">Luxury Watches</p>
        </div>
        <div className="text-right">
          <h2 className="text-lg font-medium">Invoice</h2>
          <p className="text-xs text-gray-500">{order.orderNumber}</p>
          <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-10 text-sm">
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">Bill To</p>
          <p>{order.shippingName}</p>
          <p>{order.shippingAddress}</p>
          <p>
            {order.shippingCity} {order.shippingPostalCode}
          </p>
          <p>{order.shippingCountry}</p>
          <p>{order.shippingEmail}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">Order Status</p>
          <p>{order.status}</p>
          {order.trackingNumber && <p className="text-xs text-gray-500 mt-1">Tracking: {order.trackingNumber}</p>}
        </div>
      </div>

      <table className="w-full text-sm mb-8">
        <thead>
          <tr className="border-b border-gray-300 text-left">
            <th className="pb-2 font-medium">Item</th>
            <th className="pb-2 font-medium text-right">Qty</th>
            <th className="pb-2 font-medium text-right">Price</th>
            <th className="pb-2 font-medium text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.id} className="border-b border-gray-100">
              <td className="py-2">{item.name}</td>
              <td className="py-2 text-right">{item.quantity}</td>
              <td className="py-2 text-right">{priceLabel(item.priceAmount)}</td>
              <td className="py-2 text-right">{priceLabel(item.priceAmount * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end">
        <div className="w-48 text-sm">
          <div className="flex justify-between py-1">
            <span className="text-gray-500">Subtotal</span>
            <span>{priceLabel(order.subtotalAmount)}</span>
          </div>
          <div className="flex justify-between py-2 border-t border-gray-300 mt-1 font-medium">
            <span>Total</span>
            <span>{priceLabel(order.subtotalAmount)}</span>
          </div>
        </div>
      </div>

      <PrintButton />
    </div>
  );
}
