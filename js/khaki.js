/* Khaki timeline — styled from the Figma frame "khaki page", laid out from "khaki page 2" (1512 × 982),
   built the same way as js/paisley.js.
   - Icons run left to right in timeline order: the n-th icon from the left is the n-th row of js/khaki-data.js.
   - Fixed layout from Figma "khaki page 2" (CHAINS below), the same on every load. Icons only ever touch corner to corner,
     in short zigzag chains; the chains next to the title meet its corners, like in Figma.
   - Icon looks, as in the Figma frame: "clear" = no fill, navy icon · "yellow" = yellow square, navy icon ·
     "navy" = navy square, lavender icon. The hover card takes the same colour as its icon.
   - Hover (or focus / tap) an icon: its card grows out of it. One card corner sits exactly over the icon;
     which corner is random (among the ones that keep the card on screen).
   - Images sit where they are in "khaki page 2" (IMAGES below), each in a thin frame with the same icon in all four corners,
     picked at random per image. Frames alternate yellow / lavender left to right. Icons never touch a frame.
   The page is one window tall: the layout is scaled to fit (see --u in css/khaki.css) and the title
   is kept in the vertical centre. */

(() => {
  const W = 1512;
  const S = 46.331; // icon square
  const CARD_W = 311;
  const BAND = 23; // image frame band
  const OUT = 8; // how far the frame reaches outside the Figma picture (the rest of the band covers the picture's edge)
  const TITLE_MID = 477 + 93 / 2; // vertical centre of the title in Figma

  // Fixed layout (the same on every load). Icons are in sheet order from left to right: the n-th icon is row n.
  // Neighbouring icons in a chain meet only at a corner; the chains beside the title meet its corners.
  // look: "clear" = no fill, navy icon · "yellow" = yellow square, navy icon · "navy" = navy square, lavender icon.
  // key (shape) comes from the row's category: a Significance, b History, c Reflections, d Etymology.
  const TL = { x: 606, y: 477, w: 217, h: 93 }; // title outline
  const KEY = { Significance: "a", History: "b", Reflections: "c", Etymology: "d" };
  // Layout copied from the Figma frame "khaki page 2" (node 868:6317): chains start where Aru placed them, and every
  // next icon steps exactly one square right and one square up ("u") or down ("d"), so neighbours meet only at a corner.
  const CHAINS = [
    { x: 126, y: 522, steps: "ud", looks: ["navy", "clear", "clear"] }, // 1–3
    { x: 340, y: 646, steps: "du", looks: ["clear", "yellow", "yellow"] }, // 4–6
    { x: TL.x - 2 * S, y: TL.y - 2 * S, steps: "d", looks: ["yellow", "navy"] }, // 7–8, meets the title's top-left corner
    { x: 823, y: 293, steps: "dud", looks: ["clear", "clear", "navy", "yellow"] }, // 9–12
    { x: 1032, y: 580, steps: "udd", looks: ["clear", "navy", "clear", "yellow"] }, // 13–16
    { x: 1253, y: 405, steps: "u", looks: ["yellow", "navy"] }, // 17–18
  ];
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

  // Pictures (x, y, w, h = the picture box in "khaki page 2"). Each frame reaches OUT further.
  const IMAGES = [
    { src: "assets/khaki/khaki-07.jpg", alt: "Levi Strauss & Co. catalogue page of khaki work pants", x: 60, y: 294, w: 105.6, h: 150 },
    { src: "assets/khaki/khaki-01.jpg", alt: "Painting of a soldier of the British Indian Army in a khaki uniform", x: 101, y: 630, w: 193, h: 169 },
    { src: "assets/khaki/khaki-04.jpg", alt: "Painting of Indian soldiers in khaki uniforms", x: 329, y: 468, w: 207, h: 139 },
    { src: "assets/khaki/khaki-03.jpg", alt: "British army uniforms from 1759 to 1835, all in red coats", x: 583, y: 248, w: 200, h: 134 },
    { src: "assets/khaki/khaki-05.jpg", alt: "Photograph of American soldiers in khaki uniforms, 1898", x: 711, y: 626, w: 228, h: 152 },
    { src: "assets/khaki/khaki-02.jpg", alt: "Folded leg of khaki chino trousers", x: 869, y: 434, w: 144, h: 107 },
    { src: "assets/khaki/khaki-06.jpg", alt: "Painting of Indian cavalry officers in khaki", x: 1269, y: 631, w: 196, h: 147 },
  ];

  const CORNERS = ["tl", "tr", "bl", "br"];
  const ICON_KEYS = ["a", "b", "c", "d"];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const icon = (key) => `<svg class="i-${key}" aria-hidden="true"><use href="#i-${key}"/></svg>`;
  const corners = (cls, key) => CORNERS.map((c) => `<span class="${cls} ${c}">${icon(key)}</span>`).join("");

  const stage = document.querySelector(".stage");
  const items = (window.KHAKI_TIMELINE || []).slice().sort((a, b) => a.order - b.order);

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

  if (items.length > ICONS.length) console.warn(`Khaki: ${items.length - ICONS.length} sheet row(s) have no icon in the layout`);

  /* ---------- Image frames ---------- */

  IMAGES.slice()
    .sort((a, b) => a.x - b.x)
    .forEach((img, i) => {
      const fig = document.createElement("figure");
      fig.className = `photo${i % 2 ? " photo--bg" : ""}`;
      fig.style.cssText = `--x:${img.x - OUT};--y:${img.y - OUT};--w:${img.w + OUT * 2};--h:${img.h + OUT * 2}`;
      fig.innerHTML =
        `<img src="${img.src}" alt="${escapeHtml(img.alt)}" />` + corners("photo-corner", pick(ICON_KEYS));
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
