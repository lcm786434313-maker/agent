import { AgentError } from "./models.js";

export class OfflineProvider {
  constructor(renderer) {
    this.name = "offline";
    this.renderer = renderer;
  }

  async diagnose(analyzer, inputText) {
    return analyzer(inputText);
  }

  async generatePlatform(platform, diagnosis) {
    return this.renderer(platform, diagnosis);
  }
}

export class OpenAIProvider {
  constructor({
    apiKey = process.env.OPENAI_API_KEY,
    model = process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
    baseUrl = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1"
  } = {}) {
    if (!apiKey) {
      throw new AgentError("OPENAI_API_KEY is required when provider=openai");
    }
    this.name = "openai";
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  async diagnose(_analyzer, inputText, buildDiagnosisPrompt) {
    const prompt = buildDiagnosisPrompt(inputText);
    const text = await this.#generateText(prompt, "请只输出合法 JSON，不要输出 Markdown 代码块。");
    try {
      return JSON.parse(stripJsonFence(text));
    } catch (error) {
      throw new AgentError("OpenAI diagnosis response was not valid JSON", {
        response: text,
        cause: error.message
      });
    }
  }

  async generatePlatform(platform, diagnosis, buildPlatformPrompt) {
    return this.#generateText(buildPlatformPrompt(platform, diagnosis));
  }

  async #generateText(prompt, system = "你是可靠的中文技术内容 Agent。") {
    const response = await fetch(`${this.baseUrl}/responses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model,
        input: [
          { role: "system", content: system },
          { role: "user", content: prompt }
        ]
      })
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new AgentError("OpenAI API request failed", {
        status: response.status,
        payload
      });
    }

    const text = extractResponsesText(payload);
    if (!text) {
      throw new AgentError("OpenAI API returned an empty text response", { payload });
    }
    return text.trim();
  }
}

function extractResponsesText(payload) {
  if (typeof payload.output_text === "string") return payload.output_text;
  const chunks = [];
  for (const item of payload.output ?? []) {
    for (const content of item.content ?? []) {
      if (content.type === "output_text" && content.text) chunks.push(content.text);
      if (content.type === "text" && content.text) chunks.push(content.text);
    }
  }
  return chunks.join("\n");
}

function stripJsonFence(text) {
  return text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}
