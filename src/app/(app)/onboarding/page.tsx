"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Sparkles } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import type { ChatMessage } from "@/types/api";
import { v4 as uuid } from "uuid";

const STEPS = ["welcome", "bio_received", "achievements_received", "goals_received", "connections_received"] as const;

const PILL_OPTIONS: Record<string, string[]> = {
  achievements: ["Founded a startup", "Won a competition", "Published research", "Built a product", "Raised funding", "Led a team"],
  goals: ["Advice", "Funding", "Jobs", "Partnerships", "Networking"],
};

export default function OnboardingPage() {
  const { updateUser } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [step, setStep] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [selectedPills, setSelectedPills] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }, 50);
  }, []);

  const addBotMessage = useCallback((content: string) => {
    setIsTyping(true);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: uuid(), role: "assistant", content, timestamp: new Date().toISOString() },
      ]);
      setIsTyping(false);
      scrollToBottom();
    }, 800);
  }, [scrollToBottom]);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      addBotMessage(
        "Hey! I'm here to help you write emails that actually get replies from important people. Before we start, I need to know a bit about you so I can personalize everything.\n\nTell me about yourself in a few sentences — what do you do, what are you working on, what makes you interesting?"
      );
    }
  }, [addBotMessage]);

  function handleSend() {
    if (!input.trim() && selectedPills.length === 0) return;
    const userMsg = selectedPills.length > 0 ? [...selectedPills, input].filter(Boolean).join(", ") : input;
    setMessages((prev) => [
      ...prev,
      { id: uuid(), role: "user", content: userMsg, timestamp: new Date().toISOString() },
    ]);
    setInput("");
    setSelectedPills([]);

    const nextStep = step + 1;
    setStep(nextStep);

    if (nextStep === 1) {
      updateUser({ profile_bio: userMsg });
      addBotMessage("That's great — you've got a solid story. Now, what are you most proud of? Could be a project, an award, or something most people wouldn't attempt.");
    } else if (nextStep === 2) {
      updateUser({ profile_achievements: userMsg.split(",").map((s) => s.trim()) });
      addBotMessage("Love it. Those details make busy people want to respond. What's the goal of your outreach? Are you looking for advice, funding, jobs, partnerships, or just networking?");
    } else if (nextStep === 3) {
      updateUser({ outreach_goals: userMsg.split(",").map((s) => s.trim()) });
      addBotMessage("Got it. Last thing — this is the most important part for getting replies. Where are you from? What schools have you attended? Any companies or organizations you've been part of? Hobbies or interests?");
    } else if (nextStep === 4) {
      addBotMessage("Perfect, your profile is set up! Now let's find some people to reach out to.\n\nDo you have any specific people in mind? Type their names, or say \"suggest people\" and I'll help you discover relevant contacts.");
    } else if (nextStep >= 5) {
      if (userMsg.toLowerCase().includes("suggest")) {
        window.location.href = "/drafts";
      } else {
        fetch("/api/contacts/find-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: userMsg }),
        })
          .then((r) => r.json())
          .then((data) => {
            if (data.success && data.data?.contact) {
              const c = data.data.contact;
              addBotMessage(
                `Found ${c.full_name}${c.email_address ? ` (${c.email_address})` : " — couldn't find email"}${c.company ? ` at ${c.company}` : ""}. Ready to generate an email? Head over to Drafts to create your personalized outreach.`
              );
            } else {
              addBotMessage("I couldn't find that person. Try another name or head to Drafts to start composing.");
            }
          });
      }
    }
  }

  const currentPillSet = step === 1 ? "achievements" : step === 2 ? "goals" : null;

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="border-b border-border px-6 py-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent" />
          <h1 className="text-lg font-semibold text-white">
            {step < 4 ? "Set Up Your Profile" : "Find People to Reach"}
          </h1>
        </div>
        <div className="mt-2 flex gap-1">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= step ? "bg-accent" : "bg-border"
              }`}
            />
          ))}
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-accent text-accent-foreground"
                  : "border border-border bg-card text-card-foreground"
              }`}
            >
              {msg.content.split("\n").map((line) => (
                <p key={`${msg.id}-${line.slice(0, 20)}`} className={line !== msg.content.split("\n")[0] ? "mt-2" : ""}>
                  {line}
                </p>
              ))}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="rounded-2xl border border-border bg-card px-4 py-3">
              <div className="flex gap-1">
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: "0ms" }} />
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: "150ms" }} />
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {currentPillSet && PILL_OPTIONS[currentPillSet] && (
        <div className="border-t border-border px-6 py-3">
          <div className="flex flex-wrap gap-2">
            {PILL_OPTIONS[currentPillSet].map((pill) => (
              <button
                key={pill}
                type="button"
                onClick={() =>
                  setSelectedPills((prev) =>
                    prev.includes(pill) ? prev.filter((p) => p !== pill) : [...prev, pill]
                  )
                }
                className={`rounded-full border px-3 py-1.5 text-xs transition-all ${
                  selectedPills.includes(pill)
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
                }`}
              >
                {pill}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-border p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={step < 4 ? "Type your response..." : "Type a name or say 'suggest people'..."}
            className="flex-1 rounded-xl border border-border bg-input px-4 py-3 text-sm outline-none transition-colors focus:border-accent"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!input.trim() && selectedPills.length === 0}
            className="rounded-xl bg-accent px-4 py-3 text-accent-foreground transition-all hover:bg-accent/90 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
