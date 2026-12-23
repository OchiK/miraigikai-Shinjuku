// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SEGMENT_SELECTED_CLASS,
  SEGMENT_UNSELECTED_CLASS,
} from "@/lib/segment-control-styles";
import { setLocale } from "../../server/actions/set-locale";
import { LanguageToggle } from "./language-toggle";

// setLocale は next/headers の cookies() を使い、リクエスト外の jsdom では動かない。
// Cookie を書く本体（setLocaleCore）は set-locale-core.integration.test.ts で
// モックなしに確かめているので、ここでは呼び出しだけを見る
vi.mock("../../server/actions/set-locale", () => ({
  setLocale: vi.fn().mockResolvedValue(undefined),
}));

describe("LanguageToggle", () => {
  beforeEach(() => {
    vi.mocked(setLocale).mockClear();
    // jsdom はページの読み直しを実装していないため差し替える
    vi.stubGlobal("location", {
      href: "http://localhost/bills/1",
      reload: vi.fn(),
      replace: vi.fn(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("日本語と English を自言語表記で並べ、現在の言語を押下状態にする", () => {
    render(<LanguageToggle currentLocale="en" />);

    expect(
      screen.getByRole("group", { name: "言語 / Language" })
    ).toBeInTheDocument();
    const ja = screen.getByRole("button", { name: "日本語" });
    const en = screen.getByRole("button", { name: "English" });
    expect(ja).toHaveAttribute("aria-pressed", "false");
    expect(en).toHaveAttribute("aria-pressed", "true");
    expect(en).toHaveAttribute("lang", "en");
  });

  it("別の言語を押すと setLocale を呼び、押下状態を移す", async () => {
    const user = userEvent.setup();
    render(<LanguageToggle currentLocale="ja" />);

    await user.click(screen.getByRole("button", { name: "English" }));

    expect(setLocale).toHaveBeenCalledWith("en");
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(window.location.reload).toHaveBeenCalled();
  });

  it("compact では切り替え先だけを1つのボタンで出し、押すと切り替える", async () => {
    const user = userEvent.setup();
    render(<LanguageToggle currentLocale="ja" variant="compact" />);

    expect(screen.getAllByRole("button")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "English" }));

    expect(setLocale).toHaveBeenCalledWith("en");
    expect(window.location.reload).toHaveBeenCalled();
  });

  it("?lang があれば外した URL へ移る", async () => {
    const user = userEvent.setup();
    window.location.href = "http://localhost/bills/1?lang=ja";
    render(<LanguageToggle currentLocale="ja" />);

    await user.click(screen.getByRole("button", { name: "English" }));

    expect(window.location.replace).toHaveBeenCalledWith(
      "http://localhost/bills/1"
    );
  });

  it("保存に失敗したら元の言語に戻し、再び押せるようにする", async () => {
    const user = userEvent.setup();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(setLocale).mockRejectedValueOnce(new Error("failed"));
    render(<LanguageToggle currentLocale="ja" />);

    await user.click(screen.getByRole("button", { name: "English" }));

    expect(screen.getByRole("button", { name: "日本語" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByRole("button", { name: "English" })).toBeEnabled();
    expect(window.location.reload).not.toHaveBeenCalled();
  });

  it("今の言語を押しても setLocale を呼ばない", async () => {
    const user = userEvent.setup();
    render(<LanguageToggle currentLocale="ja" />);

    await user.click(screen.getByRole("button", { name: "日本語" }));

    expect(setLocale).not.toHaveBeenCalled();
  });

  it("配色は共有モジュールのクラスを使い、Button 既定のホバー・リング色を残さない", () => {
    render(<LanguageToggle currentLocale="ja" />);

    const group = screen.getByRole("group", { name: "言語 / Language" });
    const ja = screen.getByRole("button", { name: "日本語" });
    const en = screen.getByRole("button", { name: "English" });
    const classesOf = (el: HTMLElement) => el.className.split(/\s+/);

    expect(group).toHaveClass("bg-neutral-100");
    expect(ja).toHaveClass(...SEGMENT_SELECTED_CLASS.split(" "));
    expect(en).toHaveClass(...SEGMENT_UNSELECTED_CLASS.split(" "));
    expect(en).not.toHaveClass("bg-primary");
    for (const button of [ja, en]) {
      expect(classesOf(button)).not.toContain("focus-visible:ring-primary/40");
      expect(classesOf(button)).not.toContain("hover:bg-accent");
      expect(classesOf(button)).not.toContain("hover:text-accent-foreground");
    }
  });
});
