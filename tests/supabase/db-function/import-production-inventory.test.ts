import type { Json } from "../../../packages/supabase/types/supabase.types";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  adminClient,
  getAnonClient,
  createTestUser,
  getAuthenticatedClient,
  cleanupTestUser,
} from "../utils";

const runId = `itest-production-rpc-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
const sessionSlug = `${runId}-session`;
const billSlug = `${runId}-bill`;
const factionName = `${runId}-faction`;
const committeeName = `${runId}-committee`;
const memberName = `${runId}-member`;
const rosterKey = `${runId}-roster`;
const rosterUrl = `https://example.com/council-roster/${runId}`;

describe("import_production_inventory", () => {
  afterAll(async () => {
    await adminClient.from("bills").delete().eq("slug", billSlug);
    await adminClient.from("council_sessions").delete().eq("slug", sessionSlug);
  });

  it("後続データが不正な場合、先に行った upsert もロールバックする", async () => {
    const { error } = await adminClient.rpc("import_production_inventory", {
      p_council_sessions: [
        {
          name: `トランザクションテスト ${runId}`,
          slug: sessionSlug,
          council_url: null,
          start_date: "2026-09-19",
          end_date: null,
          is_active: false,
        },
      ],
      p_tags: [],
      p_bills: [
        {
          name: `トランザクションテスト議案 ${runId}`,
          bill_number: `${runId}-1`,
          slug: billSlug,
          status: "submitted",
          status_note: null,
          publish_status: "draft",
          published_at: null,
          is_featured: false,
          is_review_completed: false,
          thumbnail_url: null,
          pdf_url: null,
          overview_pdf_url: null,
          source_page_url: null,
          decision_source_url: null,
        },
      ],
      p_bill_contents: [
        {
          bill_slug: billSlug,
          difficulty_level: "normal",
          title: "ロールバックテスト",
          summary: "ロールバックテスト",
          content: "ロールバックテスト",
        },
      ],
      p_bills_tags: [],
      p_bill_session_slug: sessionSlug,
      p_factions: [
        {
          name: factionName,
          display_name: `テスト会派 ${runId}`,
          alternative_names: [],
          logo_url: null,
          sort_order: 1,
          is_active: true,
        },
      ],
      p_committees: [
        {
          name: committeeName,
          description: null,
          sort_order: 1,
          is_active: true,
        },
      ],
      p_council_members: [
        {
          name: memberName,
          name_kana: `${runId}-member-kana`,
          faction_name: factionName,
          faction_role: null,
          roster_key: rosterKey,
          official_url: rosterUrl,
          website_url: null,
          terms: 1,
          sort_order: 1,
          is_active: true,
        },
      ],
      p_council_member_committees: [
        {
          member_name: memberName,
          committee_name: `${runId}-unknown-committee`,
          role: "委員",
        },
      ],
      p_council_roster_key: rosterKey,
    });

    expect(error?.message).toContain(
      "one or more council-member committee links reference an unknown natural key"
    );

    const { data: session, error: sessionError } = await adminClient
      .from("council_sessions")
      .select("id")
      .eq("slug", sessionSlug)
      .maybeSingle();
    if (sessionError) throw new Error(sessionError.message);

    const { data: bill, error: billError } = await adminClient
      .from("bills")
      .select("id")
      .eq("slug", billSlug)
      .maybeSingle();
    if (billError) throw new Error(billError.message);

    const { data: faction, error: factionError } = await adminClient
      .from("factions")
      .select("id")
      .eq("name", factionName)
      .maybeSingle();
    if (factionError) throw new Error(factionError.message);

    const { data: member, error: memberError } = await adminClient
      .from("council_members")
      .select("id")
      .eq("name", memberName)
      .maybeSingle();
    if (memberError) throw new Error(memberError.message);

    expect(session).toBeNull();
    expect(bill).toBeNull();
    expect(faction).toBeNull();
    expect(member).toBeNull();
  });

  it("複数会期の議案を正しい会期へ紐づけ、結果更新でも既存解説を残す", async () => {
    const firstSessionSlug = `${runId}-multi-r8-2`;
    const secondSessionSlug = `${runId}-multi-r8-3`;
    const firstBillSlug = `${runId}-multi-bill-r8-2`;
    const secondBillSlug = `${runId}-multi-bill-r8-3`;
    const sessions = [
      {
        name: `複数会期テスト1 ${runId}`,
        slug: firstSessionSlug,
        council_url: null,
        start_date: "2026-06-10",
        end_date: "2026-06-19",
        is_active: false,
      },
      {
        name: `複数会期テスト2 ${runId}`,
        slug: secondSessionSlug,
        council_url: null,
        start_date: "2026-09-16",
        end_date: "2026-10-15",
        is_active: false,
      },
    ];
    const bill = (slug: string, number: string, status = "submitted") => ({
      name: `複数会期テスト議案 ${number}`,
      bill_number: `${runId}-${number}`,
      slug,
      status,
      status_note: null,
      publish_status: "coming_soon",
      published_at: null,
      is_featured: false,
      is_review_completed: false,
      thumbnail_url: null,
      pdf_url: null,
      overview_pdf_url: null,
      source_page_url: null,
      decision_source_url: null,
    });
    const baseArgs = {
      p_council_sessions: sessions,
      p_tags: [],
      p_bills: [
        bill(firstBillSlug, "第1号議案"),
        bill(secondBillSlug, "第2号議案"),
      ],
      p_bill_contents: [
        {
          bill_slug: firstBillSlug,
          difficulty_level: "normal",
          title: "既存解説1",
          summary: "既存解説1",
          content: "既存解説1",
        },
        {
          bill_slug: secondBillSlug,
          difficulty_level: "normal",
          title: "既存解説2",
          summary: "既存解説2",
          content: "既存解説2",
        },
      ],
      p_bills_tags: [],
      p_bill_session_slug: firstSessionSlug,
      p_factions: [],
      p_committees: [],
      p_council_members: [],
      p_council_member_committees: [],
      p_council_roster_key: `${runId}-multi-roster`,
      p_council_member_questions: [],
      p_faction_stances: [],
      p_bill_sessions: [
        {
          bill_slug: firstBillSlug,
          council_session_slug: firstSessionSlug,
        },
        {
          bill_slug: secondBillSlug,
          council_session_slug: secondSessionSlug,
        },
      ],
    };

    try {
      const first = await adminClient.rpc(
        "import_production_inventory",
        baseArgs
      );
      expect(first.error).toBeNull();

      const { data: imported, error: importedError } = await adminClient
        .from("bills")
        .select("slug, status, council_sessions(slug)")
        .in("slug", [firstBillSlug, secondBillSlug]);
      if (importedError) throw new Error(importedError.message);
      expect(imported).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            slug: firstBillSlug,
            council_sessions: { slug: firstSessionSlug },
          }),
          expect.objectContaining({
            slug: secondBillSlug,
            council_sessions: { slug: secondSessionSlug },
          }),
        ])
      );

      const second = await adminClient.rpc("import_production_inventory", {
        ...baseArgs,
        p_bills: [
          bill(firstBillSlug, "第1号議案"),
          {
            ...bill(secondBillSlug, "第2号議案", "approved"),
            status_note: "本会議で原案可決",
            submitted_on: "2026-06-11",
            committee_decided_on: "2026-06-15",
            decided_on: "2026-06-19",
          },
        ],
        p_bill_contents: [],
      });
      expect(second.error).toBeNull();

      const { data: updated, error: updatedError } = await adminClient
        .from("bills")
        .select(
          "id, slug, status, status_note, submitted_on, committee_decided_on, decided_on"
        )
        .eq("slug", secondBillSlug)
        .single();
      if (updatedError) throw new Error(updatedError.message);
      expect(updated).toMatchObject({
        status: "approved",
        status_note: "本会議で原案可決",
        submitted_on: "2026-06-11",
        committee_decided_on: "2026-06-15",
        decided_on: "2026-06-19",
      });

      // 日付だけの訂正も反映する（is distinct from の比較に3列が入っていること）
      for (const correction of [
        { submitted_on: "2026-06-10" },
        { committee_decided_on: null },
        { decided_on: "2026-06-18" },
      ]) {
        const { data: before } = await adminClient
          .from("bills")
          .select(
            "name, bill_number, slug, status, status_note, publish_status, published_at, is_featured, is_review_completed, thumbnail_url, pdf_url, overview_pdf_url, source_page_url, decision_source_url, submitted_on, committee_decided_on, decided_on"
          )
          .eq("slug", secondBillSlug)
          .single();
        const corrected = await adminClient.rpc("import_production_inventory", {
          ...baseArgs,
          p_bills: [
            bill(firstBillSlug, "第1号議案"),
            { ...before, ...correction, slug: secondBillSlug },
          ],
          p_bill_contents: [],
        });
        expect(corrected.error).toBeNull();
        const { data: after } = await adminClient
          .from("bills")
          .select("submitted_on, committee_decided_on, decided_on")
          .eq("slug", secondBillSlug)
          .single();
        expect(after).toMatchObject(correction);
      }

      const { data: preserved, error: preservedError } = await adminClient
        .from("bill_contents")
        .select("title, summary, content")
        .eq("bill_id", updated.id)
        .eq("difficulty_level", "normal")
        .single();
      if (preservedError) throw new Error(preservedError.message);
      expect(preserved).toEqual({
        title: "既存解説2",
        summary: "既存解説2",
        content: "既存解説2",
      });
    } finally {
      await adminClient
        .from("bills")
        .delete()
        .in("slug", [firstBillSlug, secondBillSlug]);
      await adminClient
        .from("council_sessions")
        .delete()
        .in("slug", [firstSessionSlug, secondSessionSlug]);
    }
  });

  describe("議員の質問要約（12引数版）", () => {
    const questionRunId = `${runId}-questions`;
    const qFaction = `${questionRunId}-faction`;
    const qMember = `${questionRunId}-member`;
    const qRosterKey = `${questionRunId}-roster`;

    const qSessionSlug = `${questionRunId}-session`;

    // seed 済みの会期に頼らず、テスト専用の会期を毎回 upsert する（CI は空のDB）
    const baseArgs = () => ({
      p_council_sessions: [
        {
          name: `質問テスト会期 ${questionRunId}`,
          slug: qSessionSlug,
          council_url: null,
          start_date: "2025-11-20",
          end_date: null,
          is_active: false,
        },
      ],
      p_tags: [],
      p_bills: [],
      p_bill_contents: [],
      p_bills_tags: [],
      p_bill_session_slug: qSessionSlug,
      p_factions: [
        {
          name: qFaction,
          display_name: `テスト会派 ${questionRunId}`,
          alternative_names: [],
          logo_url: null,
          sort_order: 1,
          is_active: true,
        },
      ],
      p_committees: [],
      p_council_members: [
        {
          name: qMember,
          name_kana: `${questionRunId}-kana`,
          faction_name: qFaction,
          faction_role: null,
          roster_key: qRosterKey,
          official_url: null,
          website_url: null,
          terms: 1,
          sort_order: 1,
          is_active: true,
        },
      ],
      p_council_member_committees: [],
      p_council_roster_key: qRosterKey,
    });

    const question = (overrides: Record<string, unknown> = {}) => ({
      member_name: qMember,
      session_slug: null,
      session_name: "令和7年 第4回定例会",
      venue_type: "plenary",
      question_kind: "general",
      title: "テストの論点",
      summary: "テストの要約",
      topic_tags: ["防災"],
      speech_date: "2025-11-27",
      source_url: `https://example.com/minutes/${questionRunId}`,
      ...overrides,
    });

    const fetchMember = async () => {
      const { data, error } = await adminClient
        .from("council_members")
        .select("id")
        .eq("name", qMember)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    };

    afterAll(async () => {
      // 質問は議員の削除で cascade される
      await adminClient.from("council_members").delete().eq("name", qMember);
      await adminClient.from("factions").delete().eq("name", qFaction);
      await adminClient
        .from("council_sessions")
        .delete()
        .eq("slug", qSessionSlug);
    });

    it("未知の議員を指す質問があれば、議員の upsert ごとロールバックする", async () => {
      const { error } = await adminClient.rpc("import_production_inventory", {
        ...baseArgs(),
        p_council_member_questions: [
          question({ member_name: `${questionRunId}-unknown` }),
        ],
      });

      expect(error?.message).toContain(
        "one or more council member questions reference an unknown council member name"
      );
      expect(await fetchMember()).toBeNull();
    });

    it("未知の会期 slug を指す質問があれば例外にする", async () => {
      const { error } = await adminClient.rpc("import_production_inventory", {
        ...baseArgs(),
        p_council_member_questions: [
          question({ session_slug: `${questionRunId}-unknown-session` }),
        ],
      });

      expect(error?.message).toContain(
        "one or more council member questions reference an unknown council session slug"
      );
      expect(await fetchMember()).toBeNull();
    });

    it("出典URLが空の質問は例外にする", async () => {
      const { error } = await adminClient.rpc("import_production_inventory", {
        ...baseArgs(),
        p_council_member_questions: [question({ source_url: "" })],
      });

      expect(error?.message).toContain("must not be empty");
      expect(await fetchMember()).toBeNull();
    });

    it("同じ内容で再実行しても質問の行は書き換えない（updated_at が変わらない）", async () => {
      const args = { ...baseArgs(), p_council_member_questions: [question()] };
      const first = await adminClient.rpc("import_production_inventory", args);
      if (first.error) throw new Error(first.error.message);

      const member = await fetchMember();
      const fetchRow = async () => {
        const { data, error } = await adminClient
          .from("council_member_questions")
          .select("id, updated_at")
          .eq("council_member_id", member?.id ?? "")
          .single();
        if (error) throw new Error(error.message);
        return data;
      };
      const before = await fetchRow();

      const second = await adminClient.rpc("import_production_inventory", args);
      if (second.error) throw new Error(second.error.message);
      expect(await fetchRow()).toEqual(before);
    });

    it("同じ（議員・出典URL）の質問は更新として同じ行に当たる", async () => {
      const first = await adminClient.rpc("import_production_inventory", {
        ...baseArgs(),
        p_council_member_questions: [question()],
      });
      if (first.error) throw new Error(first.error.message);

      const second = await adminClient.rpc("import_production_inventory", {
        ...baseArgs(),
        p_council_member_questions: [question({ summary: "更新後の要約" })],
      });
      if (second.error) throw new Error(second.error.message);

      const member = await fetchMember();
      const { data, error } = await adminClient
        .from("council_member_questions")
        .select("summary, council_session_id")
        .eq("council_member_id", member?.id ?? "");
      if (error) throw new Error(error.message);
      expect(data).toEqual([
        { summary: "更新後の要約", council_session_id: null },
      ]);
    });
  });

  describe("会派の賛否（13引数版）", () => {
    const stanceRunId = `${runId}-stances`;
    const sFaction = `${stanceRunId}-faction`;
    const sSessionSlug = `${stanceRunId}-session`;
    const sBillSlug = `${stanceRunId}-bill`;
    const sRosterKey = `${stanceRunId}-roster`;

    // seed 済みの会期・議案に頼らず、テスト専用のものを毎回 upsert する（CI は空のDB）
    const baseArgs = () => ({
      p_council_sessions: [
        {
          name: `賛否テスト会期 ${stanceRunId}`,
          slug: sSessionSlug,
          council_url: null,
          start_date: "2026-06-10",
          end_date: null,
          is_active: false,
        },
      ],
      p_tags: [],
      p_bills: [
        {
          name: `賛否テスト議案 ${stanceRunId}`,
          bill_number: `${stanceRunId}-1`,
          slug: sBillSlug,
          status: "approved",
          status_note: null,
          publish_status: "draft",
          published_at: null,
          is_featured: false,
          is_review_completed: false,
          thumbnail_url: null,
          pdf_url: null,
          overview_pdf_url: null,
          source_page_url: null,
          decision_source_url: null,
        },
      ],
      p_bill_contents: [],
      p_bills_tags: [],
      p_bill_session_slug: sSessionSlug,
      p_factions: [
        {
          name: sFaction,
          display_name: `テスト会派 ${stanceRunId}`,
          alternative_names: [],
          logo_url: null,
          sort_order: 1,
          is_active: true,
        },
      ],
      p_committees: [],
      p_council_members: [],
      p_council_member_committees: [],
      p_council_roster_key: sRosterKey,
      p_council_member_questions: [],
    });

    const stance = (overrides: Record<string, unknown> = {}) => ({
      bill_slug: sBillSlug,
      faction_name: sFaction,
      type: "for",
      faction_name_at_vote: "採決時の会派名",
      ...overrides,
    });

    const fetchBill = async () => {
      const { data, error } = await adminClient
        .from("bills")
        .select("id")
        .eq("slug", sBillSlug)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    };

    const fetchStance = async () => {
      const bill = await fetchBill();
      const { data, error } = await adminClient
        .from("faction_stances")
        .select("id, type, comment, faction_name_at_vote, updated_at")
        .eq("bill_id", bill?.id ?? "")
        .single();
      if (error) throw new Error(error.message);
      return data;
    };

    afterAll(async () => {
      // 賛否は議案の削除で cascade される
      await adminClient.from("bills").delete().eq("slug", sBillSlug);
      await adminClient.from("factions").delete().eq("name", sFaction);
      await adminClient
        .from("council_sessions")
        .delete()
        .eq("slug", sSessionSlug);
    });

    it("未知の会派を指す賛否があれば、議案の upsert ごとロールバックする", async () => {
      const { error } = await adminClient.rpc("import_production_inventory", {
        ...baseArgs(),
        p_faction_stances: [stance({ faction_name: `${stanceRunId}-unknown` })],
      });

      expect(error?.message).toContain(
        "one or more faction stances reference an unknown bill slug or faction name"
      );
      expect(await fetchBill()).toBeNull();
    });

    it("採決時の会派名が空の賛否は例外にする", async () => {
      const { error } = await adminClient.rpc("import_production_inventory", {
        ...baseArgs(),
        p_faction_stances: [stance({ faction_name_at_vote: "" })],
      });

      expect(error?.message).toContain("must not be empty");
      expect(await fetchBill()).toBeNull();
    });

    it("同じ内容で再実行しても賛否の行は書き換えない（updated_at が変わらない）", async () => {
      const args = { ...baseArgs(), p_faction_stances: [stance()] };
      const first = await adminClient.rpc("import_production_inventory", args);
      if (first.error) throw new Error(first.error.message);
      const before = await fetchStance();

      const second = await adminClient.rpc("import_production_inventory", args);
      if (second.error) throw new Error(second.error.message);
      expect(await fetchStance()).toEqual(before);
    });

    it("賛否の更新は同じ行に当たり、管理画面の comment は消さない", async () => {
      const first = await adminClient.rpc("import_production_inventory", {
        ...baseArgs(),
        p_faction_stances: [stance()],
      });
      if (first.error) throw new Error(first.error.message);
      const before = await fetchStance();
      const { error: updateError } = await adminClient
        .from("faction_stances")
        .update({ comment: "管理画面で書いた見解" })
        .eq("id", before.id);
      if (updateError) throw new Error(updateError.message);

      const second = await adminClient.rpc("import_production_inventory", {
        ...baseArgs(),
        p_faction_stances: [stance({ type: "against" })],
      });
      if (second.error) throw new Error(second.error.message);

      const after = await fetchStance();
      expect(after.id).toBe(before.id);
      expect(after.type).toBe("against");
      expect(after.comment).toBe("管理画面で書いた見解");
    });
  });

  describe("議員のXアカウント（x_url）", () => {
    const xRunId = `${runId}-x-url`;
    const xFaction = `${xRunId}-faction`;
    const xMember = `${xRunId}-member`;
    const xRosterKey = `${xRunId}-roster`;
    const xSessionSlug = `${xRunId}-session`;

    // CLI と同じ13引数版から呼び、11引数版まで x_url が届くことを確かめる
    const args = (xUrl: string | null) => ({
      p_council_sessions: [
        {
          name: `Xテスト会期 ${xRunId}`,
          slug: xSessionSlug,
          council_url: null,
          start_date: "2026-09-26",
          end_date: null,
          is_active: false,
        },
      ],
      p_tags: [],
      p_bills: [],
      p_bill_contents: [],
      p_bills_tags: [],
      p_bill_session_slug: xSessionSlug,
      p_factions: [
        {
          name: xFaction,
          display_name: `テスト会派 ${xRunId}`,
          alternative_names: [],
          logo_url: null,
          sort_order: 1,
          is_active: true,
        },
      ],
      p_committees: [],
      p_council_members: [
        {
          name: xMember,
          name_kana: `${xRunId}-kana`,
          faction_name: xFaction,
          faction_role: null,
          roster_key: xRosterKey,
          official_url: null,
          website_url: null,
          x_url: xUrl,
          terms: 1,
          sort_order: 1,
          is_active: true,
        },
      ],
      p_council_member_committees: [],
      p_council_roster_key: xRosterKey,
      p_council_member_questions: [],
      p_faction_stances: [],
    });

    const fetchRow = async () => {
      const { data, error } = await adminClient
        .from("council_members")
        .select("id, x_url, updated_at")
        .eq("name", xMember)
        .single();
      if (error) throw new Error(error.message);
      return data;
    };

    afterAll(async () => {
      await adminClient.from("council_members").delete().eq("name", xMember);
      await adminClient.from("factions").delete().eq("name", xFaction);
      await adminClient
        .from("council_sessions")
        .delete()
        .eq("slug", xSessionSlug);
    });

    it("x_url を保存し、同じ内容の再実行では行を書き換えない", async () => {
      const first = await adminClient.rpc(
        "import_production_inventory",
        args("https://x.com/example_first")
      );
      if (first.error) throw new Error(first.error.message);
      const before = await fetchRow();
      expect(before.x_url).toBe("https://x.com/example_first");

      const second = await adminClient.rpc(
        "import_production_inventory",
        args("https://x.com/example_first")
      );
      if (second.error) throw new Error(second.error.message);
      expect(await fetchRow()).toEqual(before);
    });

    it("x_url だけが変わっても同じ行を更新し、null で消せる", async () => {
      const first = await adminClient.rpc(
        "import_production_inventory",
        args("https://x.com/example_first")
      );
      if (first.error) throw new Error(first.error.message);
      const before = await fetchRow();

      const changed = await adminClient.rpc(
        "import_production_inventory",
        args("https://x.com/example_second")
      );
      if (changed.error) throw new Error(changed.error.message);
      const after = await fetchRow();
      expect(after.id).toBe(before.id);
      expect(after.x_url).toBe("https://x.com/example_second");

      const cleared = await adminClient.rpc(
        "import_production_inventory",
        args(null)
      );
      if (cleared.error) throw new Error(cleared.error.message);
      expect((await fetchRow()).x_url).toBeNull();
    });
  });
});

// These tests deliberately send raw payloads past the TS preflight.
describe("15 argument translation RPC", () => {
  const prefix = `${runId}-translations`;
  const source = { title: `${prefix} 原文`, summary: "概要", content: "本文" };
  const translated = { title: "Title", summary: "Summary", content: "Content" };
  const hash = `v1:${"a".repeat(64)}`;
  const slug = `${prefix}-bill`;
  const session = `${prefix}-session`;
  const row = (overrides: Record<string, Json> = {}) => ({
    bill_slug: slug,
    difficulty_level: "normal",
    locale: "en",
    ...translated,
    source_hash: hash,
    source_snapshot: source,
    model: "test",
    prompt_version: "test",
    ...overrides,
  });
  const args = (rows = [row()]) => ({
    p_council_sessions: [
      {
        name: prefix,
        slug: session,
        start_date: "2026-11-24",
        end_date: null,
        is_active: false,
        council_url: null,
      },
    ],
    p_tags: [],
    p_bills: [
      {
        name: prefix,
        slug,
        bill_number: prefix,
        status: "submitted",
        publish_status: "draft",
        published_at: null,
        is_featured: false,
        is_review_completed: false,
      },
    ],
    p_bill_contents: [
      { bill_slug: slug, difficulty_level: "normal", ...source },
    ],
    p_bills_tags: [],
    p_bill_session_slug: session,
    p_factions: [],
    p_committees: [],
    p_council_members: [],
    p_council_member_committees: [],
    p_council_roster_key: prefix,
    p_council_member_questions: [],
    p_faction_stances: [],
    p_bill_sessions: [{ bill_slug: slug, council_session_slug: session }],
    p_bill_content_translations: rows,
  });
  const fetchRows = async () => {
    const { data, error } = await adminClient
      .from("bill_content_translations")
      .select("*, bill_contents!inner(bills!inner(slug))")
      .eq("bill_contents.bills.slug", slug);
    if (error) throw error;
    return data;
  };
  const clearFixture = async () => {
    const bills = await adminClient.from("bills").delete().eq("slug", slug);
    expect(bills.error).toBeNull();
    const sessions = await adminClient
      .from("council_sessions")
      .delete()
      .eq("slug", session);
    expect(sessions.error).toBeNull();
  };
  const expectRolledBack = async () => {
    const bills = await adminClient.from("bills").select("id").eq("slug", slug);
    const contents = await adminClient
      .from("bill_contents")
      .select("id")
      .eq("title", source.title);
    const sessions = await adminClient
      .from("council_sessions")
      .select("id")
      .eq("slug", session);
    for (const result of [bills, contents, sessions]) {
      expect(result.error).toBeNull();
      expect(result.data).toEqual([]);
    }
    expect(await fetchRows()).toEqual([]);
  };
  // Prove this exact fixture reaches translation writes before each mutation.
  beforeEach(async () => {
    await clearFixture();
    const base = await adminClient.rpc("import_production_inventory", args());
    expect(base.error).toBeNull();
    expect(base.data).toEqual({
      translations: {
        created: [
          { bill_slug: slug, difficulty_level: "normal", locale: "en" },
        ],
        updated: [],
      },
    });
    expect(await fetchRows()).toHaveLength(1);
    await clearFixture();
    await expectRolledBack();
  });
  afterAll(clearFixture);

  it.each([
    [
      "unknown bill",
      { bill_slug: `${prefix}-unknown` },
      "translation references unknown bill slug",
    ],
    [
      "wrong locale",
      { locale: "ko" },
      "translations require locale en and difficulty normal",
    ],
    [
      "wrong difficulty",
      { difficulty_level: "hard" },
      "translations require locale en and difficulty normal",
    ],
    [
      "missing difficulty",
      { difficulty_level: null },
      "translations require locale en and difficulty normal",
    ],
    [
      "empty title",
      { title: "" },
      "translation title, summary and content must not be empty",
    ],
    [
      "empty summary",
      { summary: "  " },
      "translation title, summary and content must not be empty",
    ],
    [
      "empty content",
      { content: "" },
      "translation title, summary and content must not be empty",
    ],
    [
      "invalid hash",
      { source_hash: "v1:bad" },
      "invalid translation source_hash",
    ],
    [
      "wrong snapshot",
      { source_snapshot: { ...source, content: "wrong" } },
      "translation source_snapshot does not match imported bill content",
    ],
    [
      "missing snapshot",
      { source_snapshot: null },
      "translation source_snapshot does not match imported bill content",
    ],
  ])("rejects %s and rolls back bills and contents", async (_label, overrides, message) => {
    const { error } = await adminClient.rpc(
      "import_production_inventory",
      args([row(overrides)])
    );
    expect(error).toMatchObject({ code: "P0001", message });
    await expectRolledBack();
  });

  it("rejects duplicate keys and rolls back", async () => {
    const { error } = await adminClient.rpc(
      "import_production_inventory",
      args([row(), row()])
    );
    expect(error).toMatchObject({
      code: "P0001",
      message: "duplicate bill content translation key",
    });
    await expectRolledBack();
  });

  it("rejects a nonexistent normal content variant and rolls back its bill", async () => {
    const payload = { ...args(), p_bill_contents: [] };
    const { error } = await adminClient.rpc(
      "import_production_inventory",
      payload
    );
    expect(error).toMatchObject({
      code: "P0001",
      message: "translation references nonexistent bill content difficulty",
    });
    await expectRolledBack();
  });

  it("denies anonymous and authenticated callers", async () => {
    const anon = await getAnonClient().rpc(
      "import_production_inventory",
      args()
    );
    expect(anon.error).toMatchObject({ code: "42501" });
    expect(anon.error?.message).toContain(
      "permission denied for function import_production_inventory"
    );
    const user = await createTestUser(`${prefix}@example.com`);
    try {
      const client = await getAuthenticatedClient(user.email, user.password);
      const result = await client.rpc("import_production_inventory", args());
      expect(result.error).toMatchObject({ code: "42501" });
      expect(result.error?.message).toContain(
        "permission denied for function import_production_inventory"
      );
    } finally {
      await cleanupTestUser(user.id);
    }
    await expectRolledBack();
  });

  it("ignores approval payload fields, returns actual writes, and preserves identical rows", async () => {
    const payload = args([
      row({
        status: "reviewed",
        reviewed_at: "2026-11-24T00:00:00Z",
        reviewed_by: "not-a-reviewer",
      }),
    ]);
    const first = await adminClient.rpc("import_production_inventory", payload);
    expect(first.error).toBeNull();
    const key = { bill_slug: slug, difficulty_level: "normal", locale: "en" };
    expect(first.data).toEqual({
      translations: { created: [key], updated: [] },
    });
    const before = await fetchRows();
    expect(before).toHaveLength(1);
    expect(before[0]).toMatchObject({
      ...translated,
      source_hash: hash,
      source_snapshot: source,
      model: "test",
      prompt_version: "test",
      status: "generated",
      reviewed_at: null,
      reviewed_by: null,
      imported_snapshot: translated,
    });
    const second = await adminClient.rpc(
      "import_production_inventory",
      payload
    );
    expect(second.error).toBeNull();
    expect(second.data).toEqual({ translations: { created: [], updated: [] } });
    expect(await fetchRows()).toEqual(before);
  });
});
