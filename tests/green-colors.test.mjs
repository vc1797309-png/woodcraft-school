import assert from "node:assert/strict";
import test from "node:test";
import {
  extractPaletteGreens,
  findRepeatedGreenHexViolations,
  isGreenHex,
} from "../scripts/check-green-colors.mjs";

test("recognizes green HEX values and ignores neutral colors", () => {
  assert.equal(isGreenHex("#287b47"), true);
  assert.equal(isGreenHex("#fff"), false);
  assert.equal(isGreenHex("#303030"), false);
  assert.equal(isGreenHex("#88aa99"), true);
});

test("reports repeated new green HEX values with their source locations", () => {
  const violations = findRepeatedGreenHexViolations([
    { file: "src/components/first.css", content: ".first { color: #287b47; }" },
    { file: "src/pages/second.css", content: ".second { background: #287b47; }" },
  ]);

  assert.deepEqual(violations, [{
    hex: "#287b47",
    occurrences: ["src/components/first.css:1", "src/pages/second.css:1"],
  }]);
});

test("allows established colors and greens declared as palette tokens", () => {
  const paletteGreens = extractPaletteGreens(":root { --forest-test: #287b47; --sage-test: #aabbcc; }");
  const violations = findRepeatedGreenHexViolations([
    { file: "src/components/first.css", content: ".first { color: #283b33; } .again { color: #283b33; }" },
    { file: "src/pages/second.css", content: ".second { color: #287b47; } .again { color: #287b47; }" },
  ], { paletteGreens });

  assert.deepEqual(violations, []);
});

test("allows documented dark-surface, graphics, and status exceptions", () => {
  const sources = [
    {
      file: "src/components/dark-panel.css",
      content: [
        ".dark-a { background: #287b47; /* green-hex-exception: dark-surface #287b47 — dark-theme contrast */ }",
        ".dark-b { background: #287b47; /* green-hex-exception: dark-surface #287b47 — dark-theme contrast */ }",
      ].join("\n"),
    },
    {
      file: "src/pages/statistics-page.css",
      content: [
        ".chart-a { fill: #2b8050; /* green-hex-exception: graphics #2b8050 — chart series */ }",
        ".chart-b { fill: #2b8050; /* green-hex-exception: graphics #2b8050 — chart series */ }",
      ].join("\n"),
    },
    {
      file: "src/components/statuses.css",
      content: [
        ".success-a { color: #258044; /* green-hex-exception: status #258044 — successful completion */ }",
        ".success-b { color: #258044; /* green-hex-exception: status #258044 — successful completion */ }",
      ].join("\n"),
    },
  ];

  assert.deepEqual(findRepeatedGreenHexViolations(sources), []);
});

test("does not accept an exception without a category and reason", () => {
  const violations = findRepeatedGreenHexViolations([{
    file: "src/components/unfinished.css",
    content: [
      ".first { color: #287b47; /* green-hex-exception: #287b47 */ }",
      ".second { color: #287b47; }",
    ].join("\n"),
  }]);

  assert.equal(violations.length, 1);
  assert.equal(violations[0].hex, "#287b47");
});
