import Anthropic from "@anthropic-ai/sdk";
import { isDemoMode } from "@/lib/demo-mode";

let clientInstance: Anthropic | null = null;

export function getAnthropicClient(): Anthropic | null {
  if (isDemoMode("anthropic")) return null;

  if (!clientInstance) {
    clientInstance = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }
  return clientInstance;
}
