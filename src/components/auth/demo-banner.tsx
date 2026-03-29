"use client";

import { useState } from "react";
import { X } from "lucide-react";

export function DemoBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-2 bg-accent/10 px-4 py-2 text-sm text-accent backdrop-blur-sm border-b border-accent/20">
      <span>Demo Mode — Connect real API keys in .env.local to go live</span>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="ml-2 rounded p-0.5 hover:bg-accent/20 transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
