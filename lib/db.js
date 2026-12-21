import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing. Add your Neon connection string to Vercel environment variables.");
}

export const sql = neon(process.env.DATABASE_URL);

export async function ensureChatTables() {
  await sql`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id BIGSERIAL PRIMARY KEY,
      conversation_id VARCHAR(80) NOT NULL,
      sender VARCHAR(20) NOT NULL CHECK (sender IN ('customer', 'baker')),
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS chat_messages_conversation_idx ON chat_messages (conversation_id, id)`;
}
