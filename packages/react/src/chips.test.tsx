// @vitest-environment jsdom
import { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { Chips } from "./chips";

it("binds chips, avoids duplicates and prevents changes when disabled", async () => {
  (
    globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const changed = vi.fn();
  function Example({ disabled = false }: { disabled?: boolean }) {
    const [value, setValue] = useState(["Design"]);
    return (
      <Chips
        value={value}
        disabled={disabled}
        onValueChange={(next) => {
          setValue(next);
          changed(next);
        }}
      />
    );
  }

  try {
    await act(async () => root.render(<Example />));
    const input = host.querySelector("input")!;
    input.focus();
    const write = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )!.set!;
    const enter = async (value: string) => {
      await act(async () => {
        write.call(input, value);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await act(async () => {
        const event = new KeyboardEvent("keydown", {
          key: "Enter",
          bubbles: true,
          cancelable: true,
        });
        input.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(true);
      });
    };

    await enter("  QA  ");
    expect(changed).toHaveBeenLastCalledWith(["Design", "QA"]);
    expect(input.value).toBe("");
    await enter("QA");
    await enter("   ");
    expect(changed).toHaveBeenCalledTimes(1);
    await act(async () =>
      host
        .querySelector<HTMLButtonElement>('[aria-label="Remove Design"]')!
        .click(),
    );
    expect(changed).toHaveBeenLastCalledWith(["QA"]);

    await act(async () => root.render(<Example disabled />));
    const remove = host.querySelector<HTMLButtonElement>(
      '[aria-label="Remove QA"]',
    )!;
    expect(input.disabled && remove.disabled).toBe(true);
    await act(async () => remove.click());
    expect(changed).toHaveBeenCalledTimes(2);
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});
