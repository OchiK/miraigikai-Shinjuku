import { describe, expect, it } from "vitest";
import { getFactionStanceSource } from "./faction-stance-sources";

describe("getFactionStanceSource", () => {
  it("R8-4の公式審議結果PDFを表示する", () => {
    expect(getFactionStanceSource("r8-4")).toEqual({
      label: "新宿区議会「議案の概要と審議結果」（令和8年第4回定例会）",
      url: "https://www.city.shinjuku.lg.jp/content/000473494.pdf",
    });
  });
  it("令和8年第1回定例会は議会公式の「議案の概要と審議結果」を出典にする", () => {
    expect(getFactionStanceSource("r8-1")).toEqual({
      label: "新宿区議会「議案の概要と審議結果」（令和8年第1回定例会）",
      url: "https://www.city.shinjuku.lg.jp/content/000452334.pdf",
    });
  });

  it("令和8年第2回定例会は議会公式の「議案の概要と審議結果」を出典にする", () => {
    expect(getFactionStanceSource("r8-2")).toEqual({
      label: "新宿区議会「議案の概要と審議結果」（令和8年第2回定例会）",
      url: "https://www.city.shinjuku.lg.jp/content/000459252.pdf",
    });
  });

  it("令和8年第3回定例会は議会公式の「議案の概要と審議結果」を出典にする", () => {
    expect(getFactionStanceSource("r8-3")).toEqual({
      label: "新宿区議会「議案の概要と審議結果」（令和8年第3回定例会）",
      url: "https://www.city.shinjuku.lg.jp/content/000468947.pdf",
    });
  });

  it("出典の無い会期や slug の無い会期は null", () => {
    expect(getFactionStanceSource("unknown")).toBeNull();
    expect(getFactionStanceSource(null)).toBeNull();
    expect(getFactionStanceSource(undefined)).toBeNull();
  });
});
