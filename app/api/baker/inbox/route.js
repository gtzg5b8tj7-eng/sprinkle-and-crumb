import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ensureChatTables, sql } from "../../../../lib/db";

async function authorized() {
  const jar = await cookies();
  const token = jar.get("baker_session")?.value;
  return Boolean(process.env.BAKER_PASSWORD && token && token === process.env.BAKER_PASSWORD);
}

export async function GET() {
  if (!(await authorized())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    await ensureChatTables();
    const messages = await sql`
      SELECT id, conversation_id, sender, message, created_at
      FROM chat_messages ORDER BY id DESC LIMIT 500
    `;
    return NextResponse.json({ messages: messages.reverse() });
  } catch (error) {
    console.error("Baker inbox:", error);
    return NextResponse.json({ error: "Could not load inbox." }, { status: 500 });
  }
}
