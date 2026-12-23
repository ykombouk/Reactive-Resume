import type { ResumeData } from "@reactive-resume/schema";

import data from "./resume.json";

// Checked against the full Reactive Resume schema in resume.spec.ts.
export const resume = data as unknown as ResumeData;
