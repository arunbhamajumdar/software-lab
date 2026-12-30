import fs from "fs";
import path from "path";
import vm from "vm";

import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.LAB_ROOT || __dirname;

const src = (name) => fs.readFileSync(path.join(ROOT, "src", name), "utf8");

const css = src("styles.css");
const bpA = src("blueprints-a.js");
const bpB = src("blueprints-b.js");
const appJs = src("app.js");
const tpl = src("template.html");

const bundled = tpl
  .replace("/* INLINE_CSS */", () => css)
  .replace("/* INLINE_BLUEPRINTS_A */", () => bpA)
  .replace("/* INLINE_BLUEPRINTS_B */", () => bpB)
  .replace("/* INLINE_APP_JS */", () => appJs);

const outPath = path.join(ROOT, "index.html");
fs.writeFileSync(outPath, bundled, "utf8");
console.log(`Built ${outPath} (${(bundled.length / 1024).toFixed(1)} KB)`);

// 1. Validate JS syntax of bundled script
const scriptMatch = bundled.match(/<script>\s*([\s\S]*?)<\/script>\s*<\/body>/);
if (!scriptMatch) throw new Error("Failed to extract inline <script> from index.html");
new vm.Script(scriptMatch[1], { filename: "index.html#inline-script" });
console.log("JS syntax check: PASS");

// 2. Load blueprints into VM and verify ALL 24 blueprints x n=4..10 connectivity & invariants
const sandbox = { window: {} };
vm.runInNewContext(bpA + "\n" + bpB, sandbox);
const blueprints = [...sandbox.window.ROYAL_BLUEPRINTS_A, ...sandbox.window.ROYAL_BLUEPRINTS_B];
console.log(`Loaded ${blueprints.length} blueprints across ${new Set(blueprints.map(b => b.disc)).size} disciplines.`);

const errors = [];
const validPlanes = new Set(["edge", "compute", "data", "security", "ai", "cicd", "test", "obs", "arch"]);

for (const bp of blueprints) {
  if (!bp.nodes || bp.nodes.length !== 10) errors.push(`${bp.id}: expected 10 nodes, got ${bp.nodes?.length}`);
  if (!bp.antiPatterns || bp.antiPatterns.length < 4) errors.push(`${bp.id}: expected >=4 antiPatterns`);
  if (!bp.takeaways || bp.takeaways.length < 2) errors.push(`${bp.id}: expected >=2 takeaways`);

  bp.nodes.forEach((n, i) => {
    if (!validPlanes.has(n.plane)) errors.push(`${bp.id} node ${i}: invalid plane "${n.plane}"`);
    if (!n.role || !n.name || !n.tech || !n.protocol || !n.desc) errors.push(`${bp.id} node ${i}: missing metadata`);
  });

  for (let n = 4; n <= 10; n++) {
    const activeEdges = [];
    const seen = new Set();
    for (const e of bp.edges) {
      if (e.a < n && e.b < n && (e.unless === undefined || e.unless >= n)) {
        if (e.a === e.b) errors.push(`${bp.id} (n=${n}): self-loop on ${e.a}`);
        const k = [e.a, e.b].sort((x, y) => x - y).join("-");
        if (seen.has(k)) errors.push(`${bp.id} (n=${n}): duplicate edge ${k}`);
        seen.add(k);
        activeEdges.push(e);
      }
    }

    // BFS connectivity check across 0..n-1
    const adj = Array.from({ length: n }, () => []);
    for (const e of activeEdges) {
      adj[e.a].push(e.b);
      adj[e.b].push(e.a);
    }
    const visited = new Set([0]);
    const queue = [0];
    while (queue.length) {
      const u = queue.shift();
      for (const v of adj[u]) {
        if (!visited.has(v)) {
          visited.add(v);
          queue.push(v);
        }
      }
    }
    if (visited.size !== n) {
      const missing = [];
      for (let i = 0; i < n; i++) if (!visited.has(i)) missing.push(`${i}(${bp.nodes[i].role})`);
      errors.push(`${bp.id} (n=${n}): DISCONNECTED! Unreachable from node 0: ${missing.join(", ")}`);
    }
  }
}

if (errors.length) {
  console.error("VERIFICATION FAILED:\n" + errors.join("\n"));
  process.exit(1);
}
console.log(`Connectivity & metadata audit: PASS (${blueprints.length * 7} blueprint-size topologies, 0 disconnected nodes, 0 duplicates).`);
