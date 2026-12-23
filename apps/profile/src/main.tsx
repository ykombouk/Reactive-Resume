import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/600.css";
import "./styles/profile.css";

import { StrictMode } from "react";
import * as ReactDOM from "react-dom/client";

import { Profile } from "./profile";

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
ReactDOM.createRoot(document.querySelector("#root")!).render(
  <StrictMode>
    <Profile />
  </StrictMode>,
);
