/* Paisley timeline — laid out from the Figma frame "paisley page 2" (1512 × 982).
   - Icons and images sit where Aru placed them in Figma. Icons are in timeline order left to right,
     so the n-th icon from the left is the n-th row of js/paisley-data.js.
   - Icon square colours come from Figma (not from the sheet's Culture / Appropriation tags):
       "clear" = no fill, brown icon · "teal" = teal square, brown icon · "brown" = brown square, orange icon.
     The hover card takes the same colour as its icon.
   - Hover (or focus / tap) an icon: its card grows out of it. One card corner sits exactly over the icon;
     which corner is random (among the ones that keep the card on screen).
   - Each image gets a frame (mostly over the edge of the Figma picture) with the same icon in all four corners,
     picked at random per image. Frames alternate teal / orange from left to right.
   The page is one window tall: the layout is scaled to fit (see --u in css/paisley.css) and the title
   is kept in the vertical centre. */

(() => {
  const W = 1512;
  const S = 46.331; // icon square
  const CARD_W = 311;
  const BAND = 23; // image frame band
  const OUT = 8; // how far the frame reaches outside the Figma picture (the rest of the band covers the picture's edge)
  const TITLE_MID = 423 + 136 / 2; // vertical centre of the title in Figma

  // Icon squares from Figma, left to right. key: a Significance, b History, c Reflections, d Etymology
  const ICONS = [
    { x: 88, y: 459, key: "d", look: "clear" },
    { x: 133, y: 504, key: "b", look: "teal" },
    { x: 179, y: 459, key: "a", look: "brown" },
    { x: 225, y: 413, key: "a", look: "clear" },
    { x: 491, y: 423, key: "b", look: "clear" },
    { x: 505, y: 707, key: "b", look: "clear" },
    { x: 551, y: 753, key: "b", look: "brown" },
    { x: 597.331, y: 799.331, key: "c", look: "teal" }, // reflection, joins the corner of the icon before it
    { x: 741, y: 301, key: "b", look: "teal" },
    { x: 977, y: 582, key: "b", look: "teal" },
    { x: 1023, y: 536, key: "d", look: "clear" },
    { x: 1069, y: 582, key: "c", look: "teal" },
    { x: 1115, y: 536, key: "d", look: "brown" },
    { x: 1161, y: 347, key: "b", look: "clear" },
    { x: 1207, y: 393, key: "b", look: "brown" },
    { x: 1253, y: 439, key: "b", look: "teal" },
    { x: 1350, y: 439, key: "b", look: "clear" },
    { x: 1396, y: 689, key: "d", look: "teal" },
    { x: 1442.331, y: 642.669, key: "c", look: "brown" }, // reflection, joins the corner of the icon before it
  ];

  // Pictures from Figma (x, y, w, h = the picture box in Figma). Each frame's outer edge sits OUT px outside
  // that box, and the picture shows inside the frame band.
  const IMAGES = [
    { src: "assets/paisley/paisley-06.jpg", alt: "Carved wooden printing blocks", x: 114, y: 678, w: 239.1, h: 159.5 },
    { src: "assets/paisley/paisley-03.jpg", alt: "Photograph of a square in Paisley, Scotland", x: 291, y: 320, w: 191, h: 132.1 },
    { src: "assets/paisley/paisley-01.jpg", alt: "Carved paisley motifs on stone columns", x: 265, y: 492, w: 213.5, h: 159.5 },
    { src: "assets/paisley/paisley-04.jpg", alt: "Painted tiles with a paisley and floral pattern", x: 747, y: 628, w: 143, h: 215 },
    { src: "assets/paisley/paisley-persian.jpg", alt: "Persian paisley fabric", x: 470, y: 115, w: 255, h: 161 },
    { src: "assets/paisley/paisley-05.jpg", alt: "Portrait of a man in a paisley-patterned robe", x: 866, y: 166, w: 110.7, h: 166.9 },
    { src: "assets/paisley/1967-glamour-magazine.jpg", alt: "1967 Glamour magazine page with a paisley dress", x: 998, y: 236, w: 142, h: 204 },
    { src: "assets/paisley/paisley-beatles.jpg", alt: "The Beatles wearing paisley in the 1960s", x: 1042, y: 686, w: 286, h: 115 },
  ];

  const CORNERS = ["tl", "tr", "bl", "br"];
  const ICON_KEYS = ["a", "b", "c", "d"];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const icon = (key) => `<svg class="i-${key}" aria-hidden="true"><use href="#i-${key}"/></svg>`;
  const corners = (cls, key) => CORNERS.map((c) => `<span class="${cls} ${c}">${icon(key)}</span>`).join("");

  const stage = document.querySelector(".stage");
  const items = (window.PAISLEY_TIMELINE || []).slice().sort((a, b) => a.order - b.order);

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
    tile.innerHTML = icon(spot.key);
    stage.append(tile);
    if (!item) return null; // more icons than rows in the sheet: draw it, but no card

    const id = `card-${i}`;
    tile.setAttribute("aria-label", `${item.category}: ${item.text}`);
    tile.setAttribute("aria-describedby", id);

    const card = document.createElement("figure");
    card.className = `card card--${spot.look}`;
    card.id = id;
    card.setAttribute("role", "tooltip");
    card.innerHTML = `${corners("card-corner", spot.key)}<p>${escapeHtml(item.text)}</p>`;
    stage.append(card);

    return { ...spot, tile, card, corner: pick(CORNERS) };
  }).filter(Boolean);

  if (items.length > ICONS.length) console.warn(`Paisley: ${items.length - ICONS.length} sheet row(s) have no icon in the layout`);

  /* ---------- Image frames ---------- */

  IMAGES.slice()
    .sort((a, b) => a.x - b.x)
    .forEach((img, i) => {
      const fig = document.createElement("figure");
      fig.className = `photo${i % 2 ? " photo--orange" : ""}`;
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
