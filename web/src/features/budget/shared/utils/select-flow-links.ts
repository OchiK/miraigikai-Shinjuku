import type { FundingKey } from "../types";
import type { FundingLink } from "./build-funding-flow";

export type FlowSelection =
  | { side: "funding"; id: FundingKey }
  | { side: "spending"; id: string };

export function isSameSelection(
  a: FlowSelection | null,
  b: FlowSelection
): boolean {
  return a?.side === b.side && a.id === b.id;
}

/** 選んだ財源・使い道につながる帯だけを返す。未選択ならすべて返す */
export function selectFlowLinks(
  links: readonly FundingLink[],
  selection: FlowSelection | null
): FundingLink[] {
  return links.filter(
    (link) =>
      !selection ||
      (selection.side === "funding"
        ? link.key === selection.id
        : link.name === selection.id)
  );
}
