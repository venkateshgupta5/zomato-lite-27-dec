// GET /api/restaurants/[id] — everything the restaurant page needs, in one shape.
// averageRating, totalReviews and latestReview are COMPUTED here, fresh, every
// request. None of them is stored in the database.
import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const restaurantId = Number(id);

  if (!Number.isInteger(restaurantId)) {
    return NextResponse.json({ error: 'Invalid restaurant id.' }, { status: 404 });
  }

  const restaurants = await sql`
    SELECT id, name, cuisine, area FROM restaurants WHERE id = ${restaurantId}
  `;
  if (restaurants.length === 0) {
    return NextResponse.json({ error: 'Restaurant not found.' }, { status: 404 });
  }
  const restaurant = restaurants[0];

  // Computed answers — the entire intelligence of this product.
  const stats = await sql`
    SELECT
      ROUND(AVG(rating), 1) AS average_rating,
      COUNT(*)              AS total_reviews
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
  `;
  const totalReviews = Number(stats[0].total_reviews);
  const averageRating = stats[0].average_rating === null ? null : Number(stats[0].average_rating);

  // Newest first. The first row is the "latest"; the rest are the older list.
  const allReviews = await sql`
    SELECT id, rating, comment, created_at
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
    ORDER BY created_at DESC
  `;

  const shape = (r: (typeof allReviews)[number]) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.created_at,
  });

  // "What happens when there is nothing yet": averageRating null, 0 reviews,
  // no latest review, empty older-reviews list. We decide this explicitly here
  // rather than letting the UI stumble into undefined values.
  const latestReview = allReviews.length > 0 ? shape(allReviews[0]) : null;
  const reviews = allReviews.slice(1).map(shape); // everything except the latest

  return NextResponse.json({
    name: restaurant.name,
    cuisine: restaurant.cuisine,
    area: restaurant.area,
    averageRating,
    totalReviews,
    latestReview,
    reviews,
  });
}
