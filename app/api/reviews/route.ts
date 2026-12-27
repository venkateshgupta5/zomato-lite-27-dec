// POST /api/reviews — save one review.
// This is the "kitchen". It never trusts the frontend: it re-checks everything,
// because anyone can POST here directly without ever opening our app.
import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Body must be valid JSON.' }, { status: 400 });
  }

  const { restaurantId, rating, comment } = (body ?? {}) as {
    restaurantId?: unknown;
    rating?: unknown;
    comment?: unknown;
  };

  // Check 1: rating is an integer from 1 to 5.
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: 'Rating must be a whole number between 1 and 5.' },
      { status: 400 },
    );
  }

  // Check 2: comment is a non-empty string after trimming.
  if (typeof comment !== 'string' || comment.trim().length === 0) {
    return NextResponse.json({ error: 'Comment cannot be empty.' }, { status: 400 });
  }

  // Check 3: restaurantId refers to a restaurant that actually exists (DB lookup).
  if (typeof restaurantId !== 'number' || !Number.isInteger(restaurantId)) {
    return NextResponse.json({ error: 'A valid restaurant is required.' }, { status: 400 });
  }
  const found = await sql`SELECT id FROM restaurants WHERE id = ${restaurantId}`;
  if (found.length === 0) {
    return NextResponse.json({ error: 'That restaurant does not exist.' }, { status: 400 });
  }

  // All checks pass. Insert exactly one row.
  const inserted = await sql`
    INSERT INTO reviews (restaurant_id, rating, comment)
    VALUES (${restaurantId}, ${rating}, ${comment.trim()})
    RETURNING id
  `;

  return NextResponse.json({ success: true, reviewId: inserted[0].id }, { status: 201 });
}
