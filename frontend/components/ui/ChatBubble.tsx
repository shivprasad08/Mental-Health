import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

export function ChatBubble({ role, content, isNew }: { role: "user" | "assistant"; content: string; isNew?: boolean }) {
  const isAssistant = role === "assistant";
  const [displayedContent, setDisplayedContent] = useState(isAssistant && isNew ? "" : content);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAssistant && isNew) {
      const words = content.split(' ');
      let currentIndex = 0;
      setDisplayedContent('');

      const interval = setInterval(() => {
        if (currentIndex < words.length) {
          setDisplayedContent(prev => {
            const nextWord = words[currentIndex];
            const newContent = prev + (currentIndex === 0 ? '' : ' ') + nextWord;
            return newContent;
          });
          currentIndex++;
          
          // Auto-scroll to bottom as text grows
          scrollRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
        } else {
          clearInterval(interval);
        }
      }, 40);

      return () => clearInterval(interval);
    } else {
      setDisplayedContent(content);
    }
  }, [content, isAssistant, isNew]);

  return (
    <div ref={scrollRef} className={cn("flex w-full", !isAssistant ? "justify-end" : "justify-start")}>
      <div className={cn("max-w-[86%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm whitespace-pre-wrap", !isAssistant ? "rounded-br-sm bg-primary text-white" : "rounded-bl-sm border-l-4 border-accent bg-white text-foreground dark:bg-card")}>
        {displayedContent}
      </div>
    </div>
  );
}
