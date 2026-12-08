/* Dupatta timeline — styled from the Figma frame "dupatta page", laid out from "dupatta page 2" (1512 × 982),
   built the same way as js/bangles.js.
   - Icons run left to right in timeline order: the n-th icon from the left is the n-th row of js/dupatta-data.js.
   - Icons only ever touch corner to corner (never along a side). They run in short zigzag chains; the chain
     before the title meets its top-left corner and the chain after it meets its bottom-right corner, like in Figma.
     The composition is fixed (CHAINS below), the same on every load.
   - Icon looks follow the Figma frame: "clear" = no fill, maroon icon · "lav" = orange square, maroon icon ·
     "navy" = maroon square, mint icon. The hover card takes the same colour as its icon.
   - Hover (or focus / tap) an icon: its card grows out of it. One card corner sits exactly over the icon;
     which corner is random (among the ones that keep the card on screen).
   - Images: IMAGES below, at their spots in "dupatta page 2", fixed like the icons. Each gets a thin frame (orange or mint, alternating) with the same
     icon in all four corners.
   The page is one window tall: the layout is scaled to fit (see --u in css/dupatta.css) and the title
   is kept in the vertical centre. */

(() => {
  const W = 1512;
  const S = 46.331; // icon square
  const CARD_W = 311;
  const BAND = 23; // image frame band
  const OUT = 8; // how far the frame reaches outside the Figma picture (the rest of the band covers the picture's edge)
  const TITLE_MID = 477 + 93 / 2; // vertical centre of the title in Figma

  // Layout copied from the Figma frame "dupatta page 2" (node 868:7192): chains start where Aru placed them, and every
  // next icon steps exactly one square right and one square up ("u") or down ("d"), so neighbours meet only at a corner.
  // Chains never share a column, so the n-th icon from the left is the n-th sheet row. Figma has 17 icons for 18 rows,
  // so the last chain got one extra icon.
  // key: a Significance, b History, c Reflections, d Etymology
  const TL = { x: 606, y: 477, w: 245, h: 93 }; // title outline
  const CHAINS = [
    { x: 82, y: 309, steps: "d", looks: ["navy", "clear"] }, // 1–2
    { x: 217, y: 487, steps: "du", looks: ["lav", "clear", "navy"] }, // 3–5
    { x: 355, y: 683, steps: "u", looks: ["clear", "lav"] }, // 6–7
    { x: TL.x - S, y: TL.y - S, steps: "", looks: ["lav"] }, // 8, meets the title's top-left corner
    { x: TL.x + TL.w, y: TL.y + TL.h, steps: "d", looks: ["clear", "navy"] }, // 9–10, from the title's bottom-right corner
    { x: 937, y: 381, steps: "uddu", looks: ["lav", "navy", "clear", "lav", "navy"] }, // 11–15
    { x: 1347, y: 625, steps: "ud", looks: ["navy", "lav", "clear"] }, // 16–18 (18 added)
  ];
  const KEY = { Significance: "a", History: "b", Reflections: "c", Etymology: "d" };

  const ICONS = [];
  CHAINS.forEach((c) => {
    let { x, y } = c;
    c.looks.forEach((look, i) => {
      if (i) {
        x += S;
        y += c.steps[i - 1] === "u" ? -S : S;
      }
      ICONS.push({ x, y, look });
    });
  });

  // Pictures (x, y, w, h = the picture box in Figma units; the frame reaches OUT beyond it), where they are in
  // "dupatta page 2". Aru's "dupatta images" folder, resized copies in assets/dupatta/. k = the icon in the frame's corners.
  const IMAGES = [
    { src: "assets/dupatta/dupatta-01.jpg", alt: "Miniature painting of a woman with a sheer dupatta over her head", x: 86, y: 611, w: 146, h: 223, k: "d" },
    { src: "assets/dupatta/dupatta-03.jpg", alt: "Black and white film still of a woman under a sheer veil", x: 304, y: 213, w: 240, h: 181, k: "b" }, // Figma 258,213 256×193, nudged clear of the top-left illustration
    { src: "assets/dupatta/dupatta-04.jpg", alt: "White dupatta with a red embroidered border hanging from a tree", x: 539, y: 646, w: 170, h: 207, k: "a" },
    { src: "assets/dupatta/dupatta-05.jpg", alt: "Film still of a woman in a pink dupatta in front of a crowd", x: 981, y: 614, w: 301, h: 146, k: "c" },
    { src: "assets/dupatta/dupatta-02.jpg", alt: "Folk painting of a woman in a red patterned dupatta", x: 1279, y: 288, w: 144, h: 222, k: "d" },
  ];

  const CORNERS = ["tl", "tr", "bl", "br"];
  const ICON_KEYS = ["a", "b", "c", "d"];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const icon = (key) => `<svg class="i-${key}" aria-hidden="true"><use href="#i-${key}"/></svg>`;
  const corners = (cls, key) => CORNERS.map((c) => `<span class="${cls} ${c}">${icon(key)}</span>`).join("");

  const stage = document.querySelector(".stage");
  const items = (window.DUPATTA_TIMELINE || []).slice().sort((a, b) => a.order - b.order);

  /* ---------- Keep the title in the vertical centre of the window ---------- */

  const unit = () => stage.clientWidth / W;
  let oy = 0; // Figma y + oy = y on screen (in Figma units)
  function centre() {
    const H = stage.clientHeight / unit();
    oy = H / 2 - TITLE_MID;
    stage.style.setProperty("--oy", oy.toFixed(2));
  }
  centre();
  addEventListener("resize", centre);

  /* ---------- Icons and their cards ---------- */

  const placed = ICONS.map((spot, i) => {
    const item = items[i];
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = `tile tile--${spot.look}`;
    tile.style.cssText = `--x:${spot.x};--y:${spot.y}`;
    const key = item ? KEY[item.category] || "b" : "b";
    tile.innerHTML = icon(key);
    stage.append(tile);
    if (!item) return null; // more icons than rows in the sheet: draw it, but no card

    const id = `card-${i}`;
    tile.setAttribute("aria-label", `${item.category}: ${item.text}`);
    tile.setAttribute("aria-describedby", id);

    const card = document.createElement("figure");
    card.className = `card card--${spot.look}`;
    card.id = id;
    card.setAttribute("role", "tooltip");
    card.innerHTML = `${corners("card-corner", key)}<p>${escapeHtml(item.text)}</p>`;
    stage.append(card);

    return { ...spot, tile, card, corner: pick(CORNERS) };
  }).filter(Boolean);

  if (items.length > ICONS.length) console.warn(`Dupatta: ${items.length - ICONS.length} sheet row(s) have no icon in the layout`);

  /* ---------- Image frames ---------- */

  IMAGES.slice()
    .sort((a, b) => a.x - b.x)
    .forEach((img, i) => {
      const fig = document.createElement("figure");
      fig.className = `photo${i % 2 ? " photo--bg" : ""}`;
      if (!img.src) fig.setAttribute("aria-hidden", "true");
      fig.style.cssText = `--x:${img.x - OUT};--y:${img.y - OUT};--w:${img.w + OUT * 2};--h:${img.h + OUT * 2}`;
      fig.innerHTML =
        (img.src ? `<img src="${img.src}" alt="${escapeHtml(img.alt)}" />` : `<span class="photo-empty"></span>`) +
        corners("photo-corner", img.k || pick(ICON_KEYS));
      stage.append(fig);
    });

  /* ---------- Open a card over its icon ---------- */

  let open = null;
  let allOpen = false; // "open all" (button bottom-left, from js/key.js): every card open at once
  let front = 10; // z-index of the card on top; hovering a card while all are open brings it forward

  function place(p) {
    const u = unit();
    const cw = CARD_W;
    const ch = p.card.offsetHeight / u;
    const H = stage.clientHeight / u;
    // Where the card's top-left goes for each corner, so that corner lands on the icon's same corner.
    const options = {
      tl: { x: p.x, y: p.y },
      tr: { x: p.x + S - cw, y: p.y },
      bl: { x: p.x, y: p.y + S - ch },
      br: { x: p.x + S - cw, y: p.y + S - ch },
    };
    const fits = (c) => {
      const o = options[c];
      return o.x >= 0 && o.x + cw <= W && o.y + oy >= 0 && o.y + oy + ch <= H;
    };
    const corner = fits(p.corner) ? p.corner : CORNERS.filter(fits)[0] || p.corner;
    const o = options[corner];
    p.card.style.setProperty("--x", o.x.toFixed(2));
    p.card.style.setProperty("--y", o.y.toFixed(2));
    p.card.style.transformOrigin = `${corner[1] === "l" ? "left" : "right"} ${corner[0] === "t" ? "top" : "bottom"}`;
  }

  function toFront(p) {
    p.card.style.zIndex = ++front;
  }

  function show(p) {
    if (allOpen) return toFront(p);
    if (open && open !== p) hide(open);
    place(p);
    toFront(p);
    p.card.classList.add("is-open");
    p.tile.classList.add("is-open");
    open = p;
  }

  function hide(p) {
    if (allOpen) return;
    p.card.classList.remove("is-open");
    p.tile.classList.remove("is-open");
    if (open === p) open = null;
  }

  function setAll(on) {
    allOpen = false;
    if (open) hide(open);
    placed.forEach((p) => {
      if (on) place(p);
      p.card.classList.toggle("is-open", on);
      p.tile.classList.toggle("is-open", on);
    });
    allOpen = on;
    document.dispatchEvent(new CustomEvent("cards:state", { detail: { allOpen } }));
  }

  document.addEventListener("cards:toggle", () => setAll(!allOpen));
  addEventListener("resize", () => {
    if (allOpen) placed.forEach(place);
  });

  placed.forEach((p) => {
    let timer;
    const enter = () => {
      clearTimeout(timer);
      show(p);
    };
    const leave = () => {
      timer = setTimeout(() => hide(p), 120);
    };
    p.tile.addEventListener("mouseenter", enter);
    p.tile.addEventListener("mouseleave", leave);
    p.card.addEventListener("mouseenter", enter);
    p.card.addEventListener("mouseleave", leave);
    p.tile.addEventListener("focus", enter);
    p.tile.addEventListener("blur", leave);
    p.tile.addEventListener("click", enter); // taps on touch screens
    p.card.addEventListener("click", enter); // taps on an open card bring it to the front
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (allOpen) setAll(false);
    else if (open) hide(open);
  });
  document.addEventListener("pointerdown", (e) => {
    if (allOpen) return;
    if (open && !open.card.contains(e.target) && !open.tile.contains(e.target)) hide(open);
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  }
})();
