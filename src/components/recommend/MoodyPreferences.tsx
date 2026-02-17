"use client";

import { useState, useEffect, useRef } from "react";
import { MdSend, MdMusicNote } from "react-icons/md";
import MoodyAvatar from "@/components/common/MoodyAvatar";

interface ChatMessage {
  role: "moody" | "user";
  text: string;
  suggestRecommend?: boolean;
  userContext?: string;
}

interface MoodyPreferencesProps {
  onRecommend?: (message: string) => void;
}

export default function MoodyPreferences({ onRecommend }: MoodyPreferencesProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [dislikedGenres, setDislikedGenres] = useState<string[]>([]);
  const [favoriteGenres, setFavoriteGenres] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastUserMsg = useRef("");

  // 초기 데이터 로드 + 인사
  useEffect(() => {
    fetch("/api/user/preferences")
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        const profile = data?.preferences?.moodyProfile;
        const disliked = profile?.dislikedGenres ?? [];
        const liked = profile?.favoriteGenres ?? [];
        setDislikedGenres(disliked);
        setFavoriteGenres(liked);

        let greeting = "널 위해 노래를 고를 때 알아뒀으면 하는 게 있을까? 좋아하는 것도, 빼줬으면 하는 것도 편하게 말해줘!";
        if (disliked.length > 0 || liked.length > 0) {
          const parts = [];
          if (liked.length > 0) parts.push(`${liked.join(", ")} 좋아하는 거`);
          if (disliked.length > 0) parts.push(`${disliked.join(", ")} 빼는 거`);
          greeting = `${parts.join(", ")} 기억하고 있어! 더 알려줄 거 있어?`;
        }
        setMessages([{ role: "moody", text: greeting }]);
        setLoaded(true);
      })
      .catch(() => {
        setMessages([{ role: "moody", text: "널 위해 노래를 고를 때 알아뒀으면 하는 게 있을까?" }]);
        setLoaded(true);
      });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || sending) return;

    const userMsg = input.trim();
    lastUserMsg.current = userMsg;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setSending(true);

    try {
      const res = await fetch("/api/moody-remember", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          currentDisliked: dislikedGenres,
          currentLiked: favoriteGenres,
        }),
      });

      const data = await res.json().catch(() => null);
      if (data?.response) {
        setMessages((prev) => [...prev, {
          role: "moody",
          text: data.response,
          suggestRecommend: data.suggestRecommend,
          userContext: userMsg,
        }]);
        if (data.dislikedGenres) setDislikedGenres(data.dislikedGenres);
        if (data.favoriteGenres) setFavoriteGenres(data.favoriteGenres);
      } else {
        setMessages((prev) => [...prev, { role: "moody", text: "음... 잠깐, 다시 한번 말해줄래?" }]);
      }
    } catch {
      setMessages((prev) => [...prev, { role: "moody", text: "네트워크 문제가 있는 것 같아. 다시 해볼래?" }]);
    } finally {
      setSending(false);
    }
  };

  if (!loaded) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <MoodyAvatar size="lg" className="mb-4" />
        <p className="text-sm text-lightgray">불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 대화 내역 */}
      <div className="space-y-3 min-h-[200px]">
        {messages.map((msg, i) => (
          <div key={i}>
            <div
              className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
            >
              {msg.role === "moody" && (
                <MoodyAvatar size="sm" animate={false} className="shrink-0 mt-0.5" />
              )}
              <div
                className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                  msg.role === "user"
                    ? "bg-accent/15 text-white rounded-br-md"
                    : "bg-lineblack text-lightgray rounded-bl-md"
                }`}
              >
                {msg.text}
              </div>
            </div>

            {/* 추천 버튼 */}
            {msg.suggestRecommend && onRecommend && (
              <div className="flex gap-2.5 mt-2">
                <div className="w-7 shrink-0" />
                <button
                  onClick={() => onRecommend(msg.userContext || "")}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold bg-accent text-white hover:bg-accent-hover active:scale-95 transition-all shadow-lg shadow-accent/20"
                >
                  <MdMusicNote size={16} />
                  추천받기
                </button>
              </div>
            )}
          </div>
        ))}

        {sending && (
          <div className="flex gap-2.5">
            <MoodyAvatar size="sm" animate={false} className="shrink-0 mt-0.5" />
            <div className="px-4 py-2.5 rounded-2xl rounded-bl-md bg-lineblack text-lightgray text-sm">
              <span className="inline-flex gap-1">
                <span className="animate-bounce" style={{ animationDelay: "0s" }}>.</span>
                <span className="animate-bounce" style={{ animationDelay: "0.15s" }}>.</span>
                <span className="animate-bounce" style={{ animationDelay: "0.3s" }}>.</span>
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* 입력창 */}
      <div className="flex items-center gap-2 bg-lineblack rounded-full px-4 py-2.5 border border-border focus-within:border-accent/30 transition-colors">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="메탈은 빼줘, 재즈가 좋아..."
          disabled={sending}
          className="flex-1 bg-transparent text-sm text-white placeholder-lightgray/50 outline-none"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || sending}
          className={`p-1.5 rounded-full transition-all ${
            input.trim() && !sending
              ? "text-accent hover:bg-accent/10"
              : "text-lightgray/30"
          }`}
        >
          <MdSend size={18} />
        </button>
      </div>
    </div>
  );
}
