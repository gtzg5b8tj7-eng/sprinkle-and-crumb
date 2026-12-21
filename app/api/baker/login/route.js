import { NextResponse } from "next/server";

export async function POST(request) {
  const { password } = await request.json();
  if (!process.env.BAKER_PASSWORD || password !== process.env.BAKER_PASSWORD) {
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set("baker_session", process.env.BAKER_PASSWORD, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "strict", path: "/", maxAge: 60 * 60 * 24 * 7
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set("baker_session", "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
