"use client";

import { Mic, Send, ShieldAlert } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { AnonymousPill } from "@/components/ui/AnonymousPill";
import { Button } from "@/components/ui/button";
import { ChatBubble } from "@/components/ui/ChatBubble";
import { Textarea } from "@/components/ui/textarea";
import { chatApi } from "@/lib/api";
import { useAuthStore, type Locale } from "@/store/authStore";
import { useChatStore } from "@/store/chatStore";

export default function ChatPage() {
  const t = useTranslations("chat");
  const locale = useLocale() as Locale;
  const user = useAuthStore((state) => state.user);
  const { messages, addMessage, isTyping, setTyping, sessionId, setSessionId, riskFlag, setRiskFlag } = useChatStore();
  const [content, setContent] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showBanner, setShowBanner] = useState(true);

  useEffect(() => { 
    if (typeof window !== 'undefined') {
      const hidden = sessionStorage.getItem("saathi_banner_hidden");
      if (hidden === "true") setShowBanner(false);
    }
  }, []);

  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);

  const dismissBanner = () => {
    setShowBanner(false);
    sessionStorage.setItem("saathi_banner_hidden", "true");
  };

  async function send(overrideText?: string) {
    const text = typeof overrideText === 'string' ? overrideText.trim() : content.trim();
    if (!text) return;
    if (typeof overrideText !== 'string') setContent("");
    addMessage({ id: crypto.randomUUID(), role: "user", content: text, timestamp: new Date().toISOString() });
    setTyping(true);
    
    const startTime = Date.now();
    try {
      const response = await chatApi.sendMessage({ session_id: sessionId ?? undefined, content: text, language: locale });
      
      const elapsed = Date.now() - startTime;
      if (elapsed < 800) {
        await new Promise(resolve => setTimeout(resolve, 800 - elapsed));
      }
      
      setSessionId(response.data.data.session_id);
      setRiskFlag(Boolean(response.data.data.risk_flags?.length) || /hurt|suicide|die/i.test(text));
      addMessage({ id: crypto.randomUUID(), role: "assistant", content: response.data.data.reply, timestamp: new Date().toISOString(), isNew: true });
    } finally {
      setTyping(false);
    }
  }

  return (
    <main className="flex h-[calc(100vh-4rem)] flex-col bg-muted/40">
      {showBanner && (
        <div className="bg-blue-50 px-4 py-2 flex items-center justify-between text-[12px] text-blue-900 border-b border-blue-100">
          <p>Saathi is an AI companion, not a substitute for professional mental health care. In crisis, call iCall: 9152987821</p>
          <button onClick={dismissBanner} className="p-1 hover:bg-blue-100 rounded text-blue-800" aria-label="Dismiss">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      )}
      <header className="border-b bg-background px-4 py-3">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <AnonymousPill id={user?.anonymous_id ?? "CalmRiver42"} label={t("chattingAs")} />
          <select aria-label={t("language")} className="h-10 rounded-lg border bg-white px-2 dark:bg-card" defaultValue={locale}><option value="en">EN</option><option value="hi">HI</option><option value="kn">KN</option><option value="ta">TA</option><option value="mr">MR</option></select>
        </div>
      </header>
      {riskFlag ? <div className="bg-orange-100 px-4 py-3 text-sm font-semibold text-orange-950"><div className="mx-auto flex max-w-4xl items-center justify-between gap-3"><span className="flex items-center gap-2"><ShieldAlert className="h-5 w-5" />{t("crisis")}</span><a className="rounded-lg bg-orange-600 px-3 py-2 text-white" href="tel:9152987821">{t("call")}</a></div></div> : null}
      <section className="calm-scrollbar mx-auto flex w-full max-w-4xl flex-1 flex-col gap-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? <p className="mx-auto mt-16 max-w-sm text-center text-muted-foreground">{t("empty")}</p> : messages.map((message) => <ChatBubble key={message.id} role={message.role} content={message.content} isNew={message.isNew} />)}
        
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 px-4 mt-2 max-w-lg">
            {["I've been feeling anxious", "I'm having trouble sleeping", "I feel lonely", "I just need to talk"].map(chip => (
              <button 
                key={chip} 
                onClick={() => send(chip)} 
                className="rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-sm text-primary transition-colors hover:bg-primary/10"
              >
                {chip}
              </button>
            ))}
          </div>
        )}
        {isTyping ? (
          <div className="flex w-full justify-start">
            <div className="max-w-[86%] rounded-2xl px-4 py-3 shadow-sm rounded-bl-sm border-l-4 border-accent bg-white dark:bg-card">
              <div className="typing-indicator" aria-label={t("typing")}>
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        ) : null}
        <div ref={scrollRef} />
      </section>
      <footer className="border-t bg-background p-3">
        <div className="mx-auto flex max-w-4xl items-end gap-2">
          <Textarea rows={1} value={content} onChange={(event) => setContent(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(); } }} aria-label={t("message")} placeholder={t("placeholder")} className="min-h-11 resize-none" />
          <Button variant="outline" size="icon" aria-label={t("voice")} asChild><a href={`/${locale}/chat/voice`}><Mic className="h-5 w-5" /></a></Button>
          <Button size="icon" aria-label={t("send")} onClick={() => send()}><Send className="h-5 w-5" /></Button>
        </div>
      </footer>
    </main>
  );
}
