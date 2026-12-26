/**
 * Suggestions for text fields (`Input` property `choices`), so that nobody has to know a region
 * code, a time zone name or the port of a local server by heart. A suggestion is never a limit:
 * any other value can still be typed, and the server validates a picked value like a typed one.
 *
 * SECURITY: every list is a constant of the app or comes from `Intl`. No list may hold a key or a
 * token (CWE-200); tests/unit/input-choices.test.ts checks that.
 */
import { LOCAL_PROVIDERS } from "@/shared/constants/providers/local";

/** A suggestion: the value itself, or the value with a short explanation beside it. */
export type InputChoice = string | { value: string; label?: string };

/** Longest list that a field offers; the time zones are the longest one (about 420). */
export const MAX_INPUT_CHOICES = 600;

/**
 * Suggestions in the form the `<datalist>` needs.
 *
 * The browser compares the whole text of the field with each option. In a field that holds a list
 * (`separator`), the finished entries are therefore put in front of every suggestion, and entries
 * that are already there are not offered again.
 *
 * @param choices   What to offer. Empty and repeated values are dropped.
 * @param text      Current text of the field; read only with a separator.
 * @param separator Character between two entries, such as ",".
 */
export function toDatalistOptions(
  choices: readonly InputChoice[],
  text = "",
  separator?: string
): { value: string; label?: string }[] {
  const cut = separator ? text.lastIndexOf(separator) + 1 : 0;
  const finished = text.slice(0, cut);
  // Keeps the spacing the person already uses: "a, b" goes on with ", c" and "a,b" with ",c".
  const gap = cut > 0 ? (/^\s*/.exec(text.slice(cut))?.[0] ?? "") : "";
  const seen = new Set(
    separator
      ? finished
          .split(separator)
          .map((entry) => entry.trim())
          .filter(Boolean)
      : []
  );
  const options: { value: string; label?: string }[] = [];
  for (const choice of choices) {
    const { value, label } =
      typeof choice === "string" ? { value: choice, label: undefined } : choice;
    if (!value || seen.has(value)) continue;
    seen.add(value);
    options.push(
      label ? { value: `${finished}${gap}${value}`, label } : { value: `${finished}${gap}${value}` }
    );
    if (options.length >= MAX_INPUT_CHOICES) break;
  }
  return options;
}

/** Every IANA time zone this browser knows, UTC first. */
export const TIME_ZONE_CHOICES: readonly string[] = [
  ...new Set(["UTC", ...(Intl.supportedValuesOf?.("timeZone") ?? [])]),
];

/** AWS regions (Bedrock, Polly, Kiro sign-in). */
export const AWS_REGION_CHOICES: readonly InputChoice[] = [
  { value: "us-east-1", label: "N. Virginia" },
  { value: "us-east-2", label: "Ohio" },
  { value: "us-west-2", label: "Oregon" },
  { value: "ca-central-1", label: "Canada" },
  { value: "sa-east-1", label: "São Paulo" },
  { value: "eu-west-1", label: "Ireland" },
  { value: "eu-west-2", label: "London" },
  { value: "eu-west-3", label: "Paris" },
  { value: "eu-central-1", label: "Frankfurt" },
  { value: "eu-north-1", label: "Stockholm" },
  { value: "ap-south-1", label: "Mumbai" },
  { value: "ap-southeast-1", label: "Singapore" },
  { value: "ap-southeast-2", label: "Sydney" },
  { value: "ap-northeast-1", label: "Tokyo" },
  { value: "ap-northeast-2", label: "Seoul" },
];

/** Azure regions with the Speech service. */
export const AZURE_REGION_CHOICES: readonly string[] = [
  "westeurope",
  "northeurope",
  "uksouth",
  "francecentral",
  "swedencentral",
  "eastus",
  "eastus2",
  "westus2",
  "southcentralus",
  "canadacentral",
  "brazilsouth",
  "southeastasia",
  "japaneast",
  "koreacentral",
  "australiaeast",
  "centralindia",
];

/** Google Cloud regions with Vertex AI, and the `global` endpoint. */
export const VERTEX_REGION_CHOICES: readonly string[] = [
  "global",
  "us-central1",
  "us-east1",
  "us-east4",
  "us-east5",
  "us-west1",
  "us-west4",
  "northamerica-northeast1",
  "europe-west1",
  "europe-west4",
  "asia-northeast1",
  "asia-southeast1",
];

/** Regions to offer for a provider; an empty list for a provider without a region. */
export function regionChoices(provider?: string): readonly InputChoice[] {
  if (provider === "bedrock" || provider === "aws-polly" || provider === "kiro") {
    return AWS_REGION_CHOICES;
  }
  if (provider === "azure-speech") return AZURE_REGION_CHOICES;
  if (provider === "vertex" || provider === "vertex-partner") return VERTEX_REGION_CHOICES;
  return [];
}

type LocalProvider = { name: string; localDefault?: string };

/** Usual addresses of model programs on this computer, taken from the provider catalog. */
export const LOCAL_SERVER_CHOICES: readonly InputChoice[] = Object.values(
  LOCAL_PROVIDERS as Record<string, LocalProvider>
).reduce<{ value: string; label: string }[]>((list, { name, localDefault }) => {
  if (!localDefault?.endsWith("/v1")) return list;
  const same = list.find((entry) => entry.value === localDefault);
  // Several programs share a default port: one entry that names all of them.
  if (same) same.label = `${same.label}, ${name}`;
  else list.push({ value: localDefault, label: name });
  return list;
}, []);

/** Request paths that OpenAI-style and Anthropic-style servers use below their base URL. */
export const CHAT_PATH_CHOICES: Readonly<Record<"openai" | "anthropic", readonly string[]>> = {
  openai: ["/chat/completions", "/v1/chat/completions", "/responses", "/v1/responses"],
  anthropic: ["/messages", "/v1/messages"],
};

/** Paths of the model list. */
export const MODELS_PATH_CHOICES: readonly string[] = ["/models", "/v1/models"];

/** Header names that services use for a key. Names only, never a value. */
export const AUTH_HEADER_CHOICES: readonly string[] = [
  "X-API-Key",
  "api-key",
  "x-goog-api-key",
  "Authorization",
];

/** Where the answer text is found in common reply formats. */
export const RESPONSE_PATH_CHOICES: readonly InputChoice[] = [
  { value: "choices[0].message.content", label: "OpenAI" },
  { value: "content[0].text", label: "Anthropic" },
  { value: "candidates[0].content.parts[0].text", label: "Gemini" },
  { value: "message.content", label: "Ollama" },
];

/** HTTP statuses that are worth another try or another provider. */
export const HTTP_STATUS_CHOICES: readonly InputChoice[] = [
  { value: "401", label: "Unauthorized" },
  { value: "402", label: "Payment Required" },
  { value: "403", label: "Forbidden" },
  { value: "404", label: "Not Found" },
  { value: "408", label: "Request Timeout" },
  { value: "429", label: "Too Many Requests" },
  { value: "500", label: "Internal Server Error" },
  { value: "502", label: "Bad Gateway" },
  { value: "503", label: "Service Unavailable" },
  { value: "504", label: "Gateway Timeout" },
  { value: "529", label: "Overloaded" },
];

const COUNTRY_CODES =
  "US GB CA AU DE FR ES IT PT BR MX AR NL BE CH AT SE NO DK FI PL CZ UA RO GR TR IL AE SA EG ZA NG IN ID MY SG TH VN PH JP KR CN TW HK NZ IE";
const LANGUAGE_CODES =
  "en de fr es it pt nl sv no da fi pl cs uk ru ro el tr he ar hi id ms th vi ja ko zh";

/** `codes` with their names in the language of the page, such as "Deutschland" for DE. */
function namedCodes(codes: string, type: "region" | "language", locale?: string): InputChoice[] {
  let names: Intl.DisplayNames | undefined;
  try {
    names = new Intl.DisplayNames(locale ? [locale] : undefined, { type });
  } catch {
    // An unknown locale only costs the names; the codes are still offered.
  }
  return codes.split(" ").map((code) => ({ value: code, label: names?.of(code) }));
}

/** Two-letter country codes for a search. */
export const countryChoices = (locale?: string) => namedCodes(COUNTRY_CODES, "region", locale);

/** Two-letter language codes for a search. */
export const languageChoices = (locale?: string) => namedCodes(LANGUAGE_CODES, "language", locale);
