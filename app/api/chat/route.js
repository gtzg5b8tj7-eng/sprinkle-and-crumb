import { NextResponse } from "next/server";
import { ensureChatTables, sql } from "../../../lib/db";

export const runtime = "nodejs";

async function notifyBaker(message, conversationId) {
  try {
    const topic = process.env.NTFY_TOPIC || "sprinkle-crumb-baker-alerts-2026";
    await fetch(`https://ntfy.sh/${topic}`, {
      method: "POST",
      headers: {
        "Title": "New Sprinkle & Crumb message",
        "Priority": "high",
        "Tags": "cake,speech_balloon"
      },
      body: `Customer: ${message}\n\nOpen inbox: https://sprinklecrumb.vercel.app/baker`
    });
  } catch (err) {
    console.error("Notification failed:", err);
  }
}

export async function GET(request) {
  try {
    await ensureChatTables();
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get("conversationId") || "";
    if (!/^[a-zA-Z0-9-]{10,80}$/.test(conversationId)) {
      return NextResponse.json({ error: "Invalid conversation." }, { status: 400 });
    }
    const messages = await sql`
      SELECT id, conversation_id, sender, message, created_at
      FROM chat_messages WHERE conversation_id = ${conversationId}
      ORDER BY id ASC LIMIT 300
    `;
    return NextResponse.json({ messages });
  } catch (error) {
    console.error("Chat GET:", error);
    return NextResponse.json({ error: "Chat is not configured yet. Check the Neon database setup." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await ensureChatTables();
    const body = await request.json();
    const conversationId = String(body.conversationId || "");
    const message = String(body.message || "").trim();
    if (!/^[a-zA-Z0-9-]{10,80}$/.test(conversationId)) {
      return NextResponse.json({ error: "Invalid conversation." }, { status: 400 });
    }
    if (!message || message.length > 1500) {
      return NextResponse.json({ error: "Messages must be between 1 and 1500 characters." }, { status: 400 });
    }
    const [saved] = await sql`
      INSERT INTO chat_messages (conversation_id, sender, message)
      VALUES (${conversationId}, 'customer', ${message})
      RETURNING id, conversation_id, sender, message, created_at
    `;

    // Notify the baker (fire-and-forget)
    notifyBaker(message, conversationId);

    return NextResponse.json({ message: saved });
  } catch (error) {
    console.error("Chat POST:", error);
    return NextResponse.json({ error: "Could not save message. Please try again later." }, { status: 500 });
  }
}
