/**
 * Provider ids with their names, to offer in text fields that take a provider id.
 *
 * Separate from `inputChoices.ts` because it pulls in the whole provider catalog, which every page
 * with a plain `Input` would otherwise load.
 */
import { AI_PROVIDERS } from "@/shared/constants/providers";
import type { InputChoice } from "./inputChoices";

let cached: readonly InputChoice[] | null = null;

/** Every provider of the catalog, sorted by name. Built once, on first use. */
export function providerChoices(): readonly InputChoice[] {
  cached ??= Object.values(AI_PROVIDERS as Record<string, { id: string; name: string }>)
    .map(({ id, name }) => ({ value: id, label: name }))
    .sort((a, b) => a.label.localeCompare(b.label));
  return cached;
}
