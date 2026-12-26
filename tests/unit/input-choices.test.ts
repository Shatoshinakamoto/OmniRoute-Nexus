/**
 * Suggestions of the `Input` property `choices`: what the lists hold and how they are turned into
 * `<datalist>` options.
 */
import assert from "node:assert/strict";
import test from "node:test";

import * as lists from "../../src/shared/utils/inputChoices.ts";
import { providerChoices } from "../../src/shared/utils/providerChoices.ts";
import { AI_PROVIDERS } from "../../src/shared/constants/providers.ts";
import { normalizeBedrockRegion } from "../../open-sse/config/bedrock.ts";
import { safeAwsRegion } from "../../open-sse/services/kiroRegion.ts";

const { toDatalistOptions, MAX_INPUT_CHOICES } = lists;
const values = (choices: readonly lists.InputChoice[]) =>
  choices.map((choice) => (typeof choice === "string" ? choice : choice.value));

test("offers every value once and keeps the labels", () => {
  assert.deepEqual(toDatalistOptions(["a", "", { value: "b", label: "Bee" }, "a"]), [
    { value: "a" },
    { value: "b", label: "Bee" },
  ]);
});

test("without a separator the text of the field changes nothing", () => {
  assert.deepEqual(toDatalistOptions(["b"], "a,"), [{ value: "b" }]);
});

test("in a list the finished entries stay and are not offered again", () => {
  assert.deepEqual(toDatalistOptions(["401", "429", "502"], "502,4", ","), [
    { value: "502,401" },
    { value: "502,429" },
  ]);
  assert.deepEqual(toDatalistOptions(["b", "c"], "a, ", ","), [
    { value: "a, b" },
    { value: "a, c" },
  ]);
  // The entry being typed is not finished yet, so it is still offered.
  assert.deepEqual(toDatalistOptions(["401"], "401", ","), [{ value: "401" }]);
});

test("a very long list is cut", () => {
  const many = Array.from({ length: MAX_INPUT_CHOICES + 50 }, (_, index) => `v${index}`);
  assert.equal(toDatalistOptions(many).length, MAX_INPUT_CHOICES);
});

test("time zones are valid and start with UTC", () => {
  assert.equal(lists.TIME_ZONE_CHOICES[0], "UTC");
  assert.ok(lists.TIME_ZONE_CHOICES.length > 100);
  assert.ok(lists.TIME_ZONE_CHOICES.length < MAX_INPUT_CHOICES);
  for (const timeZone of lists.TIME_ZONE_CHOICES) {
    assert.doesNotThrow(() => new Intl.DateTimeFormat("en", { timeZone }), timeZone);
  }
});

test("the server accepts every offered AWS region", () => {
  for (const region of values(lists.AWS_REGION_CHOICES)) {
    assert.equal(normalizeBedrockRegion(region, "refused"), region);
    assert.equal(safeAwsRegion(region, "refused"), region);
  }
});

test("a region is offered only where the provider has one", () => {
  assert.equal(lists.regionChoices("bedrock"), lists.AWS_REGION_CHOICES);
  assert.equal(lists.regionChoices("aws-polly"), lists.AWS_REGION_CHOICES);
  assert.equal(lists.regionChoices("azure-speech"), lists.AZURE_REGION_CHOICES);
  assert.equal(lists.regionChoices("vertex"), lists.VERTEX_REGION_CHOICES);
  assert.deepEqual(lists.regionChoices("openai"), []);
  assert.deepEqual(lists.regionChoices(), []);
});

test("local servers are on this computer, once per address", () => {
  const addresses = values(lists.LOCAL_SERVER_CHOICES);
  assert.equal(new Set(addresses).size, addresses.length);
  assert.ok(addresses.includes("http://localhost:11434/v1"));
  for (const address of addresses) {
    assert.match(new URL(address).hostname, /^(localhost|127\.0\.0\.1)$/);
  }
  const shared = lists.LOCAL_SERVER_CHOICES.find(
    (choice) => typeof choice !== "string" && choice.value === "http://127.0.0.1:8080/v1"
  );
  assert.ok(typeof shared === "object" && shared.label?.includes(", "));
});

test("countries and languages carry a name in the language of the page", () => {
  const germany = lists
    .countryChoices("de")
    .find((choice) => typeof choice === "object" && choice.value === "DE");
  assert.deepEqual(germany, { value: "DE", label: "Deutschland" });
  assert.ok(lists.languageChoices("not a locale").length > 20);
});

test("every offered provider exists", () => {
  const ids = values(providerChoices());
  assert.ok(ids.length > 100);
  for (const id of ids) assert.ok(id in AI_PROVIDERS, id);
});

test("no list holds a key or a token", () => {
  const all = Object.values(lists).flatMap((list) =>
    Array.isArray(list)
      ? values(list)
      : list && typeof list === "object"
        ? Object.values(list).flat().map(String)
        : []
  );
  assert.ok(all.length > 400);
  for (const value of all) {
    assert.doesNotMatch(value, /^(sk|pk|ghp|gsk|xox)[-_]|AKIA|bearer\s|:\/\/[^/]*@/i);
  }
});
