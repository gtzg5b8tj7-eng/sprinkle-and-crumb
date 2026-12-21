"use client";

import { useEffect, useState } from "react";

const products = [
  ["Brownies", "🍫", "Rich, fudgy favorites"],
  ["Dot Cake", "🎂", "A colorful celebration treat"],
  ["Cupcakes", "🧁", "Little treats, lots of joy"],
  ["Cake Pops", "🍭", "Bite-sized and fun"],
  ["Dessert Cups", "🍨", "Layers of something sweet"],
  ["Cakes", "🍰", "Made for your special moments"],
];

function ChatBox() {
  const [conversationId, setConversationId] = useState("");
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("Connecting to chat…");

  useEffect(() => {
    let id = localStorage.getItem("sc-conversation-id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("sc-conversation-id", id);
    }
    setConversationId(id);
  }, []);

  useEffect(() => {
    if (!conversationId) return;
    let active = true;
    async function refresh() {
      try {
        const res = await fetch(`/api/chat?conversationId=${encodeURIComponent(conversationId)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Chat is unavailable.");
        if (active) {
          setMessages(data.messages || []);
          setStatus("Messages are saved. The baker can reply here.");
        }
      } catch (e) {
        if (active) setStatus(e.message);
      }
    }
    refresh();
    const timer = setInterval(refresh, 5000);
    return () => { active = false; clearInterval(timer); };
  }, [conversationId]);

  async function send(e) {
    e.preventDefault();
    const message = draft.trim();
    if (!message || !conversationId || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, message })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send message.");
      setDraft("");
      setMessages(old => [...old, data.message]);
      setStatus("Sent! The baker can reply in this chat.");
    } catch (e) {
      setStatus(e.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="chat-card" id="chat">
      <div className="chat-heading">
        <div>
          <p className="eyebrow">LET’S TALK TREATS</p>
          <h2>Chat with the baker</h2>
          <p className="muted">Ask about flavors, custom orders, availability, or pricing.</p>
        </div>
        <span className="chat-sparkle">✦</span>
      </div>
      <div className="chat-window" aria-live="polite">
        {messages.length === 0 ? (
          <div className="empty-chat">
            <span className="empty-icon">💬</span>
            <strong>What can we bake for you?</strong>
            <span>Send a message to start your conversation.</span>
          </div>
        ) : messages.map(m => (
          <div className={`message-row ${m.sender === "customer" ? "customer" : "baker"}`} key={m.id}>
            <div className="message-bubble">
              <span className="message-sender">{m.sender === "customer" ? "You" : "Sprinkle & Crumb"}</span>
              <p>{m.message}</p>
              <time>{new Date(m.created_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</time>
            </div>
          </div>
        ))}
      </div>
      <form className="chat-form" onSubmit={send}>
        <input aria-label="Your message" value={draft} onChange={e => setDraft(e.target.value)} placeholder="Type your message…" maxLength={1500} />
        <button type="submit" disabled={!draft.trim() || sending}>{sending ? "Sending…" : "Send ↗"}</button>
      </form>
      <p className="chat-status">{status}</p>
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <div className="announcement"><span>✦</span> HOMEMADE WITH LOVE · ALWAYS 100% EGGLESS <span>✦</span></div>
      <header className="hero">
        <div className="hero-inner">
          <div className="brand-mark">S<span>✦</span>C</div>
          <p className="eyebrow hero-eyebrow">A LITTLE SOMETHING SWEET</p>
          <h1>Sprinkle <span>&</span> Crumb</h1>
          <p className="hero-copy">Supporting a baking passion, one sweet treat at a time.</p>
          <div className="eggless-pill"><span>✿</span> 100% EGGLESS <span>✿</span></div>
          <a className="primary-button" href="#menu">Explore the menu <span>↓</span></a>
          <div className="hero-doodles" aria-hidden="true"><span>✳</span><span>·</span><span>✦</span><span>·</span><span>✳</span></div>
        </div>
      </header>

      <section className="section menu-section" id="menu">
        <div className="section-heading">
          <p className="eyebrow">FRESHLY MADE, JUST FOR YOU</p>
          <h2>A menu full of <span>happy</span></h2>
          <p className="muted">Have something else in mind? Chat with the baker about a custom treat.</p>
        </div>
        <div className="product-grid">
          {products.map(([name, icon, detail], i) => (
            <article className="product-card" key={name}>
              <div className={`product-icon icon-${i}`}>{icon}</div>
              <div><h3>{name}</h3><p>{detail}</p></div>
              <a href="#chat" className="ask-link" aria-label={`Ask about ${name}`}>Ask ↗</a>
            </article>
          ))}
        </div>
        <p className="menu-note">Every order is made with care. Message us for sizes, flavors, pricing, and availability.</p>
      </section>

      <section className="order-strip">
        <div className="order-copy">
          <p className="eyebrow">MADE FOR YOUR MOMENTS</p>
          <h2>Something sweet<br/>is just a message away.</h2>
          <p>Delivery or pickup — just ask!</p>
          <p>Pay with <strong>cash or Zelle</strong>.</p>
          <div className="order-actions">
            <a className="primary-button" href="#chat">Chat to order <span>↗</span></a>
            <a className="text-button" href="sms:+18474458448">Text to order</a>
          </div>
        </div>
        <div className="order-art" aria-hidden="true">
          <div className="cake-plate"></div>
          <div className="cake"><div className="cake-top"></div><div className="cake-body"><i></i><i></i><i></i></div><div className="cake-drip"></div></div>
          <span className="sprinkle s1">✦</span><span className="sprinkle s2">●</span><span className="sprinkle s3">✿</span>
        </div>
      </section>

      <section className="section chat-section"><ChatBox /></section>

      <footer>
        <div className="footer-brand">Sprinkle <span>&</span> Crumb</div>
        <p>Made with a little extra sweetness. <span>♥</span></p>
        <a href="sms:+18474458448">(847) 445-8448</a>
        <small>100% eggless · Delivery or pickup · Cash or Zelle</small>
      </footer>
    </main>
  );
}
