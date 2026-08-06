import { Star } from "lucide-react";
import { TableToolbar, FilterSelect } from "@/components/admin/ui/table-toolbar";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { Pagination } from "@/components/admin/ui/pagination";
import { ReviewsTable } from "@/components/admin/reviews/reviews-table";
import { listReviews } from "@/lib/admin/reviews";

export const metadata = { title: "Reviews — RAGO Admin" };

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function AdminReviewsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = params.page ? Number(params.page) : 1;
  const { reviews, total, totalPages } = await listReviews({ q: params.q, status: params.status, page });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-ink">Reviews</h1>
        <p className="text-sm text-gray-soft mt-1">{total} total</p>
      </div>

      <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
        <TableToolbar
          searchPlaceholder="Search reviews…"
          defaultQuery={params.q}
          filters={
            <FilterSelect
              paramKey="status"
              label="All Statuses"
              value={params.status}
              options={[
                { label: "Pending", value: "PENDING" },
                { label: "Approved", value: "APPROVED" },
                { label: "Rejected", value: "REJECTED" },
              ]}
            />
          }
        />

        {reviews.length === 0 ? (
          <EmptyState icon={Star} title="No reviews found" />
        ) : (
          <>
            <ReviewsTable
              reviews={reviews.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))}
            />
            <Pagination page={page} totalPages={totalPages} basePath="/admin/reviews" searchParams={params} />
          </>
        )}
      </div>
    </div>
  );
}
