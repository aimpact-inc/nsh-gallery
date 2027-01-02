import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

test("entry bar describes the actual displayed source and never offers a fake paired page", async () => {
  const galleries = JSON.parse(await readFile(new URL("./galleries.json", import.meta.url), "utf8"));
  const elements = new Map();
  const handlers = new Map();
  const makeElement = () => ({
    dataset: {}, children: [],
    replaceChildren(...children) { this.children = children; },
    append(...children) { this.children.push(...children); },
    setAttribute() {},
    addEventListener(name, callback) { handlers.set(name, callback); },
    contentWindow: { location: { replace(src) { this.src = src; } } },
  });
  const html = await readFile(new URL("./site/index.html", import.meta.url), "utf8");
  for (const [, id] of html.matchAll(/id="([^"]+)"/g)) elements.set(id, makeElement());
  globalThis.document = {
    getElementById(id) { return elements.get(id); },
    createElement: makeElement,
    createTextNode: text => text,
    documentElement: {},
    querySelectorAll: () => [],
  };
  globalThis.fetch = async () => ({ json: async () => galleries });
  globalThis.localStorage = { getItem: () => "en", setItem() {} };
  globalThis.location = { hash: "#design" };
  globalThis.addEventListener = (name, callback) => handlers.set(name, callback);
  await import("./site/app.js");

  for (const gallery of galleries) {
    for (const page of gallery.pages) {
      location.hash = `#${gallery.id}/${page.id}`;
      handlers.get("hashchange")();
      const tsx = page.entry.endsWith(".tsx");
      assert.equal(elements.get("entry-language").textContent, tsx ? "TSX entry · Web" : "Rust entry · Web");
      assert.match(elements.get("ota-boundary").textContent, tsx ? /matching native shell and bridge/ : /new native build/);
      const repo = `https://github.com/aimpact-inc/${gallery.repo}`;
      assert.equal(elements.get("entry-source").href, `${repo}/${tsx ? "blob" : "tree"}/main/${gallery.dir}${tsx ? "/" + page.entry : ""}`);
      assert.equal(elements.get("stage").contentWindow.location.src, `${gallery.id}/${page.id}.html?lang=en`);
      assert.equal(elements.get("pages").children.length, gallery.pages.length);
      if (gallery.consumerSource) {
        const [link, note] = elements.get("entry-note").children;
        assert.equal(link.href, `${repo}/blob/main/${gallery.consumerSource}`);
        assert.match(note, /not a runnable comparison page/);
      } else {
        assert.match(elements.get("entry-note").textContent, /No equivalent native Rust gallery/);
      }
    }
  }
  handlers.get("click")();
  assert.equal(elements.get("entry-language").textContent, "TSX 入口 · Web");
  assert.match(elements.get("ota-boundary").textContent, /原生宿主与桥接须匹配/);
  location.hash = "#gen";
  handlers.get("hashchange")();
  assert.equal(elements.get("entry-language").textContent, "Rust 入口 · Web");
  assert.match(elements.get("ota-boundary").textContent, /重新构建原生应用/);
});
