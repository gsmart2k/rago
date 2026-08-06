"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Check, X, Trash2, Star, Reply } from "lucide-react";
import { StatusBadge } from "@/components/admin/ui/status-badge";
import { Modal } from "@/components/admin/ui/modal";
import { ConfirmDialog } from "@/components/admin/ui/confirm-dialog";
import { TextArea, PrimaryButton, SecondaryButton } from "@/components/admin/ui/form-fields";
import { setReviewStatus, deleteReview, setReviewFeatured, replyToReview } from "@/app/admin/reviews/actions";

interface ReviewRow {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  status: string;
  featured: boolean;
  verified: boolean;
  adminReply: string | null;
  createdAt: string;
  product: { id: string; name: string };
}

export function ReviewsTable({ reviews }: { reviews: ReviewRow[] }) {
  const [deleting, setDeleting] = useState<ReviewRow | null>(null);
  const [replying, setReplying] = useState<ReviewRow | null>(null);

  return (
    <div>
      <ul className="divide-y divide-ink/5">
        {reviews.map((review) => (
          <li key={review.id} className="px-4 py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link href={`/admin/products/${review.product.id}`} className="text-sm text-ink hover:text-gold transition-colors">
                    {review.product.name}
                  </Link>
                  <StatusBadge status={review.status} />
                  {review.featured && <span className="text-[10px] uppercase tracking-wide text-gold">Featured</span>}
                </div>
                <p className="text-xs text-gray-soft mt-1">
                  {review.author} · {"★".repeat(review.rating)} · {new Date(review.createdAt).toLocaleDateString()}
                </p>
                <p className="text-sm text-ink mt-2">{review.title}</p>
                <p className="text-sm text-gray-soft mt-1">{review.body}</p>
                {review.adminReply && (
                  <div className="mt-2 border-l-2 border-gold/40 pl-3">
                    <p className="text-xs text-gold">RAGO Reply</p>
                    <p className="text-xs text-gray-soft mt-0.5">{review.adminReply}</p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {review.status !== "APPROVED" && (
                  <IconButton
                    title="Approve"
                    onClick={async () => {
                      await setReviewStatus(review.id, "APPROVED");
                      toast.success("Review approved");
                    }}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </IconButton>
                )}
                {review.status !== "REJECTED" && (
                  <IconButton
                    title="Reject"
                    onClick={async () => {
                      await setReviewStatus(review.id, "REJECTED");
                      toast.success("Review rejected");
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </IconButton>
                )}
                <IconButton
                  title={review.featured ? "Unfeature" : "Feature"}
                  active={review.featured}
                  onClick={async () => {
                    await setReviewFeatured(review.id, !review.featured);
                    toast.success("Updated");
                  }}
                >
                  <Star className="h-3.5 w-3.5" />
                </IconButton>
                <IconButton title="Reply" onClick={() => setReplying(review)}>
                  <Reply className="h-3.5 w-3.5" />
                </IconButton>
                <IconButton title="Delete" danger onClick={() => setDeleting(review)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </IconButton>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {deleting && (
        <ConfirmDialog
          title="Delete this review?"
          description="This can't be undone."
          confirmLabel="Delete"
          danger
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await deleteReview(deleting.id);
            toast.success("Review deleted");
            setDeleting(null);
          }}
        />
      )}

      {replying && <ReplyModal review={replying} onClose={() => setReplying(null)} />}
    </div>
  );
}

function IconButton({
  children,
  title,
  onClick,
  danger,
  active,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  danger?: boolean;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`p-1.5 rounded transition-colors ${
        active
          ? "text-gold bg-gold/10"
          : danger
          ? "text-gray-soft hover:text-red-400 hover:bg-red-400/10"
          : "text-gray-soft hover:text-ink hover:bg-ink/5"
      }`}
    >
      {children}
    </button>
  );
}

function ReplyModal({ review, onClose }: { review: ReviewRow; onClose: () => void }) {
  const [reply, setReply] = useState(review.adminReply ?? "");
  const [saving, setSaving] = useState(false);

  return (
    <Modal title={`Reply to ${review.author}`} description={review.title} onClose={onClose} size="sm">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setSaving(true);
          await replyToReview(review.id, reply);
          toast.success("Reply saved");
          setSaving(false);
          onClose();
        }}
        className="space-y-4"
      >
        <TextArea rows={4} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write RAGO's response…" />
        <div className="flex justify-end gap-3">
          <SecondaryButton type="button" onClick={onClose}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save Reply"}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
