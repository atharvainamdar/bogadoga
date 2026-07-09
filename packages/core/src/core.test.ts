import { describe, expect, it } from "vitest";
import { assertPublishable, GuardError } from "./guards";
import { hashPassword, verifyPassword } from "./password";
import { newId } from "./ids";
import { feeFor } from "./fees";

describe("guards", () => {
  it("blocks publish without pass verdict", () => {
    expect(() => assertPublishable({ status: "draft", latestGateVerdict: null })).toThrow(GuardError);
    expect(() => assertPublishable({ status: "revise", latestGateVerdict: "revise" })).toThrow(GuardError);
    expect(() => assertPublishable({ status: "passed", latestGateVerdict: "pass" })).not.toThrow();
  });
});

describe("password", () => {
  it("hashes and verifies", () => {
    const hash = hashPassword("bogadoga");
    expect(verifyPassword("bogadoga", hash)).toBe(true);
    expect(verifyPassword("wrong", hash)).toBe(false);
  });
});

describe("ids", () => {
  it("generates prefixed unique ids", () => {
    const a = newId("bk");
    const b = newId("bk");
    expect(a).toMatch(/^bk_[0-9a-z]+$/);
    expect(a).not.toBe(b);
  });
});

describe("fees", () => {
  it("charges integer cents", () => {
    expect(Number.isInteger(feeFor("gate_run"))).toBe(true);
    expect(feeFor("gate_run")).toBeGreaterThan(0);
  });
});
