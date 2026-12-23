// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { EXPENDITURE } from "../../shared/budget-data";
import { getBudgetMessages } from "../../shared/budget-messages";
import { buildFundingFlow } from "../../shared/utils/build-funding-flow";
import { BudgetFlowChart } from "./budget-flow-chart";

function renderChart(locale: "ja" | "en" = "ja") {
  render(
    <BudgetFlowChart
      flow={buildFundingFlow(EXPENDITURE)}
      messages={getBudgetMessages(locale).flow}
      locale={locale}
    />
  );
  return userEvent.setup();
}

afterEach(cleanup);

describe("BudgetFlowChart", () => {
  it("使い道を選ぶと財源の内訳を示し、もう一度押すと解除する", async () => {
    const user = renderChart();
    const welfare = screen.getByRole("button", { name: /福祉費/ });
    expect(screen.getByRole("status")).toBeEmptyDOMElement();

    await user.click(welfare);
    expect(welfare).toHaveAttribute("aria-pressed", "true");
    const rows = within(screen.getByRole("status")).getAllByRole("listitem");
    expect(rows.map((row) => row.textContent)).toEqual([
      "一般財源218.5億円44.0%",
      "国・都支出金275.8億円55.5%",
      "その他2.5億円0.5%",
    ]);

    await user.click(welfare);
    expect(welfare).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("財源を選ぶと、使い道の金額がその財源からの額に変わる", async () => {
    const user = renderChart();
    await user.click(screen.getByRole("button", { name: /特別区債/ }));

    expect(screen.getByRole("status")).toHaveTextContent("1.3%");
    expect(screen.getByRole("button", { name: /教育費/ })).toHaveTextContent(
      "5.5億円"
    );
    expect(screen.getByRole("button", { name: /福祉費/ })).toHaveTextContent(
      "0円"
    );
  });

  it("解除ボタンを押すと、選んでいた項目へフォーカスが戻る", async () => {
    const user = renderChart("en");
    const bonds = screen.getByRole("button", { name: /City bonds/ });
    await user.click(bonds);
    await user.click(screen.getByRole("button", { name: "Clear selection" }));

    expect(bonds).toHaveAttribute("aria-pressed", "false");
    expect(bonds).toHaveFocus();
  });
});
