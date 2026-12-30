/**
 * Copyright (c) 2024-present mrofisr
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./app.jsx";
import "./index.css";
import { InvitationProvider } from "./features/invitation";
import typography from "./config/typography.json";
import colors from "./config/colors.json";

// Load font styles directly from the shared typography configuration.
for (const font of Object.values(typography.fonts)) {
  if (!document.querySelector(`link[href="${font.url}"]`)) {
    const fontLink = document.createElement("link");
    fontLink.rel = "stylesheet";
    fontLink.href = font.url;
    document.head.appendChild(fontLink);
  }
}

// Keep the active font families in sync with typography.json.
document.documentElement.style.setProperty(
  "--font-sans",
  typography.fonts.sans.family,
);

document.documentElement.style.setProperty(
  "--font-serif",
  typography.fonts.serif.family,
);

document.documentElement.style.setProperty(
  "--font-script",
  typography.fonts.script.family,
);

// Apply the full brand palette from colors.json as CSS custom properties.
const rootStyles = document.documentElement.style;
const toKebabCase = (value) =>
  value.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

Object.entries(colors.brand).forEach(([palette, shades]) => {
  Object.entries(shades).forEach(([shade, value]) => {
    rootStyles.setProperty(`--${palette}-${shade}`, value);
  });
});

Object.entries(colors.semantic).forEach(([token, value]) => {
  rootStyles.setProperty(`--${toKebabCase(token)}`, value);
});

Object.entries(colors.backgrounds).forEach(([token, value]) => {
  rootStyles.setProperty(`--background-${toKebabCase(token)}`, value);
});
rootStyles.setProperty("--background", colors.backgrounds.app);
rootStyles.setProperty("--card", colors.backgrounds.card);
rootStyles.setProperty("--muted", colors.backgrounds.muted);
rootStyles.setProperty("--popover", colors.backgrounds.card);

Object.entries(colors.foregrounds).forEach(([token, value]) => {
  rootStyles.setProperty(`--foreground-${toKebabCase(token)}`, value);
});
rootStyles.setProperty("--foreground", colors.foregrounds.default);
rootStyles.setProperty("--muted-foreground", colors.foregrounds.muted);

Object.entries(colors.borders).forEach(([token, value]) => {
  rootStyles.setProperty(
    token === "default" ? "--border" : `--border-${toKebabCase(token)}`,
    value,
  );
});

Object.entries(colors.surfaces).forEach(([token, value]) => {
  rootStyles.setProperty(`--surface-${toKebabCase(token)}`, value);
});

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <InvitationProvider>
          <App />
        </InvitationProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
