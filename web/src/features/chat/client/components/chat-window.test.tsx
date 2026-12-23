// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BillWithContent } from "@/features/bills/shared/types";
import { ChatWindow } from "./chat-window";

vi.mock("@/hooks/use-is-desktop", () => ({
  useIsDesktop: () => true,
}));

vi.mock("@/hooks/use-viewport-height", () => ({
  useViewportHeight: () => 800,
}));

vi.mock("./system-message", () => ({
  SystemMessage: () => null,
}));

vi.mock("use-stick-to-bottom", () => ({
  useStickToBottomContext: () => ({ scrollToBottom: vi.fn() }),
}));

vi.mock("@/components/ai-elements/conversation", () => ({
  Conversation: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  ConversationContent: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  ConversationScrollButton: () => null,
}));

const bill = {
  id: "bill-1",
  name: "議案第1号",
  bill_content: { title: "テスト議案" },
} as unknown as BillWithContent;

const chatState = {
  messages: [],
  sendMessage: vi.fn(),
  status: "ready",
  error: undefined,
} as unknown as ReturnType<typeof import("@ai-sdk/react").useChat>;

/** 横並びにする幅かどうか（jsdom に matchMedia が無い）。返り値で幅を変える */
function stubViewport(isWide: boolean) {
  const listeners = new Set<(event: { matches: boolean }) => void>();
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: isWide,
    media: query,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }));
  return (matches: boolean) =>
    act(() => {
      for (const listener of listeners) listener({ matches });
    });
}

describe("ChatWindow", () => {
  beforeEach(() => stubViewport(false));
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("議案名とチャット専用の言語切り替えをヘッダーに表示する", () => {
    const onLocaleChange = vi.fn();
    render(
      <ChatWindow
        billContext={bill}
        chatState={chatState}
        difficultyLevel="normal"
        isOpen
        locale="ja"
        onClose={vi.fn()}
        onLocaleChange={onLocaleChange}
        sessionId="session-1"
      />
    );

    expect(screen.getByText("議案第1号")).toBeTruthy();
    const languageGroup = screen.getByRole("group", {
      name: "チャットの表示言語",
    });
    expect(languageGroup).toBeTruthy();
    expect(
      screen
        .getByRole("button", { name: "日本語" })
        .getAttribute("aria-pressed")
    ).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(onLocaleChange).toHaveBeenCalledWith("en");
  });

  describe("広い画面での横並び", () => {
    function renderAtWidth(isWide: boolean) {
      const setWide = stubViewport(isWide);
      const onClose = vi.fn();
      const props = {
        billContext: bill,
        chatState,
        difficultyLevel: "normal",
        onClose,
        sessionId: "session-1",
      };
      const tree = (isOpen: boolean) => (
        <>
          <button type="button">起動</button>
          <ChatWindow {...props} isOpen={isOpen} />
        </>
      );
      const view = render(tree(false));
      const opener = screen.getByText("起動");
      opener.focus();
      const focus = vi.spyOn(opener, "focus");
      view.rerender(tree(true));
      return {
        onClose,
        opener,
        focus,
        setWide,
        close: () => view.rerender(tree(false)),
      };
    }
    const isShifted = () =>
      "chatSideBySide" in document.documentElement.dataset;
    // Radix は外側の操作の監視と、閉じた後のフォーカス移動を次のタスクで行う
    const nextTask = () => act(() => new Promise((r) => setTimeout(r, 0)));

    it("開いている間だけ本文を寄せ、本文を操作しても閉じない", async () => {
      const { onClose, opener, close } = renderAtWidth(true);
      expect(isShifted()).toBe(true);

      await nextTask();
      fireEvent.pointerDown(document.body);
      fireEvent.click(document.body);
      opener.focus();
      fireEvent.keyDown(opener, { key: "Escape" });
      expect(onClose).not.toHaveBeenCalled();

      screen.getByRole("textbox").focus();
      fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });
      expect(onClose).toHaveBeenCalled();

      close();
      expect(isShifted()).toBe(false);
    });

    it("閉じると、読んでいた位置を動かさずに起動元へフォーカスを戻す", async () => {
      const { opener, focus, close } = renderAtWidth(true);
      await nextTask();
      close();
      await nextTask();

      expect(document.activeElement).toBe(opener);
      expect(focus).toHaveBeenLastCalledWith({ preventScroll: true });
    });

    it("開いたまま幅が変わっても、フォーカスの戻り先を失わない", async () => {
      const { opener, setWide, close } = renderAtWidth(true);
      await nextTask();
      setWide(false);
      await nextTask();
      expect(isShifted()).toBe(false);
      expect(document.activeElement).toBe(screen.getByRole("textbox"));

      close();
      await nextTask();
      expect(document.activeElement).toBe(opener);
    });

    it("横並びのときだけ、Tab をパネル内で循環させない", async () => {
      const { setWide } = renderAtWidth(true);
      await nextTask();
      const first = () => screen.getByRole("button", { name: "日本語" });
      first().focus();
      // fireEvent は preventDefault されると false を返す
      expect(fireEvent.keyDown(first(), { key: "Tab", shiftKey: true })).toBe(
        true
      );

      setWide(false);
      await nextTask();
      first().focus();
      expect(fireEvent.keyDown(first(), { key: "Tab", shiftKey: true })).toBe(
        false
      );
    });

    it("狭い画面では本文を寄せず、外側の操作で閉じる", async () => {
      const { onClose } = renderAtWidth(false);
      expect(isShifted()).toBe(false);

      await nextTask();
      fireEvent.pointerDown(document.body);
      fireEvent.click(document.body);
      expect(onClose).toHaveBeenCalled();
    });
  });
});
