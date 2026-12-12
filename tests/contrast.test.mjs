import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const indexCss = readFileSync(new URL("../src/index.css", import.meta.url), "utf8");
const materialCss = readFileSync(new URL("../src/pages/material-page.css", import.meta.url), "utf8");

function ruleColor(css, selector) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const rules = [...css.matchAll(new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`, "g"))];
  assert.ok(rules.length, `Missing CSS rule for ${selector}`);
  const declaration = rules
    .map((rule) => rule[1].match(/(?:^|[;{])\s*color\s*:\s*(var\(--([\w-]+)\)|#[\da-f]{6})/i))
    .findLast(Boolean);
  assert.ok(declaration, `Missing explicit text color for ${selector}`);
  if (declaration[2]) {
    const token = indexCss.match(new RegExp(`--${declaration[2]}\\s*:\\s*(#[\\da-f]{6})`, "i"));
    assert.ok(token, `Missing color token --${declaration[2]}`);
    return token[1];
  }
  return declaration[1];
}

function luminance(hex) {
  const [red, green, blue] = hex.slice(1).match(/../g).map((value) => parseInt(value, 16) / 255);
  const linear = [red, green, blue].map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground, background) {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

test("small workshop labels and search hints meet readable text contrast", () => {
  const checks = [
    { selector: ".eyebrow", css: indexCss, backgrounds: ["#f2efe6"] },
    { selector: ".hero-lede", css: indexCss, backgrounds: ["#f2efe6"] },
    { selector: ".school-intro p", css: indexCss, backgrounds: ["#f2efe6"] },
    { selector: ".brand-sub", css: indexCss, backgrounds: ["#f2efe6"] },
    { selector: ".quick-start-card-meta", css: indexCss, backgrounds: ["#f5f2e9"] },
    { selector: ".search-box input::placeholder", css: indexCss, backgrounds: ["#f2efe6"] },
    { selector: ".filter-panel-summary", css: indexCss, backgrounds: ["#f2efe6", "#e9e5d9"] },
    { selector: ".material-article-head .section-kicker", css: materialCss, backgrounds: ["#f2efe6"] },
    { selector: ".material-time", css: materialCss, backgrounds: ["#f2efe6"] },
  ];

  for (const check of checks) {
    const foreground = ruleColor(check.css, check.selector);
    const ratios = check.backgrounds.map((background) => contrastRatio(foreground, background));
    assert.ok(
      Math.min(...ratios) >= 4.5,
      `${check.selector} has insufficient contrast (${Math.min(...ratios).toFixed(2)}:1)`,
    );
  }
});
