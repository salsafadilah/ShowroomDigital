import { NextResponse } from 'next/server';
import { getOrders, getReviews, getUsers } from '@/lib/db';

function normalizeName(value: string | undefined): string {
  return (value || '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function GET() {
  try {
    const salesUsers = getUsers().filter((user) => user.role === 'Sales');
    const orders = getOrders().filter((order) => order.status === 'Selesai');
    const reviews = getReviews();

    const agents = salesUsers.map((user) => {
      const userOrders = orders.filter((order) =>
        order.idSales
          ? order.idSales === user.id
          : normalizeName(order.salesHandler) === normalizeName(user.nama)
      );
      const userReviews = reviews.filter(
        (review) => normalizeName(review.salesHandler) === normalizeName(user.nama)
      );
      const ratingTotal = userReviews.reduce((sum, review) => sum + (review.rating || 0), 0);

      const brandCounts = new Map<string, number>();
      for (const order of userOrders) {
        const brand = order.mobilMerek || '';
        if (!brand) continue;
        brandCounts.set(brand, (brandCounts.get(brand) || 0) + 1);
      }
      const merekFavorit =
        Array.from(brandCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '';

      return {
        id: user.id,
        nama: user.nama,
        avatar: user.avatar,
        unitClosing: userOrders.length,
        averageRating:
          userReviews.length > 0
            ? Math.round((ratingTotal / userReviews.length) * 10) / 10
            : 0,
        totalReviews: userReviews.length,
        merekFavorit,
      };
    });

    agents.sort(
      (a, b) =>
        b.averageRating - a.averageRating ||
        b.unitClosing - a.unitClosing ||
        a.nama.localeCompare(b.nama)
    );

    return NextResponse.json({ success: true, data: agents });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}