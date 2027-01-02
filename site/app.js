const $ = id => document.getElementById(id);
const words = {
  en: {
    other: "中文", loading: "Loading the native runtime. The first visit takes a moment.",
    tsx: "TSX entry · Web", rust: "Rust entry · Web", source: "Entry source",
    tsxOta: "Installed app OTA: TSX/static changes only, with a matching native shell and bridge.",
    rustOta: "Installed app OTA: Rust code changes need a new native build.",
    sourceOnly: "Source only; not a runnable comparison page.",
  },
  zh: {
    other: "English", loading: "正在加载运行时，首次打开需要一点时间。",
    tsx: "TSX 入口 · Web", rust: "Rust 入口 · Web", source: "入口源码",
    tsxOta: "已安装应用的 OTA：仅 TSX／静态资源更新，原生宿主与桥接须匹配。",
    rustOta: "已安装应用的 OTA：Rust 代码变更需要重新构建原生应用。",
    sourceOnly: "仅源码，并非可运行的对照展示页。",
  },
};
const galleries = await (await fetch("galleries.json")).json();

let language = navigator.language.startsWith("zh") ? "zh" : "en";
try { language = localStorage.getItem("language") ?? language; } catch {}

// The address is #<gallery>/<page>, so any page can be linked to.
function current() {
  const [id, pageId] = location.hash.slice(1).split("/");
  const gallery = galleries.find(g => g.id === id) ?? galleries[0];
  return { gallery, page: gallery.pages.find(p => p.id === pageId) ?? gallery.pages[0] };
}

function link(href, label, active) {
  const a = document.createElement("a");
  a.href = href;
  a.textContent = label;
  if (active) a.setAttribute("aria-current", "page");
  return a;
}

function render() {
  const { gallery, page } = current();
  document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  $("galleries").replaceChildren(...galleries.map(g => link(`#${g.id}`, g.name, g === gallery)));
  $("pages").replaceChildren(...gallery.pages.map(p => link(`#${gallery.id}/${p.id}`, p.name[language], p === page)));
  $("pages").hidden = gallery.pages.length < 2;
  $("about").textContent = gallery.about[language];
  const tsx = page.entry.endsWith(".tsx");
  $("entry-language").textContent = words[language][tsx ? "tsx" : "rust"];
  $("ota-boundary").textContent = words[language][tsx ? "tsxOta" : "rustOta"];
  const repo = `https://github.com/aimpact-inc/${gallery.repo}`;
  $("entry-source").href = `${repo}/${tsx ? "blob" : "tree"}/main/${gallery.dir}${tsx ? "/" + page.entry : ""}`;
  $("entry-source").textContent = words[language].source;
  $("entry-note").replaceChildren();
  if (gallery.consumerSource) {
    const counterpart = link(`${repo}/blob/main/${gallery.consumerSource}`, gallery.entryNote[language]);
    counterpart.target = "_blank";
    counterpart.rel = "noopener";
    $("entry-note").append(counterpart, document.createTextNode(words[language].sourceOnly));
  } else {
    $("entry-note").textContent = gallery.entryNote[language];
  }
  $("source").href = repo;
  $("language").textContent = words[language].other;
  $("loading").textContent = words[language].loading;
  document.querySelectorAll("nav [aria-current]").forEach(a => a.scrollIntoView({ block: "nearest", inline: "nearest" }));

  // A page that has both languages reads its own from the address.
  const src = `${gallery.id}/${page.id}.html?lang=${language}`;
  if ($("stage").dataset.src === src) return;
  $("stage").dataset.src = src;
  $("stage").title = `${gallery.name}: ${page.name[language]}`;
  // replace() keeps the frame out of the history, so Back moves between the pages of this site.
  $("stage").contentWindow.location.replace(src);
}

$("language").addEventListener("click", () => {
  language = language === "zh" ? "en" : "zh";
  try { localStorage.setItem("language", language); } catch {}
  render();
});
addEventListener("hashchange", render);
render();
