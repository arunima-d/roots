// Icon key, shared by every Roots page. It sits in the bottom-right corner, where it is on the
// Figma "landing page" frame, and stays there while you scroll.
// Hovering (or focusing) an icon fills its square and opens its card, from the Figma frames
// "history hover", "etymology hover", "significance hover" and "reflection hover".
// On the four artifact pages it also adds the back button (Figma frame "back button") in the
// top-left corner, which returns to the landing page.
// Needs the icon sprite (#i-a … #i-d) on the page and css/key.css.

(() => {
  // The icon key, left to right. Icons: i-b History, i-d Etymology, i-a Significance, i-c Reflection.
  const KEY = [
    {
      icon: "b", look: "history", title: "History",
      text: "Everything comes from somewhere. What are the stories behind the things we don’t give a second thought to? What brings them to us? What can the past teach us about right now?",
    },
    {
      icon: "d", look: "etymology", title: "Etymology",
      text: "What’s in a name? How does language change the way we perceive something? When clothing travels across cultures, what we call it often changes as well. Is it assimilating or erasing an origin?",
    },
    {
      icon: "a", look: "significance", title: "Significance",
      text: "There is meaning in everything, even if we don’t mean for it to be. When cultures are exchanged, how does that meaning preserve itself? How does it change? How do we make an effort to preserve it?",
    },
    {
      icon: "c", look: "reflection", title: "Reflection",
      text: "What questions do we need to ask ourselves when looking at cultures other than our own? How do we learn from the mistakes of our past? How do we learn?",
    },
  ];

  const key = document.createElement("div");
  key.className = "site-key";
  key.setAttribute("role", "group");
  key.setAttribute("aria-label", "Icon key");
  key.innerHTML = KEY.map(
    (k, i) => `
    <div class="sk-item sk-item--${k.look}">
      <button class="sk-icon sk-icon--${k.icon}" type="button" style="--n:${i}"
        aria-describedby="sk-card-${i}" aria-label="${k.title}">
        <svg aria-hidden="true"><use href="#i-${k.icon}"/></svg>
      </button>
      <div class="sk-card" id="sk-card-${i}" role="tooltip">
        <p class="sk-card-title">${k.title}</p>
        <p class="sk-card-text">${k.text}</p>
      </div>
    </div>`
  ).join("");
  document.body.appendChild(key);

  // Open a card from script as well as from CSS :hover. Some browsers (Safari in particular) don't
  // always pass :hover up from the SVG <use> icon to its button, so the card never showed.
  key.querySelectorAll(".sk-item").forEach((item) => {
    const btn = item.querySelector(".sk-icon");
    const open = () => item.classList.add("is-open");
    const close = () => item.classList.remove("is-open");
    btn.addEventListener("pointerenter", open);
    btn.addEventListener("mouseenter", open);
    btn.addEventListener("pointerleave", close);
    btn.addEventListener("mouseleave", close);
    btn.addEventListener("focus", open);
    btn.addEventListener("blur", close);
  });

  // Back button, artifact pages only. Arrow drawn as in Figma (49 × 41 frame, 2px lines).
  const artifactPage = document.body.matches(".paisley-page, .khaki-page, .bangles-page, .dupatta-page");
  let back = null;
  if (artifactPage) {
    back = document.createElement("a");
    back.className = "site-back";
    back.href = "landing.html";
    back.setAttribute("aria-label", "Back to all artifacts");
    back.innerHTML = `
      <svg viewBox="0 0 49 41" aria-hidden="true">
        <line x1="10" y1="22" x2="37" y2="22" />
        <line x1="10.7071" y1="22.2929" x2="20.7071" y2="32.2929" />
        <line x1="10.7071" y1="21.7071" x2="20.7071" y2="11.7071" />
      </svg>`;
    document.body.appendChild(back);

    // This page's illustration from the landing page, small, beside the back button.
    const ART = {
      "paisley-page": { src: "assets/landing/paisley.png", alt: "Paisley illustration", w: 469.435 },
      "khaki-page": { src: "assets/landing/khaki.png", alt: "Khaki illustration", w: 499.435 },
      "bangles-page": { src: "assets/landing/bangles.png", alt: "Bangles and jhumkas illustration", w: 318.435 },
      "dupatta-page": { src: "assets/landing/dupatta.png", alt: "Dupatta illustration", w: 357 },
    };
    const art = ART[[...document.body.classList].find((c) => ART[c])];
    if (art) {
      const img = document.createElement("img");
      img.className = "site-art";
      img.src = art.src;
      img.alt = art.alt;
      img.style.setProperty("--w", art.w);
      document.body.appendChild(img);
      back.art = img;
    }
  }

  // "Open all" button, artifact pages only (Figma frame "open all"), bottom-left across from the key.
  // It asks the page script to open every card ("cards:toggle"); the page answers with "cards:state"
  // and the label switches to "close" while everything is open.
  let openAll = null;
  if (artifactPage && document.querySelector(".card")) {
    openAll = document.createElement("button");
    openAll.type = "button";
    openAll.className = "site-open-all";
    openAll.textContent = "OPEN ALL";
    openAll.setAttribute("aria-pressed", "false");
    openAll.addEventListener("click", () => document.dispatchEvent(new CustomEvent("cards:toggle")));
    document.addEventListener("cards:state", (e) => {
      const on = e.detail.allOpen;
      openAll.textContent = on ? "CLOSE" : "OPEN ALL";
      openAll.setAttribute("aria-pressed", String(on));
    });
    document.body.appendChild(openAll);
  }

  const show = (delay = 0) => {
    key.style.setProperty("--delay", `${delay}ms`);
    if (back) back.style.setProperty("--delay", `${delay}ms`);
    if (back && back.art) back.art.style.setProperty("--delay", `${delay}ms`);
    if (openAll) openAll.style.setProperty("--delay", `${delay}ms`);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        key.classList.add("is-in");
        if (back) back.classList.add("is-in");
        if (back && back.art) back.art.classList.add("is-in");
        if (openAll) openAll.classList.add("is-in");
      })
    );
  };

  if (document.querySelector('[data-landing="load"]')) {
    // landing.html: the key is the last piece of the landing to fade in
    show(4500);
  } else if (document.querySelector('[data-landing="scroll"]')) {
    // index.html: no key during the opening essay. It fades in as the last piece of the
    // landing page, and hides again if the reader scrolls back up into the essay.
    const landing = document.querySelector('[data-landing="scroll"]');
    let revealed = false;
    const update = () => {
      if (!revealed) return;
      const onLanding = landing.getBoundingClientRect().top < window.innerHeight * 0.5;
      key.classList.toggle("is-in", onLanding);
    };
    document.addEventListener("landing:reveal", () => {
      revealed = true;
      show(4500);
      // after the first fade, later show/hide is quicker
      setTimeout(() => key.style.setProperty("--delay", "0ms"), 4600);
    });
    window.addEventListener("scroll", update, { passive: true });
  } else {
    show(300);
  }
})();
