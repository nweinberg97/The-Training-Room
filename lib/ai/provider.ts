import "server-only";
import { LocalAIError, type LocalLLMProvider } from "./common";
import { mlx } from "./mlx";
import { ollama } from "./ollama";

/** AI_BACKEND=mlx (default, Apple's open-source MLX) or AI_BACKEND=ollama. */
export function provider(): LocalLLMProvider {
  return (process.env.AI_BACKEND || "mlx").toLowerCase() === "ollama" ? ollama : mlx;
}

export async function resolveModel(requested?: string): Promise<string> {
  const p = provider();
  const models = await p.listModels();
  if (!models.length) throw new LocalAIError("model_missing", "No local models are installed.");
  const want = requested || p.defaultModel();
  const hit = models.find((m) => m.name === want) ?? models.find((m) => m.name.split(":")[0] === want.split(":")[0]);
  if (hit) return hit.name;
  if (requested) throw new LocalAIError("model_missing", `Model "${requested}" isn't available.`);
  return p.id === "mlx" ? want : models[0].name;
}

export { LocalAIError } from "./common";
export { extractJson } from "./common";
