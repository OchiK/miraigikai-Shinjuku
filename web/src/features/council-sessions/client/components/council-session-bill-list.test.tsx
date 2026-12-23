// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { CouncilSession } from "../../shared/types";
import { CouncilSessionBillList } from "./council-session-bill-list";

// フィルター付き一覧はこのテストの対象外（見出しだけを確かめる）
vi.mock("./bill-list-with-status-filter", () => ({
  BillListWithStatusFilter: () => null,
}));

const makeSession = (isActive: boolean): CouncilSession => ({
  id: "s3",
  name: "令和8年第3回定例会",
  slug: "r8-3",
  council_url: null,
  start_date: "2026-09-01",
  end_date: "2026-10-15",
  is_active: isActive,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
});

const renderList = (isActive: boolean, isInSession: boolean) =>
  render(
    <CouncilSessionBillList
      session={makeSession(isActive)}
      bills={[]}
      isInSession={isInSession}
    />
  );

describe("CouncilSessionBillList のヘッダー", () => {
  it("会期中は、最新バッジと審議中の説明を出す", () => {
    renderList(true, true);

    expect(
      screen.getByRole("heading", { level: 1, name: /令和8年第3回定例会/ })
    ).toBeInTheDocument();
    expect(screen.getByText("最新")).toBeInTheDocument();
    expect(
      screen.getByText("現在審議されている議案の一覧")
    ).toBeInTheDocument();
  });

  it("最新の定例会でも、閉会後は「現在審議されている」と書かない", () => {
    renderList(true, false);

    expect(screen.getByText("最新")).toBeInTheDocument();
    expect(
      screen.queryByText("現在審議されている議案の一覧")
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("この定例会に提出された議案の一覧")
    ).toBeInTheDocument();
  });

  it("過去の定例会も会期名を見出しにし、最新バッジは出さない", () => {
    renderList(false, false);

    expect(
      screen.getByRole("heading", { level: 1, name: "令和8年第3回定例会" })
    ).toBeInTheDocument();
    expect(screen.queryByText("最新")).not.toBeInTheDocument();
    expect(screen.getByText("2026.9.1〜2026.10.15")).toBeInTheDocument();
  });
});
