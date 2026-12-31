import { describe, expect, it } from "vitest";
import { fromPlainText, toPlainText } from "@/lib/rich-text";
import { sanitizeRichText } from "@/lib/sanitize";

describe("toPlainText", () => {
  it("removes formatting tags", () => {
    expect(toPlainText("<b>Ana</b> <i>Cruz</i>")).toBe("Ana Cruz");
  });
  it("turns contentEditable line markup into newlines", () => {
    expect(toPlainText("one<div>two</div><div><br></div><div>three</div>")).toBe("one\ntwo\n\nthree");
    expect(toPlainText("a<br>b")).toBe("a\nb");
  });
  it("decodes entities once", () => {
    expect(toPlainText("R&amp;D &lt;tag&gt;&nbsp;x &amp;lt;")).toBe("R&D <tag> x &lt;");
  });
  it("treats null and undefined as empty", () => {
    expect(toPlainText(null)).toBe("");
    expect(toPlainText(undefined)).toBe("");
  });
});

describe("fromPlainText", () => {
  it("cannot inject markup", () => {
    expect(fromPlainText('<img src=x onerror="a()">')).not.toContain("<img");
  });
  it.each(["a < b && c > d", "line one\nline two\n", "trailing space ", "“quotes” 'and' \"more\""])(
    "round-trips %j so typing is never rewritten",
    (text) => expect(toPlainText(fromPlainText(text))).toBe(text)
  );
  it("survives the server sanitizer", () => {
    const text = "C++ <templates> & \"STL\"\nnext";
    expect(toPlainText(sanitizeRichText(fromPlainText(text)))).toBe(text);
  });
});
