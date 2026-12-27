"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import TopBar from "@/app/components/TopBar";
import RatingBadge from "@/app/components/RatingBadge";

type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

type RestaurantData = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

function Stars({ rating }: { rating: number }) {
  return (
    <span aria-label={`${rating} out of 5`} className="text-sm tracking-tight">
      <span className="text-star">{"★".repeat(rating)}</span>
      <span className="text-star-empty">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Avatar() {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-section text-muted">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.42 0-8 2.69-8 6v2h16v-2c0-3.31-3.58-6-8-6Z" />
      </svg>
    </div>
  );
}

function ReviewCard({
  review,
  highlighted = false,
}: {
  review: Review;
  highlighted?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border bg-card p-4 ${
        highlighted ? "border-brand/30 shadow-sm" : "border-border"
      }`}
    >
      <div className="flex items-start gap-3">
        <Avatar />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-semibold leading-tight">A Diner</p>
              <p className="text-xs text-faint">Dined at Ludhiana Burrito</p>
            </div>
            <RatingBadge rating={review.rating} size="sm" />
          </div>
          <p className="mt-2.5 text-[15px] leading-relaxed text-ink">
            {review.comment}
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs text-faint">
            <Stars rating={review.rating} />
            <span>·</span>
            <span>{formatDate(review.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RestaurantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [data, setData] = useState<RestaurantData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/restaurants/${id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Could not load this restaurant.");
        return res.json();
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) {
    return (
      <>
        <TopBar />
        <main className="mx-auto max-w-3xl px-5 py-24 text-center text-muted">
          {error}
        </main>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <TopBar />
        <main className="mx-auto max-w-3xl px-5 py-24 text-center text-muted">
          Loading…
        </main>
      </>
    );
  }

  return (
    <>
      <TopBar />

      {/* Hero */}
      <section className="bg-card">
        <div className="mx-auto max-w-3xl px-5 pt-8 pb-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">
                {data.name}
              </h1>
              <p className="mt-1.5 text-muted">{data.cuisine}</p>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-faint">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
                </svg>
                {data.area}
              </p>
            </div>

            {data.averageRating !== null && (
              <div className="flex flex-col items-end gap-1">
                <RatingBadge rating={data.averageRating} size="lg" />
                <span className="text-xs text-faint">
                  {data.totalReviews} review{data.totalReviews === 1 ? "" : "s"}
                </span>
              </div>
            )}
          </div>

          <Link
            href={`/review/${id}`}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-dark"
          >
            <span className="text-base leading-none">★</span>
            Rate this place
          </Link>
        </div>
      </section>

      {/* Reviews */}
      <main className="mx-auto max-w-3xl px-5 py-6">
        <h2 className="mb-4 text-lg font-bold">
          Reviews{" "}
          <span className="font-normal text-faint">({data.totalReviews})</span>
        </h2>

        {data.totalReviews === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <p className="text-muted">No reviews yet.</p>
            <Link
              href={`/review/${id}`}
              className="mt-4 inline-block rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
            >
              Be the first to review
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {data.latestReview && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-brand">
                  Latest review
                </p>
                <ReviewCard review={data.latestReview} highlighted />
              </div>
            )}
            {data.reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
