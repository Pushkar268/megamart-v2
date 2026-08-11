import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const COOKIE_NAME = "mm_session";
const MAX_AGE = 60 * 60 * 8; // 8 hours

export async function POST(request: Request) {
  const { token } = (await request.json()) as { token: string };

  if (!token) {
    return NextResponse.json({ error: "No token provided" }, { status: 400 });
  }

  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  cookies().delete(COOKIE_NAME);
  return NextResponse.json({ ok: true });
}
