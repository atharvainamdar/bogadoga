import type { TextProvider } from "./types";

/** Fetch-based OpenAI adapter — no SDK dependency, JSON mode responses. */
export function makeOpenAiProvider(apiKey: string, model = "gpt-4o-mini"): TextProvider {
  return {
    name: `openai:${model}`,
    kind: "llm",
    async generateJson({ system, prompt, maxTokens }) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          response_format: { type: "json_object" },
          max_tokens: maxTokens ?? 2048,
          messages: [
            { role: "system", content: system },
            { role: "user", content: prompt },
          ],
        }),
      });
      if (!res.ok) {
        throw new Error(`OpenAI error ${res.status}: ${await res.text()}`);
      }
      const data = (await res.json()) as { choices: Array<{ message: { content: string } }> };
      return JSON.parse(data.choices[0]?.message.content ?? "{}");
    },
  };
}
