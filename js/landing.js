// Landing page for Roots — Figma frame "landing page" (1512 × 982).
// Builds the four artifacts and their name cards into every [data-landing] element.
// The icon key in the bottom-right corner is shared by every page: see js/key.js.
//
// <div class="landing" data-landing="scroll"> (in index.html): the screen goes blank after the
//   essay, and once the landing fills the screen its pieces fade in one after another.
// <div class="landing" data-landing="load"> (landing.html): the pieces fade in on page load.
//
// Positions are Figma coordinates.

(() => {
  const ARTIFACTS = [
    // Listed in Figma's layer order, so they overlap the same way.
    { href: "khaki.html", img: "assets/landing/khaki.png", alt: "Illustration of a khaki uniform shirt and shorts", x: 420, y: 161, w: 499.435 },
    { href: "paisley.html", img: "assets/landing/paisley.png", alt: "Illustration of two paisley motifs", x: 185, y: 509, w: 469.435 },
    { href: "dupatta.html", img: "assets/landing/dupatta.png", alt: "Illustration of an orange dupatta", x: 947, y: 81, w: 357 },
  ];

  // Name cards are the Figma groups exported as images (2x), so they look exactly like the design.
  const LABELS = [
    { href: "dupatta.html", img: "assets/landing/label-dupatta.png", text: "Dupatta", x: 1304, y: 461, w: 149.727 },
    { href: "bangles.html", img: "assets/landing/label-bangles.png", text: "Bangles & Jhumkas", x: 1005, y: 549, w: 198.15 },
    { href: "paisley.html", img: "assets/landing/label-paisley.png", text: "Paisley", x: 47, y: 451, w: 138.259 },
  ];

  // Drawn after the labels above, as in Figma.
  const LATE_ARTIFACTS = [
    { href: "bangles.html", img: "assets/landing/bangles.png", alt: "Illustration of gold bangles and jhumka earrings", x: 698, y: 504, w: 318.435 },
  ];
  const LATE_LABELS = [
    { href: "khaki.html", img: "assets/landing/label-khaki.png", text: "Khaki", x: 285, y: 359, w: 138.259 },
  ];


  const pos = (o) => `--x:${o.x};--y:${o.y}${o.w ? `;--w:${o.w}` : ""}${o.h ? `;--h:${o.h}` : ""}`;

  const artifact = (a) => `
    <a class="lp-art lp-fade" href="${a.href}" style="${pos(a)}">
      <img src="${a.img}" alt="${a.alt}" />
    </a>`;

  const label = (l) => `
    <a class="lp-label lp-fade" href="${l.href}" style="${pos(l)}">
      <img src="${l.img}" alt="${l.text}" />
    </a>`;

  // Top left: "Back to the beginning" (restarts the opening essay) and the short description card.
  // The outlined "Trace the Roots" title is exported from Figma as an image, like the name cards.
  const intro = () => `
    <div class="lp-intro lp-fade" style="--x:55;--y:104;--w:325;--h:119">
      <h1 class="lp-intro-title" style="--x:17;--y:17;--w:289.5">
        <img src="assets/landing/trace-the-roots.png" alt="Trace the Roots" />
      </h1>
      <p class="lp-intro-text" style="--x:18;--y:68;--w:290">Click on one of the artifacts to learn more about its history, origin and story!</p>
    </div>
    <a class="lp-begin lp-fade" href="index.html" style="--x:63;--y:72">Back to the beginning</a>`;

  function build(root) {
    root.innerHTML = `
      <div class="lp-stage">
        ${intro()}
        ${ARTIFACTS.map(artifact).join("")}
        ${LABELS.map(label).join("")}
        ${LATE_ARTIFACTS.map(artifact).join("")}
        ${LATE_LABELS.map(label).join("")}
      </div>`;

    // Fade order: description card, back link, the four artifacts, then their labels.
    // The icon key (js/key.js) fades in last.
    const order = [
      root.querySelector(".lp-intro"),
      root.querySelector(".lp-begin"),
      ...root.querySelectorAll(".lp-art"),
      ...root.querySelectorAll(".lp-label"),
    ];
    order.forEach((el, i) => el.style.setProperty("--i", i));
  }

  function reveal(root) {
    root.classList.add("is-in");
    document.dispatchEvent(new CustomEvent("landing:reveal"));
  }

  document.querySelectorAll("[data-landing]").forEach((root) => {
    build(root);

    if (root.dataset.landing === "load") {
      requestAnimationFrame(() => requestAnimationFrame(() => reveal(root)));
      return;
    }

    // Scroll mode: reveal once the landing has (almost) filled the screen.
    const check = () => {
      if (root.classList.contains("is-in")) return;
      if (root.getBoundingClientRect().top <= window.innerHeight * 0.08) {
        reveal(root);
        window.removeEventListener("scroll", check);
      }
    };
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
  });
})();
