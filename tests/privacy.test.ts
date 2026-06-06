import { describe, expect, it } from "vitest";
import { createContentSnippet, redactSecrets } from "../lib/privacy/redaction";

describe("privacy redaction", () => {
  it("redacts common secrets", () => {
    const redacted = redactSecrets("Bearer abcdefghijklmnopqrstuvwxyz password=secret test@example.com");
    expect(redacted).not.toContain("abcdefghijklmnopqrstuvwxyz");
    expect(redacted).not.toContain("secret");
    expect(redacted).not.toContain("test@example.com");
  });

  it("does not create snippets when indexing is disabled", () => {
    expect(createContentSnippet("private prompt", false)).toBeNull();
  });
});
