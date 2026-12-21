"use client";

import { useEffect, useState } from "react";

export default function BakerInbox() {
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState("");
  const [reply, setReply] = useState("");
  const [status, setStatus] = useState("");

  async function login(e) {
    e.preventDefault();
    const res = await fetch("/api/baker/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password })
    });
    const data = await res.json();
    if (!res.ok) return setStatus(data.error || "Login failed.");
    setLoggedIn(true);
    setStatus("");
  }

  async function loadInbox() {
    const res = await fetch("/api/baker/inbox");
    if (res.status === 401) { setLoggedIn(false); return; }
    const data = await res.json();
    if (res.ok) setMessages(data.messages || []);
    else setStatus(data.error || "Could not load inbox.");
  }

  useEffect(() => {
    if (!loggedIn) return;
    loadInbox();
    const timer = setInterval(loadInbox, 4000);
    return () => clearInterval(timer);
  }, [loggedIn]);

  const conversations = [...new Set(messages.map(m => m.conversation_id))];
  const currentMessages = messages.filter(m => m.conversation_id === selected);

  async function sendReply(e) {
    e.preventDefault();
    if (!reply.trim() || !selected) return;
    const res = await fetch("/api/baker/reply", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: selected, message: reply.trim() })
    });
    const data = await res.json();
    if (!res.ok) return setStatus(data.error || "Could not send reply.");
    setReply("");
    setStatus("Reply sent.");
    loadInbox();
  }

  async function logout() {
    await fetch("/api/baker/login", { method: "DELETE" });
    setLoggedIn(false);
    setMessages([]);
    setSelected("");
  }

  if (!loggedIn) return (
    <main className="baker-login">
      <form className="baker-login-card" onSubmit={login}>
        <p className="eyebrow">SPRINKLE & CRUMB</p>
        <h1>Baker inbox</h1>
        <p className="muted">Sign in to read and reply to customer messages.</p>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Baker password" required />
        <button className="baker-button">Sign in</button>
        <p className="baker-status">{status}</p>
        <a href="/">← Back to website</a>
      </form>
    </main>
  );

  return (
    <main className="inbox-page">
      <header className="inbox-header">
        <div><p className="eyebrow">SPRINKLE & CRUMB</p><h1>Baker inbox</h1></div>
        <button className="logout-button" onClick={logout}>Log out</button>
      </header>
      <div className="inbox-layout">
        <aside className="conversation-list">
          <h2>Conversations ({conversations.length})</h2>
          {conversations.length === 0 && <p className="muted">No customer messages yet.</p>}
          {conversations.map(id => {
            const last = messages.filter(m => m.conversation_id === id).slice(-1)[0];
            return <button key={id} className={`conversation-button ${selected === id ? "active" : ""}`} onClick={() => setSelected(id)}>
              <strong>Customer conversation</strong><span>{last?.message}</span>
              <small>{last ? new Date(last.created_at).toLocaleString() : ""}</small>
            </button>;
          })}
        </aside>
        <section className="inbox-chat">
          {!selected ? <div className="inbox-empty">Choose a conversation to read and reply.</div> : <>
            <div className="inbox-thread">
              {currentMessages.map(m => <div key={m.id} className={`thread-message ${m.sender}`}>
                <b>{m.sender === "customer" ? "Customer" : "You"}</b><p>{m.message}</p>
                <time>{new Date(m.created_at).toLocaleString()}</time>
              </div>)}
            </div>
            <form className="reply-form" onSubmit={sendReply}>
              <input value={reply} onChange={e => setReply(e.target.value)} placeholder="Write a reply…" maxLength={1500} />
              <button className="baker-button">Send reply</button>
            </form>
          </>}
          <p className="baker-status">{status}</p>
        </section>
      </div>
    </main>
  );
}
