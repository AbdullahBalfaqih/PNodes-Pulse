import { NextResponse } from "next/server";
import { HEALTH_CACHE, PNODES, pollAll } from "@/lib/pnodeHealth";

// Ensure polling starts only once on the server
let isPollerStarted = false;
if(!isPollerStarted){
  pollAll(); // Run first poll immediately
  isPollerStarted = true;
}

export const dynamic = 'force-dynamic';

export function GET() {
  const list = PNODES.map(n => HEALTH_CACHE[n.id] || {
    id: n.id,
    reachable: false,
    healthScore: 0,
    timestamp: Date.now()
  });
  return NextResponse.json(list);
}
