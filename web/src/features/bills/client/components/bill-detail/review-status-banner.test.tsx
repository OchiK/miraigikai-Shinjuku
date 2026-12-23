// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import { ReviewCompleteBadge } from "./review-status-banner";

// jsdom に無く、ツールチップの位置計算が使う
beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe("ReviewCompleteBadge", () => {
  it.each([
    ["ja", "レビュー完了"],
    ["en", "Reviewed"],
  ] as const)("%s の読み上げ名をボタンに付ける", (locale, name) => {
    render(<ReviewCompleteBadge locale={locale} />);

    const button = screen.getByRole("button", { name });
    expect(button.getAttribute("lang")).toBe(locale);
  });

  it("タップでツールチップを開く", async () => {
    render(<ReviewCompleteBadge />);
    expect(screen.queryByRole("tooltip")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "レビュー完了" }));

    expect(await screen.findByRole("tooltip")).toBeTruthy();
  });
});
