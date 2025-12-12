import { NextResponse } from "next/server";

export async function GET() {
  try {
    const res = await fetch("https://heidelberg.xandeum.network/api/pods", {
      method: "GET",
      headers: {
        "Accept": "application/json",
        "User-Agent": "Xandeum-Dashboard/1.0",
      },
    });

    const text = await res.text();

    return NextResponse.json({
      status: res.status,
      ok: res.ok,
      raw: text,
    });
  } catch (e: any) {
    return NextResponse.json({
      error: e.message,
    });
  }
}
