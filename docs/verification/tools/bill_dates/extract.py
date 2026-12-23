"""会議録から、議案ごとの上程日・委員会採決日・本会議採決日を取り出す。

使い方: python3 -I extract.py <raw-json-dir> <inventory.json> <out.csv> <out.ts>

- raw-json-dir: fetch_minutes.sh が保存した s<council>.json / m<council>-<schedule>.json
- inventory.json: dump_inventory.ts の出力（slug・識別名・議決・付託省略）

日付は「議題とします」「〜すべきものと決定しました」「可決されました」などの
議事進行の発言からだけ取る。議案番号が話に出ただけの日は使わない。
本会議の発言が名指しする委員会の会議録が1つでも無ければ、委員会の日付は空にする。
CSV の committee_missing は、本会議の報告に名前があるのに採決を確認できない委員会。
一括議題では、その議案の付託先ではない委員会も含みうる（R8-3 第65・66号の環境建設）。
1件でも突合に失敗したら、CSVを書かずに終了する。
"""

import csv
import html
import json
import re
import sys
import unicodedata
from pathlib import Path

PLENARY = {"r8-1": 3163, "r8-2": 3193, "r8-3": 3215}

# 会期中に議案を審査した委員会の会議録（council_id）
COMMITTEES = {
    "r8-1": {
        "総務区民": [3152, 3164],
        "福祉健康": [3155, 3160],
        "環境建設": [3166, 3171],
        "文教子ども家庭": [3154, 3158],
        "予算特別": [3170],
        "防災等安全対策特別": [3162],
        "文化観光産業等特別": [3157],
        "本庁舎対策等特別": [3159],
    },
    "r8-2": {
        "総務区民": [3184],
        "福祉健康": [3183],
        "環境建設": [3187],
        "文教子ども家庭": [3190],
        "防災等安全対策特別": [3188],
        "文化観光産業等特別": [3189],
    },
    # 環境建設委員会の10月分は、取得時点で会議録検索システムに無い
    "r8-3": {
        "総務区民": [3206, 3210],
        "福祉健康": [3202, 3209],
        "環境建設": [3217],
        "文教子ども家庭": [3205, 3213],
        "決算特別": [3216],
        "防災等安全対策特別": [3203, 3211],
        "文化観光産業等特別": [3204, 3212],
    },
}

BILL = r"(?:議員提出議案第\d+号|第\d+号議案|承認第\d+号|認定第\d+号|同意第\d+号|諮問第\d+号)"
PLENARY_RESULT = re.compile(
    r"(可決されました|否決されました|承認されました|認定されました"
    r"|同意することに決定しました|諮問のとおり決定しました)"
)
RESULT_LABEL = {
    "可決されました": "原案可決",
    "否決されました": "否決",
    "承認されました": "承認",
    "認定されました": "認定",
    "同意することに決定しました": "同意",
    "諮問のとおり決定しました": "決定",
}
COMMITTEE_RESULT = re.compile(
    r"(?:可決|否決|承認|認定)(?:す|する)べきもの(?:と|で)決定(?:を)?(?:いた)?しました"
)
URL = (
    "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html"
    "?council_id={}&schedule_id={}&minute_id={}"
)


TS_HEADER = """\
/**
 * 議案ごとの上程日・委員会採決日・本会議採決日（slug 引き）。
 *
 * docs/verification/tools/bill_dates/extract.py が会議録から生成する。手で直さない。
 * 出典の発言は docs/verification/20261224_1200_bill-event-dates.csv。
 * committee_decided_on は、付託先の全委員会が採決を終えた日。付託を省略した議案と、
 * 会議録が未公開の委員会を含む議案は null。会議録が未公開の会期は載せない。
 */
export interface BillEventDates {
  submitted_on: string;
  committee_decided_on: string | null;
  decided_on: string;
}

export const billEventDatesBySlug: Readonly<Record<string, BillEventDates>> = {
"""


def normalize(body):
    text = html.unescape(re.sub(r"<[^>]+>", "", body))
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", text))


def load(raw, council):
    """(日付, schedule_id, [(minute_id, 本文)]) を日付順に返す。"""
    schedules = json.loads((raw / f"s{council}.json").read_text())["council_schedules"]
    days = []
    for schedule in schedules:
        sid = schedule["schedule_id"]
        data = json.loads((raw / f"m{council}-{sid}.json").read_text())
        minutes = [(m["minute_id"], normalize(m["body"])) for m in data["tenant_minutes"]]
        found = re.search(r"令和(\d+)年(\d+)月(\d+)日", "".join(t for _, t in minutes[:3]))
        label = re.search(r"(\d+)月(\d+)日", unicodedata.normalize("NFKC", schedule["name"]))
        if not found or (found[2], found[3]) != (label[1].lstrip("0"), label[2].lstrip("0")):
            raise SystemExit(f"開催日が読めない: {council}-{sid} {schedule['name']}")
        date = f"{2018 + int(found[1])}-{int(found[2]):02}-{int(found[3]):02}"
        days.append((date, sid, minutes))
    return sorted(days)


def plenary_events(raw, session):
    """本会議を「議題とします」ごとに区切り、上程と採決を議案別に集める。"""
    submitted, decided = {}, {}
    for date, sid, minutes in load(raw, PLENARY[session]):
        batches = []
        for mid, text in minutes:
            if re.match(r"○(副)?議長", text) and re.search(r"議題とします", text):
                batches.append([])
            if batches:
                batches[-1].append((mid, text))
        for batch in batches:
            bills = [m[1] for _, t in batch if (m := re.match(rf"△({BILL})", t))]
            if not bills:
                continue
            head = batch[0][0]
            body = "".join(t for _, t in batch)
            report = re.search(r"なお、([^。]*?)(?:の各)?委員会審査報告書は", body)
            results = [(mid, r) for mid, t in batch for r in PLENARY_RESULT.findall(t)]
            for bill in bills:
                peers = [b for b in bills if b != bill]
                if not report:
                    submitted.setdefault(bill, []).append(
                        (date, URL.format(PLENARY[session], sid, head))
                    )
                if results:
                    labels = {RESULT_LABEL[r] for _, r in results}
                    if len(labels) != 1:
                        raise SystemExit(f"1つの議題に複数の結果: {session} {bill} {labels}")
                    names = report[1].split("、") if report else []
                    decided.setdefault(bill, []).append(
                        (
                            date,
                            URL.format(PLENARY[session], sid, results[0][0]),
                            labels.pop(),
                            names,
                            "委員会付託を省略" in body,
                            peers,
                        )
                    )
    return submitted, decided


def committee_events(raw, session):
    """(委員会名 → 議案 → [(採決日, 出典)], 委員会名 → 会議録に出てくる議案)"""
    events, mentioned = {}, {}
    for name, councils in COMMITTEES[session].items():
        for council in councils:
            for date, sid, minutes in load(raw, council):
                for mid, text in minutes:
                    mentioned.setdefault(name, set()).update(expand(text))
                    for sentence in re.split(r"。", text):
                        if not COMMITTEE_RESULT.search(sentence):
                            continue
                        for bill in expand(sentence):
                            events.setdefault(name, {}).setdefault(bill, set()).add(
                                (date, URL.format(council, sid, mid))
                            )
    return events, mentioned


def expand(sentence):
    """「第1号議案から第4号議案まで」を1件ずつに広げる。"""
    bills = re.findall(BILL, sentence)
    for start, end in re.findall(rf"({BILL})から({BILL})まで", sentence):
        prefix, first = re.match(r"(\D+)(\d+)", start).groups()
        suffix = re.search(r"\d+(\D+)$", start)[1]
        last = int(re.search(r"\d+", end)[0])
        bills += [f"{prefix}{n}{suffix}" for n in range(int(first), last + 1)]
    return dict.fromkeys(bills)


def main():
    raw, inventory_path, out, ts = map(Path, sys.argv[1:5])
    inventory = json.loads(inventory_path.read_text())
    errors, rows = [], []
    for session in PLENARY:
        submitted, decided = plenary_events(raw, session)
        committees, mentioned = committee_events(raw, session)
        for item in (i for i in inventory if i["session"] == session):
            bill = unicodedata.normalize("NFKC", item["label"])
            where = f"{session} {bill}"
            first, last = submitted.get(bill, []), decided.get(bill, [])
            if len(first) != 1 or len(last) != 1:
                errors.append(f"{where}: 上程{len(first)}件・採決{len(last)}件")
                continue
            date, url, result, names, omitted, peers = last[0]
            # 一括議題では、報告書の委員会名が議題全体の合計になる。同じ議題の別の議案を
            # 採決し、この議案には会議録で一度も触れていない委員会だけを付託先から外す。
            # 触れていれば、採決を確認できない委員会（committee_missing）として残す。
            # 外した委員会は、人が確かめられるよう CSV に残す。
            reported = names
            names = [
                n
                for n in names
                if bill in mentioned.get(n, set())
                or not any(p in committees.get(n, {}) for p in peers)
            ]
            if result != item["decision"]:
                errors.append(f"{where}: 議決 {result} != {item['decision']}")
            if omitted != item["omitted"] or omitted == bool(names):
                errors.append(f"{where}: 付託省略 {omitted} / 報告書 {names}")
            votes, missing = [], []
            for name in names:
                if name not in COMMITTEES[session]:
                    errors.append(f"{where}: 未登録の委員会 {name}")
                    continue
                hits = sorted(committees.get(name, {}).get(bill, []))
                if len({d for d, _ in hits}) > 1:
                    errors.append(f"{where}: {name} の採決が複数日 {hits}")
                (votes.append(hits[-1]) if hits else missing.append(name))
            committee = max(votes) if votes and not missing else ("", "")
            days = [d for d in (first[0][0], committee[0], date) if d]
            if days != sorted(days):
                errors.append(f"{where}: 日付の順序 {days}")
            rows.append(
                {
                    "slug": item["slug"],
                    "bill_number": item["label"],
                    "submitted_on": first[0][0],
                    "submitted_source": first[0][1],
                    "committees": "・".join(names),
                    "committee_decided_on": committee[0],
                    "committee_source": committee[1],
                    "committee_missing": "・".join(missing),
                    "committees_excluded": "・".join(
                        n for n in reported if n not in names
                    ),
                    "decided_on": date,
                    "decided_source": url,
                    "decision": result,
                }
            )
    for row in rows:
        if row["committee_missing"]:
            print("委員会の採決を確認できない:", row["slug"], row["committee_missing"])
    if errors:
        raise SystemExit("\n".join(["突合に失敗:"] + errors))
    with out.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    lines = []
    for row in rows:
        lines.append(f'  "{row["slug"]}": {{')
        for key in ("submitted_on", "committee_decided_on", "decided_on"):
            lines.append(f"    {key}: {json.dumps(row[key] or None)},")
        lines.append("  },")
    ts.write_text(TS_HEADER + "\n".join(lines) + "\n};\n")
    print(len(rows), "件を書き出した")


main()
