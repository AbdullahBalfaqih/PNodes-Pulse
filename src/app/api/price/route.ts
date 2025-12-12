import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=xandeum&vs_currencies=usd&include_24hr_change=true",
      {
        headers: {
          'Accept': 'application/json',
        },
        next: {
          revalidate: 30, // Revalidate every 30 seconds
        }
      }
    );

    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to fetch price from CoinGecko' }, { status: res.status });
    }

    const data = await res.json();

    if (data && data.xandeum) {
      return NextResponse.json({
        price: data.xandeum.usd,
        change: data.xandeum.usd_24h_change,
      });
    } else {
      return NextResponse.json({ error: 'Price data not found for Xandeum' }, { status: 404 });
    }
  } catch (err) {
    console.error("API route /api/price error:", err);
    const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
    return NextResponse.json({ error: 'Internal Server Error', details: errorMessage }, { status: 500 });
  }
}
