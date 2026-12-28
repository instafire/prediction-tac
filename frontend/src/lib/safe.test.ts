import { describe, expect, it } from "vitest";
import { chunkIds, isValidRpc, parseEtherSafe, safeHttpUrl } from "./safe";

describe("parseEtherSafe", () => {
  it("parses a plain ether amount to wei", () => {
    expect(parseEtherSafe("1")).toBe(10n ** 18n);
    expect(parseEtherSafe("0.5")).toBe(5n * 10n ** 17n);
    expect(parseEtherSafe(" 2.25 ")).toBe(225n * 10n ** 16n);
  });

  it("rejects empty, non-numeric, and malformed input", () => {
    expect(parseEtherSafe("")).toBeNull();
    expect(parseEtherSafe("   ")).toBeNull();
    expect(parseEtherSafe("abc")).toBeNull();
    expect(parseEtherSafe("1.2.3")).toBeNull();
    expect(parseEtherSafe("1e3")).toBeNull();
  });

  it("rejects zero and negatives unless allowZero is set", () => {
    expect(parseEtherSafe("0")).toBeNull();
    expect(parseEtherSafe("-1")).toBeNull();
    expect(parseEtherSafe("0", { allowZero: true })).toBe(0n);
    expect(parseEtherSafe("-1", { allowZero: true })).toBeNull();
  });
});

describe("isValidRpc", () => {
  it("accepts http(s) URLs with a host and no credentials", () => {
    expect(isValidRpc("https://rpc.tac.build")).toBe(true);
    expect(isValidRpc("http://127.0.0.1:8545")).toBe(true);
    expect(isValidRpc("https://rpc.example.com/path?key=1")).toBe(true);
  });

  it("rejects non-http schemes, credentials, and non-URLs", () => {
    expect(isValidRpc("ws://127.0.0.1:8546")).toBe(false);
    expect(isValidRpc("ftp://example.com")).toBe(false);
    expect(isValidRpc("https://user:pass@example.com")).toBe(false);
    expect(isValidRpc("https://user@example.com")).toBe(false);
    expect(isValidRpc("not a url")).toBe(false);
    expect(isValidRpc("")).toBe(false);
  });
});

describe("safeHttpUrl", () => {
  it("returns the normalized href for http(s) links", () => {
    expect(safeHttpUrl("https://example.com/a?b=1")).toBe("https://example.com/a?b=1");
    expect(safeHttpUrl(" http://example.com ")).toBe("http://example.com/");
  });

  it("rejects other schemes and junk", () => {
    expect(safeHttpUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeHttpUrl("data:text/html;base64,AAAA")).toBeUndefined();
    expect(safeHttpUrl("not a url")).toBeUndefined();
    expect(safeHttpUrl("")).toBeUndefined();
    expect(safeHttpUrl(undefined)).toBeUndefined();
    expect(safeHttpUrl(null)).toBeUndefined();
  });
});

describe("chunkIds", () => {
  it("caps the list at the default of 50", () => {
    const ids = Array.from({ length: 80 }, (_, i) => i + 1);
    const out = chunkIds(ids);
    expect(out).toHaveLength(50);
    expect(out[0]).toBe(1);
    expect(out[49]).toBe(50);
  });

  it("respects an explicit cap and passes short lists through", () => {
    expect(chunkIds([1, 2, 3], 2)).toEqual([1, 2]);
    expect(chunkIds([7, 8])).toEqual([7, 8]);
    expect(chunkIds([])).toEqual([]);
  });
});
