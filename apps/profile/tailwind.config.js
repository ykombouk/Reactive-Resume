const { join } = require("path");

const artboard = require("../artboard/tailwind.config.js");

// The printable CV reuses the artboard templates, so it needs the same theme and class names.
/** @type {import('tailwindcss').Config} */
module.exports = {
  ...artboard,
  content: [...artboard.content, join(__dirname, "src/**/*.{ts,tsx}")],
};
