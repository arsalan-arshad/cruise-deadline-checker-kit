/** @vitest-environment jsdom */
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { SHORT_DISCLAIMER } from "@/content/disclaimer";
import { Checker } from "./Checker";

afterEach(() => {
  cleanup();
});

describe("Checker", () => {
  it("keeps calculation in memory and leaves storage untouched", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    document.cookie = "probe=1; path=/";
    const cookieBefore = document.cookie;
    const storageBefore = window.localStorage.length;

    render(<Checker />);

    await user.selectOptions(screen.getByLabelText(/cruise line/i), "carnival");
    await user.click(
      screen.getByRole("radio", { name: /injury, illness or death/i }),
    );
    await user.type(screen.getByLabelText(/incident date/i), "2026-06-15");
    await user.click(screen.getByRole("button", { name: /show deadlines/i }));

    expect(await screen.findByRole("note")).toBeTruthy();
    expect(screen.getByRole("note").textContent).toContain(
      SHORT_DISCLAIMER.slice(0, 32),
    );
    expect(screen.getByText(/Contract version:/i)).toBeTruthy();

    expect(window.localStorage.length).toBe(storageBefore);
    expect(document.cookie).toBe(cookieBefore);
    expect(window.location.search).toBe("");
  });

  it("shows MSC injury results as not confirmed in the contract", async () => {
    const user = userEvent.setup();
    render(<Checker />);

    await user.selectOptions(screen.getByLabelText(/cruise line/i), "msc");
    await user.type(screen.getByLabelText(/incident date/i), "2026-06-15");
    await user.click(screen.getByRole("button", { name: /show deadlines/i }));

    expect(
      await screen.findAllByText(/not confirmed in the contract/i),
    ).not.toHaveLength(0);
  });
});
