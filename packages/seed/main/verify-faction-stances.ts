// 会派賛否 seed を、出典の「議案の概要と審議結果」PDFと突き合わせる（ネットワークを使う手動検証）。
//
//   pnpm --filter @mirai-gikai/seed verify:faction-stances
//
// PDFの表は extract-faction-stances.py（pdfplumber）で読む。事前に `pip install pdfplumber`。
// 列見出し・議案名・○×を1行ずつ比べ、1件でも違えば終了コード1で止まる。
// 列ずれは件数のテストでは見つからないため、seed を変えたら必ず実行すること。

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  compareStanceTable,
  dropUnseededRows,
  type ExtractedStanceTable,
  FACTION_STANCE_SOURCES,
  R8_1_VOTE_COLUMNS,
  r8_1BillVotes,
  R8_2_VOTE_COLUMNS,
  r8_2BillVotes,
  R8_3_UNSEEDED_ROWS,
  R8_3_VOTE_COLUMNS,
  r8_3BillVotes,
  R8_4_UNSEEDED_ROWS,
  R8_4_VOTE_COLUMNS,
  r8_4BillVotes,
} from "./shinjuku-faction-stances";

/** PDFを一時ディレクトリに落として表を読み、ディレクトリは必ず消す */
async function extractTableFromUrl(url: string): Promise<ExtractedStanceTable> {
  const option = process.argv.indexOf("--pdf-dir");
  if (option !== -1) {
    const directory = process.argv[option + 1];
    if (!directory) throw new Error("--pdf-dir requires a directory");
    const name = new URL(url).pathname.split("/").at(-1)!;
    const path = [
      join(directory, "prior-results", name),
      join(directory, "pdf", name),
      join(directory, name),
    ].find(existsSync);
    if (!path) throw new Error(`Archived PDF missing: ${name}`);
    return JSON.parse(
      execFileSync(
        "python3",
        [
          fileURLToPath(
            new URL("./extract-faction-stances.py", import.meta.url)
          ),
          path,
        ],
        { encoding: "utf8" }
      )
    );
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  const dir = mkdtempSync(join(tmpdir(), "faction-stances-"));
  try {
    const pdfPath = join(dir, "source.pdf");
    writeFileSync(pdfPath, Buffer.from(await res.arrayBuffer()));
    const script = fileURLToPath(
      new URL("./extract-faction-stances.py", import.meta.url)
    );
    const stdout = execFileSync("python3", [script, pdfPath], {
      encoding: "utf8",
    });
    return JSON.parse(stdout) as ExtractedStanceTable;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function verifySession(
  sessionSlug: "r8-1" | "r8-2" | "r8-3" | "r8-4",
  columns: readonly { heading: string }[],
  votes: typeof r8_1BillVotes,
  unseeded?: { titles: readonly string[]; tableRows: number }
) {
  const source = FACTION_STANCE_SOURCES[sessionSlug];
  if (!source) throw new Error(`出典が見つかりません: ${sessionSlug}`);
  console.log(`=== ${sessionSlug}: ${source.label} ===\n${source.url}\n`);
  const extracted = await extractTableFromUrl(source.url);
  const problems: string[] = [];
  let table = extracted;
  if (unseeded) {
    const dropped = dropUnseededRows(extracted, unseeded, votes.length);
    problems.push(...dropped.problems);
    table = dropped.table;
    console.log(
      `seed に入れない${extracted.rows.length - table.rows.length}行を件名で除いた`
    );
  }
  problems.push(...compareStanceTable(table, votes, columns));

  const headings = columns.map((c) => c.heading);
  console.log(`照合: ${votes.length}議案 × ${headings.length}会派`);
  console.log("全会一致でない議案（PDFの×の位置を目で確認すること）:");
  for (const bill of votes.filter((b) => b.marks.includes("×"))) {
    const names = [...bill.marks].flatMap((mark, i) =>
      mark === "×" ? [headings[i]] : []
    );
    console.log(`  ${bill.titleInSource}: 反対 ${names.join("・")}`);
  }

  if (problems.length > 0) {
    console.error(
      `\n${sessionSlug} 不一致 ${problems.length}件:\n${problems.join("\n")}`
    );
    return false;
  }
  console.log(`\n${sessionSlug} 不一致なし\n`);
  return true;
}

async function main() {
  const r8_1Ok = await verifySession("r8-1", R8_1_VOTE_COLUMNS, r8_1BillVotes);
  const r8_2Ok = await verifySession("r8-2", R8_2_VOTE_COLUMNS, r8_2BillVotes);
  const r8_3Ok = await verifySession(
    "r8-3",
    R8_3_VOTE_COLUMNS,
    r8_3BillVotes,
    R8_3_UNSEEDED_ROWS
  );

  const r8_4Ok = await verifySession(
    "r8-4",
    R8_4_VOTE_COLUMNS,
    r8_4BillVotes,
    R8_4_UNSEEDED_ROWS
  );
  if (!r8_1Ok || !r8_2Ok || !r8_3Ok || !r8_4Ok) {
    process.exit(1);
  }
  console.log("全会期の会派賛否照合が成功しました");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
