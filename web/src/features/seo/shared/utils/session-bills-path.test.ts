import { describe, expect, it } from "vitest";
import { getSessionBillsPath } from "./session-bills-path";

describe("会期の議案一覧パス", () => {
  it("有効なスラッグから議案一覧のパスを返す", () => {
    expect(getSessionBillsPath({ slug: "r8-3" })).toBe("/sessions/r8-3/bills");
  });

  it("会期がない場合はパスを返さない", () => {
    expect(getSessionBillsPath(null)).toBeNull();
    expect(getSessionBillsPath(undefined)).toBeNull();
  });

  it.each([
    null,
    "",
    "  ",
    "\t\n",
  ])("スラッグが未設定または空白の場合はパスを返さない（%j）", (slug) => {
    expect(getSessionBillsPath({ slug })).toBeNull();
  });
});
