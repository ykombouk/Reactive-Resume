import { describe, expect, it } from "vitest";

// Relative on purpose: the root test run does not resolve the workspace aliases.
// eslint-disable-next-line @nx/enforce-module-boundaries
import { resumeDataSchema } from "../../../../libs/schema/src";
import data from "./resume.json";

describe("resume.json", () => {
  it("can be imported into Reactive Resume", () => {
    expect(resumeDataSchema.parse(data)).toEqual(data);
  });

  it("does not publish a phone number or private notes", () => {
    expect(data.basics.phone).toBe("");
    expect(data.metadata.notes).toBe("");
  });

  it("places every section with content on the CV", () => {
    const placed = new Set(data.metadata.layout.flat().flat());
    const filled = Object.values(data.sections)
      .filter((section) => "items" in section && section.items.length > 0)
      .map((section) => (section as { id: string }).id);

    expect(filled.filter((id) => !placed.has(id))).toEqual([]);
  });
});
