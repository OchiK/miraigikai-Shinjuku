import "server-only";

import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  summary: string;
  unit: string;
  columns: string[];
  rows: { name: string; values: number[] }[];
  total: { name: string; values: number[] };
};

const number = (value: number) =>
  value.toLocaleString("ja-JP").replace("-", "−");

function NumberCell({ children }: { children: ReactNode }) {
  return (
    <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
      {children}
    </td>
  );
}

/** 図と同じ内容を、予算書どおりの千円単位で示す表。既定では閉じておく */
export function BudgetTable({ summary, unit, columns, rows, total }: Props) {
  const [categoryLabel, ...valueLabels] = columns;
  return (
    <details className="group rounded-md bg-mirai-surface-sunken">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-md px-4 py-2 font-bold text-mirai-accent-text text-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-mirai-accent-text [&::-webkit-details-marker]:hidden">
        <span>{summary}</span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 transition-transform group-open:rotate-180"
          strokeWidth={2.75}
        />
      </summary>
      <section
        aria-label={summary}
        className="overflow-x-auto px-1 pb-4 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-mirai-accent-text"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: 横スクロールする表をキーボードでも動かせるようにする
        tabIndex={0}
      >
        <table className="w-full text-mirai-text text-sm">
          <caption className="px-3 pb-2 text-right text-mirai-text-muted text-xs">
            {unit}
          </caption>
          <thead>
            <tr className="text-mirai-text-muted text-xs">
              <th scope="col" className="px-3 py-2 text-left">
                {categoryLabel}
              </th>
              {valueLabels.map((label) => (
                <th
                  key={label}
                  scope="col"
                  className="whitespace-nowrap px-3 py-2 text-right"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name} className="even:bg-neutral-100">
                <th
                  scope="row"
                  lang="ja"
                  className="min-w-32 px-3 py-2 text-left font-normal"
                >
                  {row.name}
                </th>
                {row.values.map((value, i) => (
                  <NumberCell key={valueLabels[i]}>{number(value)}</NumberCell>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-bold">
              <th scope="row" className="px-3 py-2 text-left">
                {total.name}
              </th>
              {total.values.map((value, i) => (
                <NumberCell key={valueLabels[i]}>{number(value)}</NumberCell>
              ))}
            </tr>
          </tfoot>
        </table>
      </section>
    </details>
  );
}
