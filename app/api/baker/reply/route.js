import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ensureChatTables, sql } from "../../../../lib/db";

export async function POST(request) {
  const jar = await cookies();
  const token = jar.get("baker_session")?.value;
  if (!process.env.BAKER_PASSWORD || token !== process.env.BAKER_PASSWORD) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  try {
    await ensureChatTables();
    const { conversationId, message } = await request.json();
    const id = String(conversationId || "");
    const text = String(message || "").trim();
    if (!/^[a-zA-Z0-9-]{10,80}$/.test(id) || !text || text.length > 1500) {
      return NextResponse.json({ error: "Invalid reply." }, { status: 400 });
    }
    const [saved] = await sql`
      INSERT INTO chat_messages (conversation_id, sender, message)
      VALUES (${id}, 'baker', ${text})
      RETURNING id, conversation_id, sender, message, created_at
    `;
    return NextResponse.json({ message: saved });
  } catch (error) {
    console.error("Baker reply:", error);
    return NextResponse.json({ error: "Could not send reply." }, { status: 500 });
  }
}
