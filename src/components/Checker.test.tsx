/** @vitest-environment jsdom */
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SHORT_DISCLAIMER } from "@/content/disclaimer";
import { Checker } from "./Checker";

afterEach(() => {
  cleanup();
});

describe("Checker", () => {
  it("keeps calculation in memory and leaves storage, cookies, and URL untouched", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    window.sessionStorage.clear();
    document.cookie = "probe=1; path=/";
    const cookieBefore = document.cookie;
    const localBefore = window.localStorage.length;
    const sessionBefore = window.sessionStorage.length;
    const hrefBefore = window.location.href;
    const searchBefore = window.location.search;
    const consoleSpy = vi
      .spyOn(console, "log")
      .mockImplementation(() => undefined);
    const infoSpy = vi
      .spyOn(console, "info")
      .mockImplementation(() => undefined);
    const debugSpy = vi
      .spyOn(console, "debug")
      .mockImplementation(() => undefined);

    render(<Checker />);

    const form = screen.getByRole("button", { name: /show deadlines/i })
      .closest("form");
    expect(form).toBeTruthy();
    expect(form?.getAttribute("method")?.toLowerCase()).toBe("post");
    expect(form?.getAttribute("action")).toBe("#");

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
    expect(
      screen.getByRole("region", { name: /deadline result/i }),
    ).toBeTruthy();

    expect(window.localStorage.length).toBe(localBefore);
    expect(window.sessionStorage.length).toBe(sessionBefore);
    expect(document.cookie).toBe(cookieBefore);
    expect(window.location.search).toBe(searchBefore);
    expect(window.location.href).toBe(hrefBefore);
    expect(window.location.href).not.toMatch(/2026-06-15/);
    expect(window.location.href).not.toMatch(/claim-type|claimType|injury/i);

    const logged = [...consoleSpy.mock.calls, ...infoSpy.mock.calls, ...debugSpy.mock.calls]
      .flat()
      .map(String)
      .join(" ");
    expect(logged).not.toMatch(/2026-06-15/);
    consoleSpy.mockRestore();
    infoSpy.mockRestore();
    debugSpy.mockRestore();
  });

  it("exposes labelled controls for keyboard and screen-reader use", () => {
    render(<Checker />);

    expect(screen.getByLabelText(/cruise line/i)).toBeTruthy();
    expect(
      screen.getByRole("radio", { name: /injury, illness or death/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole("radio", {
        name: /something else/i,
      }),
    ).toBeTruthy();
    expect(screen.getByLabelText(/incident date/i)).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /show deadlines/i }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("button", { name: /booking details/i })
        .getAttribute("aria-expanded"),
    ).toBe("false");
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
    const result = screen.getByRole("region", { name: /deadline result/i });
    expect(within(result).getByRole("note")).toBeTruthy();
  });
});
