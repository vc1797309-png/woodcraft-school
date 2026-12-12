import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptPath = fileURLToPath(import.meta.url);
const artifactRoot = resolve(dirname(scriptPath), "..");
const sourceRoot = join(artifactRoot, "src");

// Existing repeated literals are a temporary no-regression baseline. New shades
// should use a --forest-* / --sage-* token or carry an explicit exception below.
const EXISTING_REPEATED_GREEN_HEX = new Set([
  "#1d2d26",
  "#24362d",
  "#243a31",
  "#263b30",
  "#263e34",
  "#263f34",
  "#283b33",
  "#293b31",
  "#293d34",
  "#293f34",
  "#2b4035",
  "#2c3d33",
  "#2f4238",
  "#303a32",
  "#304438",
  "#314438",
  "#34443a",
  "#34483a",
  "#35463b",
  "#405248",
  "#405543",
  "#435346",
  "#46564a",
  "#47574a",
  "#496956",
  "#4b5e4f",
  "#4c5b50",
  "#526753",
  "#536252",
  "#536454",
]);

// Exceptions require an inline comment naming the exact HEX and reason:
// - dark-surface: a deliberate dark-theme surface color needed for contrast.
// - graphics: a chart or technical illustration where color carries meaning.
// - status: a semantic success, warning, or error state.
const GREEN_EXCEPTION_COMMENT = /\/\*\s*green-hex-exception:\s*(dark-surface|graphics|status)\s+(#[0-9a-f]{3,8})\s+—\s+[^*]+\*\//gi;
const HEX_COLOR = /#[0-9a-f]{3,8}\b/gi;

export function normalizeHexColor(hex) {
  let value = hex.slice(1).toLowerCase();
  if (value.length === 3 || value.length === 4) {
    value = [...value.slice(0, 3)].map((channel) => `${channel}${channel}`).join("");
  } else if (value.length === 8) {
    value = value.slice(0, 6);
  }
  return value.length === 6 ? `#${value}` : null;
}

export function isGreenHex(hex) {
  const normalized = normalizeHexColor(hex);
  if (!normalized) return false;
  const [red, green, blue] = [1, 3, 5].map((index) => Number.parseInt(normalized.slice(index, index + 2), 16));
  const maximum = Math.max(red, green, blue);
  const minimum = Math.min(red, green, blue);
  const delta = maximum - minimum;
  if (maximum === 0 || delta === 0) return false;

  let hue = maximum === red
    ? ((green - blue) / delta) % 6
    : maximum === green
      ? (blue - red) / delta + 2
      : (red - green) / delta + 4;
  hue = (hue * 60 + 360) % 360;
  const saturation = delta / maximum;
  return hue >= 75 && hue <= 165 && saturation >= 0.16;
}

export function extractPaletteGreens(css) {
  const colors = new Set();
  for (const match of css.matchAll(/--(?:forest|sage)-[\w-]+\s*:\s*(#[0-9a-f]{3,8})\b/gi)) {
    const normalized = normalizeHexColor(match[1]);
    if (normalized && isGreenHex(normalized)) colors.add(normalized);
  }
  return colors;
}

export function findRepeatedGreenHexViolations(
  sources,
  { paletteGreens = new Set(), existingGreens = EXISTING_REPEATED_GREEN_HEX } = {},
) {
  const accepted = new Set(
    [...paletteGreens, ...existingGreens]
      .map(normalizeHexColor)
      .filter(Boolean),
  );
  const usages = new Map();

  for (const source of sources) {
    const lines = source.content.split(/\r?\n/);
    let insideBlockComment = false;

    lines.forEach((line, index) => {
      const exceptionColors = new Set(
        [...line.matchAll(GREEN_EXCEPTION_COMMENT)]
          .map((match) => normalizeHexColor(match[2]))
          .filter(Boolean),
      );
      let code = line;
      if (insideBlockComment) {
        const commentEnd = code.indexOf("*/");
        if (commentEnd < 0) return;
        code = code.slice(commentEnd + 2);
        insideBlockComment = false;
      }
      while (code.includes("/*")) {
        const commentStart = code.indexOf("/*");
        const commentEnd = code.indexOf("*/", commentStart + 2);
        if (commentEnd < 0) {
          code = code.slice(0, commentStart);
          insideBlockComment = true;
          break;
        }
        code = `${code.slice(0, commentStart)}${code.slice(commentEnd + 2)}`;
      }

      for (const match of code.matchAll(HEX_COLOR)) {
        const hex = normalizeHexColor(match[0]);
        if (!hex || !isGreenHex(hex) || accepted.has(hex) || exceptionColors.has(hex)) continue;
        const occurrences = usages.get(hex) ?? [];
        occurrences.push(`${source.file}:${index + 1}`);
        usages.set(hex, occurrences);
      }
    });
  }

  return [...usages.entries()]
    .filter(([, occurrences]) => occurrences.length >= 2)
    .map(([hex, occurrences]) => ({ hex, occurrences }));
}

function collectCssFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filePath = join(directory, entry.name);
    if (entry.isDirectory()) return collectCssFiles(filePath);
    return entry.isFile() && filePath.endsWith(".css") ? [filePath] : [];
  });
}

function runCheck() {
  const indexPath = join(sourceRoot, "index.css");
  const indexCss = readFileSync(indexPath, "utf8");
  const cssFiles = [
    indexPath,
    ...collectCssFiles(join(sourceRoot, "components")),
    ...collectCssFiles(join(sourceRoot, "pages")),
  ];
  const sources = cssFiles.map((filePath) => ({
    file: relative(artifactRoot, filePath),
    content: readFileSync(filePath, "utf8"),
  }));
  const violations = findRepeatedGreenHexViolations(sources, {
    paletteGreens: extractPaletteGreens(indexCss),
  });

  if (violations.length) {
    console.error("Found new repeated green HEX values outside the approved palette:");
    for (const { hex, occurrences } of violations) {
      console.error(`  ${hex}: ${occurrences.join(", ")}`);
    }
    console.error(
      "Use an existing --forest-* or --sage-* token, or document an intentional exception with " +
      "/* green-hex-exception: dark-surface|graphics|status #HEX — reason */.",
    );
    process.exitCode = 1;
    return;
  }

  console.log(`Green color check passed for ${sources.length} stylesheets.`);
}

if (process.argv[1] && resolve(process.argv[1]) === scriptPath) runCheck();
