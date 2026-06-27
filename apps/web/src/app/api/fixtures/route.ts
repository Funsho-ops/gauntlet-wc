import { NextRequest, NextResponse } from "next/server";

const TXLINE_BASE = "https://txline.txodds.com";

export async function GET(req: NextRequest) {
  const competitionId = req.nextUrl.searchParams.get("competitionId");
  const apiToken = process.env.TXLINE_API_TOKEN;
  const jwt = process.env.TXLINE_JWT;

  if (!apiToken || !jwt) {
    return NextResponse.json({ error: "TxLINE not configured" }, { status: 500 });
  }

  const url = new URL(`${TXLINE_BASE}/api/fixtures/snapshot`);
  if (competitionId) url.searchParams.set("competitionId", competitionId);

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${jwt}`,
      "X-Api-Token": apiToken,
    },
    next: { revalidate: 30 }, // cache 30s
  });

  if (!res.ok) {
    return NextResponse.json({ error: "TxLINE error" }, { status: res.status });
  }

  const data = await res.json();
  return NextResponse.json(data);
}
