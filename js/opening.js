// Opening scrollytelling for Roots.
// 1. Loading screen: the four icons appear one by one, left to right, twice.
// 2. Text blocks ([data-lines]) appear line by line as you scroll.
// 3. Scenes ([data-scene]): image → card → text → icons, all tied to scroll.

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const range = (v, start, end) => clamp((v - start) / (end - start));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let ready = false;

/* ---------- 1. Loading screen ---------- */

async function runLoader() {
  const icons = [...document.querySelectorAll("[data-loader-icon]")];
  if (reduceMotion) {
    icons.forEach((icon) => icon.classList.add("is-on"));
    return;
  }

  const step = 300; // time between icons
  for (let cycle = 0; cycle < 2; cycle++) {
    await wait(cycle === 0 ? 400 : 250);
    for (const icon of icons) {
      icon.classList.add("is-on");
      await wait(step);
    }
    if (cycle === 0) {
      await wait(350);
      icons.forEach((icon) => icon.classList.remove("is-on"));
      await wait(300);
    }
  }
  await wait(300);
}

/* ---------- 2. Line-by-line text ---------- */

// Wrap every word (and inline icon) in a span so we can find which line it sits on.
function splitWords(node) {
  [...node.childNodes].forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      const parts = child.textContent.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const span = document.createElement("span");
          span.className = "word";
          span.textContent = part;
          frag.appendChild(span);
        }
      });
      child.replaceWith(frag);
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      if (child.classList.contains("tile")) {
        child.classList.add("word");
      } else if (child.tagName !== "BR") {
        splitWords(child);
      }
    }
  });
}

let lines = []; // [{ top, words: [] }]

function measureLines() {
  lines = [];
  const byTop = new Map();
  document.querySelectorAll("[data-lines] .word").forEach((word) => {
    // ignore the reveal offset so measuring isn't affected by the animation
    const top = Math.round((word.getBoundingClientRect().top + window.scrollY) / 8) * 8;
    if (!byTop.has(top)) byTop.set(top, []);
    byTop.get(top).push(word);
  });
  byTop.forEach((words, top) => lines.push({ top, words }));
  lines.sort((a, b) => a.top - b.top);
}

function updateLines() {
  const revealLine = window.scrollY + window.innerHeight * 0.85;
  lines.forEach((line) => {
    const show = line.top < revealLine;
    line.words.forEach((word) => word.classList.toggle("is-in", show));
  });
}

/* ---------- 3. Scenes: image → card → text → icons ---------- */

const scenes = [...document.querySelectorAll("[data-scene]")].map((scene) => ({
  anchor: scene.querySelector("[data-scene-anchor]"),
  image: [...scene.querySelectorAll('[data-part="image"]')],
  card: [...scene.querySelectorAll('[data-part="card"]')],
  text: [...scene.querySelectorAll('[data-part="text"]')],
  icons: [...scene.querySelectorAll('[data-part="icon"]')],
}));

function show(el, amount, { lift = 0, scale = 1 } = {}) {
  el.style.opacity = amount.toFixed(3);
  const y = (1 - amount) * lift;
  const s = 1 - (1 - amount) * (1 - scale);
  el.style.transform = `translateY(${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
}

function updateScenes() {
  const vh = window.innerHeight;
  scenes.forEach((scene) => {
    const top = scene.anchor.getBoundingClientRect().top;
    // 0 when the scene's anchor enters the bottom of the screen, 1 when it's near the top
    const p = clamp((vh * 0.95 - top) / (vh * 0.7));

    const steps = [];
    if (scene.image.length) steps.push(["image", { lift: 0 }]);
    if (scene.card.length) steps.push(["card", { lift: 24 }]);
    if (scene.text.length) steps.push(["text", { lift: 16 }]);
    const iconShare = scene.icons.length ? 0.45 : 0;
    const each = steps.length ? (1 - iconShare) / steps.length : 0;

    steps.forEach(([part, opts], i) => {
      const amount = range(p, i * each, (i + 1) * each);
      scene[part].forEach((el) => show(el, amount, opts));
    });

    const iconStart = 1 - iconShare;
    const n = scene.icons.length;
    scene.icons.forEach((icon, i) => {
      const start = iconStart + (i / n) * iconShare * 0.85;
      const amount = range(p, start, start + iconShare * 0.15 + 0.02);
      show(icon, amount, { scale: 0.6 });
    });
  });
}

/* ---------- Scroll loop ---------- */

let ticking = false;

function update() {
  ticking = false;
  if (!ready) return;
  updateLines();
  updateScenes();
}

function requestUpdate() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(update);
  }
}

async function start() {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  document.querySelectorAll("[data-lines]").forEach(splitWords);
  updateScenes(); // hide every scene part before anything shows

  await runLoader();
  if (document.fonts) await document.fonts.ready;

  measureLines();
  document.body.classList.remove("is-loading");
  ready = true;
  update();
}

window.addEventListener("scroll", requestUpdate, { passive: true });
window.addEventListener("resize", () => {
  if (!ready) return;
  measureLines();
  requestUpdate();
});

start();
