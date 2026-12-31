import axios from "axios";
import { z } from "zod";
import { AiGeneratedMetadata, AiMetadataRequest } from "./types";

const aiResponseSchema = z.object({
  name: z.string(),
  description: z.string(),
  attributes: z
    .array(
      z.object({
        trait_type: z.string(),
        value: z.string()
      })
    )
    .default([]),
  image: z.string().optional()
});

export class AiClient {
  private baseUrl: string;
  private apiKey: string;
  private model: string;

  constructor() {
    this.baseUrl = process.env.AI_API_BASE_URL || "https://api.openai.com/v1";
    this.apiKey = process.env.AI_API_KEY || "";
    this.model = process.env.AI_MODEL || "gpt-4.1-mini";
  }

  async generateMetadata(input: AiMetadataRequest): Promise<AiGeneratedMetadata> {
    if (!this.apiKey) {
      // Fallback: deterministic mock for local testing without API keys
      return {
        name: `AI NFT: ${input.prompt.substring(0, 24)}`,
        description: `Mock description for: ${input.prompt}`,
        image: undefined,
        attributes: [
          { trait_type: "Style", value: input.style || "Unknown" },
          { trait_type: "PromptLength", value: String(input.prompt.length) }
        ]
      };
    }

    const systemPrompt =
      "You are an NFT metadata generator. Respond ONLY with a JSON object with keys: name, description, attributes (array of {trait_type, value}), and optional image (URL). No prose.";

    const userPrompt = `
Create NFT metadata for an AI-generated collectible.

Prompt: "${input.prompt}"
Preferred visual style: "${input.style ?? "any"}"
Extra traits (optional): "${input.traits?.join(", ") ?? ""}"

Focus on unique, imaginative descriptions that would look good on an NFT marketplace.
Return strictly valid JSON.
    `.trim();

    const response = await axios.post(
      `${this.baseUrl}/chat/completions`,
      {
        model: this.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.9
      },
      {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json"
        }
      }
    );

    const rawContent: string =
      response.data.choices?.[0]?.message?.content ?? "{}";

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawContent.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
    } catch {
      throw new Error("AI returned invalid JSON");
    }

    const validated = aiResponseSchema.parse(parsed);
    return validated;
  }
}

