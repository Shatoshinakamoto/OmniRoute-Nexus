// @vitest-environment jsdom
/** The `Input` adapter offers `choices` through a native `<datalist>`. */
import React, { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

const { default: Input } = await import("@/shared/components/Input");

let root: Root;
let host: HTMLDivElement;

function show(node: React.ReactNode) {
  act(() => root.render(node));
  return host.querySelector("input") as HTMLInputElement;
}
const offered = () =>
  [...host.querySelectorAll("datalist option")].map((option) => option.getAttribute("value"));

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("Input choices", () => {
  it("connects the field with its suggestions", () => {
    const input = show(<Input choices={["UTC", { value: "a", label: "A <b>name</b>" }]} />);
    expect(input.list?.id).toBe(host.querySelector("datalist")?.id);
    expect(input.getAttribute("autocomplete")).toBe("off");
    expect(offered()).toEqual(["UTC", "a"]);
    // Markup in a label stays text.
    expect(host.querySelector("datalist b")).toBeNull();
  });

  it("changes nothing without choices", () => {
    const input = show(<Input />);
    expect(input.hasAttribute("list")).toBe(false);
    expect(input.hasAttribute("autocomplete")).toBe(false);
    expect(host.querySelector("datalist")).toBeNull();
    show(<Input choices={[]} />);
    expect(host.querySelector("datalist")).toBeNull();
  });

  it("never offers anything in a password field", () => {
    const input = show(<Input type="password" choices={["secret"]} />);
    expect(input.hasAttribute("list")).toBe(false);
    expect(host.textContent).not.toContain("secret");
    expect(host.querySelector("datalist")).toBeNull();
  });

  it("completes the last entry of a list and keeps free text", () => {
    function Codes() {
      const [text, setText] = useState("502,");
      return (
        <Input
          value={text}
          onChange={(event) => setText(event.target.value)}
          choices={["429", "502"]}
          separator=","
        />
      );
    }
    const input = show(<Codes />);
    expect(offered()).toEqual(["502,429"]);
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(
        input,
        "502,429,anything"
      );
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(input.value).toBe("502,429,anything");
    expect(offered()).toEqual([]);
  });
});
