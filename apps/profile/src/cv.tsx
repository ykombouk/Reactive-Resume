import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-sans/700.css";
import "./styles/cv.css";

/* eslint-enable @nx/enforce-module-boundaries */
import type { SectionKey } from "@reactive-resume/schema";
import type { Template } from "@reactive-resume/utils";
import { StrictMode } from "react";
import * as ReactDOM from "react-dom/client";

/* eslint-disable @nx/enforce-module-boundaries -- the CV reuses the artboard templates on purpose */
import { Page } from "@/artboard/components/page";
import { useArtboardStore } from "@/artboard/store/artboard";
import { getTemplate } from "@/artboard/templates";

import { resume } from "./data/resume";

const { metadata } = resume;
const { font, lineHeight, hideIcons, underlineLinks } = metadata.typography;

// The templates read their settings from the store and from these CSS variables.
useArtboardStore.getState().setResume(resume);

const variables = {
  "font-size": `${font.size}px`,
  "line-height": `${lineHeight}`,
  "--margin": `${metadata.page.margin}px`,
  "--font-size": `${font.size}px`,
  "--line-height": `${lineHeight}`,
  "--color-foreground": metadata.theme.text,
  "--color-primary": metadata.theme.primary,
  "--color-background": metadata.theme.background,
};

for (const [name, value] of Object.entries(variables)) {
  document.documentElement.style.setProperty(name, value);
}

document.body.classList.toggle("hide-icons", hideIcons);
document.body.classList.toggle("underline-links", underlineLinks);

const Template = getTemplate(metadata.template as Template);

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
ReactDOM.createRoot(document.querySelector("#root")!).render(
  <StrictMode>
    <nav>
      <a href="../">Back to profile</a>
      <button
        type="button"
        onClick={() => {
          window.print();
        }}
      >
        Print or save as PDF
      </button>
    </nav>

    {metadata.layout.map((columns, index) => (
      <Page key={index} mode="preview" pageNumber={index + 1}>
        <Template isFirstPage={index === 0} columns={columns as SectionKey[][]} />
      </Page>
    ))}
  </StrictMode>,
);
