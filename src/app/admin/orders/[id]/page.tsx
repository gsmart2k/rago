import { notFound } from "next/navigation";
import { OrderDetail } from "@/components/admin/orders/order-detail";
import { getOrderDetail } from "@/lib/admin/orders";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrderDetail(id);
  if (!order) notFound();

  return (
    <OrderDetail
      order={{
        ...order,
        createdAt: order.createdAt.toISOString(),
        items: order.items.map((item) => ({
          ...item,
          product: item.product ? { slug: item.product.slug } : null,
        })),
      }}
    />
  );
}
