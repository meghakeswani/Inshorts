/* Direction C: Swipe home. One story card per stop, and each swipe brings the map closer to home. */
const sub = STOPS.map(() => 0);
const slide = i => {
  const list = storiesAt(i), s = list[sub[i] % list.length], next = list[(sub[i] + 1) % list.length];
  return `<div class="window">${placeChip(s)}</div><article class="card">${ears(s)}
    <div class="scroll"><h1>${s.title}</h1>${forYou(s)}<p class="text">${s.summary}</p>${meta(s)}</div>
    <div class="strip"><button data-act="swap" data-i="${i}"><b>More from ${SHORT[i]}, ${sub[i] % list.length + 1} of ${list.length}</b><span>${next.title}</span></button><button class="down" data-act="next" aria-label="${i < 4 ? `Next stop, ${SHORT[i + 1]}` : "Finish the path"}">${line_("M12 5v14M6 13l6 6 6-6")}</button></div></article>`;
};
screens.home = () => {
  app.dataset.cover = true;
  show("home", `
    <section class="swipe">
      <ol class="rail" aria-hidden="true">${SHORT.map(t => `<li><span>${t}</span></li>`).join("")}<li class="end">${maki("home")}</li></ol>
      <div class="feed" id="feed" tabindex="0" aria-label="Today's path">
        <div class="slide cover"><div class="top"><h1 class="poster" data-focus tabindex="-1">${pathDone() ? "Read it again" : `${num(distance(lead(0)))} km to home`}</h1><p>Every swipe brings the news closer to you</p><span class="streak">${streak().n}-day streak</span></div>
          <div class="foot">${button("next", `${line_("M12 19V5M6 11l6-6 6 6")}Swipe up to start`, "hintbtn")}${CREDIT}</div></div>
        ${STOPS.map((_, i) => `<div class="slide" data-s="${i}">${slide(i)}</div>`).join("")}
      </div>
    </section>`);
  const feed = document.getElementById("feed"), dots = [...ui.querySelectorAll(".rail li")];
  let now = -2, t;
  const look = (force) => {
    const k = Math.round(feed.scrollTop / feed.clientHeight) - 1;
    if (k === now && !force) return;
    now = k; app.dataset.cover = k < 0;
    dots.forEach((d, i) => { d.classList.toggle("now", i === k); d.classList.toggle("did", i < k); });
    if (k < 0) return M.overview([0, 1].map(i => ({ at: placeOf(lead(i)), html: `<span class="name">${lead(i).place}</span>` })), STOPS.map((_, i) => placeOf(lead(i))), HOME, { top: 110, bottom: 130 });
    const list = storiesAt(k), s = list[sub[k] % list.length];
    clearTimeout(t); t = setTimeout(() => { if (feed.isConnected && now === k) markRead(s); }, 800);
    M.place(s, HOME, { top: 44, bottom: feed.querySelector(`[data-s="${k}"] .card`).offsetHeight + 24 });
  };
  let f; feed.addEventListener("scroll", () => { cancelAnimationFrame(f); f = requestAnimationFrame(() => feed.isConnected && look()); });
  screens.home.look = look;
  look();
};
Object.assign(actions, {
  next() {
    const feed = document.getElementById("feed"), k = Math.round(feed.scrollTop / feed.clientHeight);
    if (k === STOPS.length) { storiesAt(4).slice(sub[4] % storiesAt(4).length, sub[4] % storiesAt(4).length + 1).forEach(markRead); if (pathDone()) return go("done"); return feed.scrollTo({ top: (nextStop() + 1) * feed.clientHeight, behavior: "auto" }); }
    if (k > 0) markRead(storiesAt(k - 1)[sub[k - 1] % storiesAt(k - 1).length]);
    feed.scrollTo({ top: (k + 1) * feed.clientHeight, behavior: REDUCED ? "auto" : "smooth" });
  },
  swap(b) { const i = +b.dataset.i; sub[i]++; ui.querySelector(`[data-s="${i}"]`).innerHTML = slide(i); ui.querySelector(`[data-s="${i}"] [data-act="swap"]`).focus({ preventScroll: true }); screens.home.look(true); }
});
start();
