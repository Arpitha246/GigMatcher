import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMessages, useSendMessage } from "@/hooks/useJobLifecycle";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Send, ChevronLeft, WifiOff } from "lucide-react";

export default function MessagesScreen() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isOnline, role } = useAuth();
  const { data: messages, isLoading } = useMessages(id || "");
  const sendMessage = useSendMessage();
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!text.trim() || !id) return;
    sendMessage.mutate({ jobId: id, text: text.trim() });
    setText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const otherParty = role === "worker" ? "Customer" : "Worker";

  return (
    <div className="app-shell flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-card px-4 py-3">
        <button
          onClick={() => navigate(-1)}
          className="touch-target p-2 rounded-full hover:bg-muted transition-default"
        >
          <ChevronLeft className="h-5 w-5 text-foreground" />
        </button>
        <div className="flex-1">
          <h2 className="text-sm font-bold text-foreground">Messages</h2>
          <span className="text-xs text-accent font-semibold">● Connected to {otherParty}</span>
        </div>
      </header>

      {/* Offline Banner */}
      {!isOnline && (
        <div className="flex items-center gap-2 bg-secondary/10 px-4 py-2">
          <WifiOff className="h-4 w-4 text-secondary" />
          <span className="text-xs font-semibold text-secondary">Messaging unavailable offline</span>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? "justify-end" : "justify-start"}`}>
                <Skeleton className={`h-12 rounded-2xl ${i % 2 === 0 ? "w-2/3" : "w-3/4"}`} />
              </div>
            ))}
          </div>
        ) : (
          messages?.map((msg, idx) => {
            const showTimestamp =
              idx === 0 || messages[idx - 1]?.isMine !== msg.isMine;
            return (
              <div key={msg.id}>
                {showTimestamp && (
                  <p className={`text-[10px] text-muted-foreground mb-1 ${msg.isMine ? "text-right" : "text-left"}`}>
                    {msg.senderName} • {msg.timestamp}
                  </p>
                )}
                <div className={`flex ${msg.isMine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.isMine
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-muted text-foreground rounded-bl-md"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <div className="sticky bottom-0 bg-card border-t border-border px-4 py-3 pb-safe">
        <div className="flex gap-2">
          <Input
            placeholder={isOnline ? "Type a message..." : "Offline"}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!isOnline}
            className="flex-1"
          />
          <button
            onClick={handleSend}
            disabled={!text.trim() || sendMessage.isPending || !isOnline}
            className="touch-target h-10 w-10 shrink-0 rounded-full bg-primary flex items-center justify-center text-primary-foreground transition-default hover:opacity-90 disabled:opacity-50"
          >
            {sendMessage.isPending ? (
              <div className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
