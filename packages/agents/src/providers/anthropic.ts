import type { TextProvider } from "./types";

/** Fetch-based Anthropic adapter — no SDK dependency. */
export function makeAnthropicProvider(apiKey: string, model = "claude-sonnet-4-20250514"): TextProvider {
  return {
    name: `anthropic:${model}`,
    kind: "llm",
    async generateJson({ system, prompt, maxTokens }) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: maxTokens ?? 2048,
          system: `${system}\nRespond with a single valid JSON object and nothing else.`,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (!res.ok) {
        throw new Error(`Anthropic error ${res.status}: ${await res.text()}`);
      }
      const data = (await res.json()) as { content: Array<{ type: string; text?: string }> };
      const text = data.content.find((c) => c.type === "text")?.text ?? "{}";
      const jsonStart = text.indexOf("{");
      const jsonEnd = text.lastIndexOf("}");
      return JSON.parse(text.slice(jsonStart, jsonEnd + 1));
    },
  };
}
