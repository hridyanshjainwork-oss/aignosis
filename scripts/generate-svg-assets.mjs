/**
 * Writes `public/logo.svg` and `public/network.svg` from the same geometry the
 * React components render, so the static assets and the animation can never
 * drift apart.
 *
 *   npm run assets
 *
 * Node strips the TypeScript annotations on the fly (Node >= 22.18); the two
 * data modules are deliberately dependency-free so this stays a plain import.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { WORDMARK_GLYPHS } from "../src/lib/logo-glyphs.ts";
import { NETWORK_EDGES, NETWORK_NODES, ORB_HOME } from "../src/lib/network-data.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(root, "public");

const INK = "#33062B";
const EDGE = "#A82C5E";
const TAGLINE = "AI DIAGNOSTICS";

const NODE_DEFS = `
    <radialGradient id="node-body" cx="50%" cy="40%" r="55%">
      <stop offset="0%" stop-color="#FFB3F7" />
      <stop offset="45%" stop-color="#F724D2" />
      <stop offset="100%" stop-color="#C1009A" />
    </radialGradient>
    <radialGradient id="node-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#E10FBE" stop-opacity="0.5" />
      <stop offset="40%" stop-color="#E10FBE" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#E10FBE" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="orb-body" cx="50%" cy="44%" r="52%">
      <stop offset="0%" stop-color="#FFC9FB" />
      <stop offset="20%" stop-color="#FC90F7" />
      <stop offset="42%" stop-color="#FB58E8" />
      <stop offset="64%" stop-color="#FA28DA" />
      <stop offset="84%" stop-color="#ED00C0" />
      <stop offset="100%" stop-color="#D2009E" />
    </radialGradient>
    <radialGradient id="orb-bloom" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#E10FBE" stop-opacity="0.55" />
      <stop offset="34%" stop-color="#E10FBE" stop-opacity="0.3" />
      <stop offset="100%" stop-color="#A3007F" stop-opacity="0" />
    </radialGradient>`;

const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="309 277 679 235" role="img" aria-label="Aignosis">
  <title>Aignosis</title>
  <g fill="${INK}">
${WORDMARK_GLYPHS.map((g) => `    <path id="ai-${g.id}" d="${g.d}" />`).join("\n")}
  </g>
  <text x="648" y="478" text-anchor="middle" fill="${INK}" font-size="27" font-weight="600"
        letter-spacing="10"
        font-family="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif">${TAGLINE}</text>
</svg>
`;

const network = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" role="img" aria-label="Aignosis neural network">
  <title>Aignosis neural network</title>
  <defs>${NODE_DEFS}
  </defs>
  <g fill="none" stroke="${EDGE}" stroke-width="1.5" stroke-linecap="round" opacity="0.62">
${NETWORK_EDGES.map(
  (e) => `    <path id="edge-${e.id}" data-ring="${e.ring}" d="${e.d}" pathLength="1" />`,
).join("\n")}
  </g>
  <g>
    <circle cx="${ORB_HOME.x}" cy="${ORB_HOME.y}" r="116" fill="url(#orb-bloom)" />
    <circle cx="${ORB_HOME.x}" cy="${ORB_HOME.y}" r="40" fill="url(#orb-body)" />
  </g>
  <g>
${NETWORK_NODES.map(
  (n) => `    <g id="node-${n.id}" transform="translate(${n.x} ${n.y})">
      <circle r="${(n.r * 3.4).toFixed(2)}" fill="url(#node-halo)" opacity="0.6" />
      <circle r="${n.r}" fill="url(#node-body)" />
      <circle r="${(n.r * 0.46).toFixed(2)}" fill="#FFD9FB" opacity="0.95" />
    </g>`,
).join("\n")}
  </g>
</svg>
`;

mkdirSync(publicDir, { recursive: true });
writeFileSync(join(publicDir, "logo.svg"), logo);
writeFileSync(join(publicDir, "network.svg"), network);

console.log(
  `public/logo.svg    ${WORDMARK_GLYPHS.length} glyphs\n` +
    `public/network.svg ${NETWORK_NODES.length} nodes, ${NETWORK_EDGES.length} edges`,
);
