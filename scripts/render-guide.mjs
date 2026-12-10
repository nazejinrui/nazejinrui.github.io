import fs from "node:fs";
import { pathToFileURL } from "node:url";
const kinds = new Set(["book", "math", "life", "map", "source", "video", "instagram", "try", "person"]);
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function contents({ kind, title, description, assetRoot = "" }, arrow) {
  if (!kinds.has(kind) || !title) throw new TypeError("Provide a valid icon and title");
  return `<span class="guide-icon ${kind}" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><use href="${esc(assetRoot)}assets/icons/guide-icons.svg#${kind}"></use></svg></span><span class="guide-label"><strong>${esc(title)}</strong>${description ? `<small>${esc(description)}</small>` : ""}</span><span class="guide-end" aria-hidden="true">${arrow || '<span class="guide-plus"></span>'}</span>`;
}
export function guideLink({ href, external = false, ...copy }) {
  if (!href || !/^(https:\/\/[^\s]+|(?:\.\/|\/)?(?:[\w.-]+\.html(?:#[\w-]+)?|#[\w-]+)|\.\/|\/(?:[a-z0-9-]+\/)*(?:#[\w-]+)?)$/u.test(href)) throw new TypeError("Provide a local HTML/fragment or HTTPS link");
  return `<a class="guide-row" href="${esc(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${contents(copy, external ? "↗" : "→")}</a>`;
}
export function guideFold({ id, bodyHTML, ...copy }) {
  // bodyHTML is an authored snippet, not a feed or reader input.
  return `<details class="guide-fold"${id ? ` id="${esc(id)}"` : ""}><summary class="guide-row">${contents(copy)}</summary><div class="guide-body">${bodyHTML.trim()}</div></details>`;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const payload = JSON.parse(fs.readFileSync(0, "utf8"));
  for (const x of (Array.isArray(payload) ? payload : [payload])) {
    const result = x.href ? guideLink(x) : guideFold(x);
    process.stdout.write(result + "\n");
  }
}
