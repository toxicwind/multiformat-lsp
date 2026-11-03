import { describe, test, expect } from "bun:test";
import { languageFor } from "../src/index.ts";

describe("multiformat-lsp coverage", () => {
  test("json maps to vscode-json-language-server", () => {
    const m = languageFor("config.json");
    expect(m).not.toBeNull();
    expect(m!.language).toBe("json");
    expect(m!.spawn[0]).toContain("vscode-json-language-server");
  });

  test("yaml and yml both map to yaml-language-server", () => {
    expect(languageFor("a.yaml")!.language).toBe("yaml");
    expect(languageFor("b.yml")!.language).toBe("yaml");
  });

  test("toml maps to tombi", () => {
    const m = languageFor("Cargo.toml");
    expect(m!.language).toBe("toml");
    expect(m!.spawn[0]).toContain("tombi");
  });

  test("markdown md + markdown extensions", () => {
    expect(languageFor("README.md")!.language).toBe("markdown");
    expect(languageFor("doc.markdown")!.language).toBe("markdown");
  });

  test("html and css covered", () => {
    expect(languageFor("i.html")!.language).toBe("html");
    expect(languageFor("s.css")!.language).toBe("css");
  });

  test("unknown extension returns null", () => {
    expect(languageFor("x.rs")).toBeNull();
    expect(languageFor("noext")).toBeNull();
  });

  test("case-insensitive extension", () => {
    expect(languageFor("A.JSON")!.language).toBe("json");
  });
});
