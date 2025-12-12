import { NextResponse } from 'next/server';
import { getActivityLog } from '@/lib/gov-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const activity = getActivityLog();
    return NextResponse.json(activity);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch activity log' }, { status: 500 });
  }
}
