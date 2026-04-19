import { NextResponse } from "next/server";

function notImplemented(platform: string) {
  return NextResponse.json({
    ok: false,
    platform,
    message: `${platform} publishing API is reserved for future integration in this MVP.`,
  });
}

export async function POST() {
  return notImplemented("instagram");
}
