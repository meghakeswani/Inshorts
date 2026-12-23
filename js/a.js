/* Direction A: Globe trail. All five stops sit on the globe. */
const node = i => `<button class="node ${stopDone(i) ? "did" : i === nextStop() ? "now" : ""}" data-act="open" data-i="${i}" aria-label="Stop ${i + 1}, ${STOPS[i].name}, ${lead(i).place}${stopDone(i) ? ", done" : ""}"><b>${stopDone(i) ? CHECK : i + 1}</b><span>${SHORT[i]}<small>${lead(i).place}</small></span></button>`;

screens.home = () => {
  const n = nextStop(), started = state.read.length > 0;
  show("home", `
    <section class="globe">
      <div class="top"><h1 class="poster" data-focus tabindex="-1">${n < 0 ? "You made it home" : `${num(distance(lead(0)))} km to home`}</h1><p>${n < 0 ? "Tap any stop to read more" : "Five stops, from the farthest to the closest"}</p><span class="streak">${streak().n}-day streak</span></div>
      <svg class="wedge" aria-hidden="true"><path/></svg>
      <div class="inset"><p>Zoomed in: India</p><div class="trail"><svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M17 5L50 15L83 5"/></svg>${[2, 3, 4].map(node).join("")}</div></div>
      <div class="foot">${n < 0 ? button("done", "See today's streak") : button("go", started ? `Continue to ${SHORT[n]}` : "Start the path")}${CREDIT}</div>
    </section>`);
  const top = ui.querySelector(".top").offsetHeight, inset = ui.querySelector(".inset");
  // Lines from home on the globe to the zoomed-in panel, like an inset on a printed map.
  const wedge = p => { const x = inset.offsetLeft, y = inset.offsetTop, w = inset.offsetWidth; ui.querySelector(".wedge path")?.setAttribute("d", `M${x + 8} ${y}L${p.x} ${p.y}L${x + w - 8} ${y}`); };
  M.overview([0, 1].map(i => ({ at: placeOf(lead(i)), html: node(i), i })), [0, 1, 2, 3, 4].map(i => placeOf(lead(i))), HOME, { top: top - 6, bottom: app.querySelector("#ui").clientHeight - inset.offsetTop + 4 }, wedge);
};

screens.stop = () => {
  const list = storiesAt(state.stop), i = state.stop;
  if (!list.includes(state.pick)) state.pick = list[0];
  show("stop", `
    <section class="globe">
      <div class="top"><div class="head"><button class="round" data-act="home" aria-label="Back to the globe">${BACK}</button><div><h1 class="poster" data-focus tabindex="-1">${i + 1}. ${SHORT[i]}</h1><p>${list.length} stories here. Reading one is enough.</p></div></div></div>
      <div class="foot"><div class="cards" id="cards">${list.map(s => `<article data-card="${s.id}">${meta(s)}<h2>${s.title}</h2>${forYou(s)}<div class="end"><span>${s.place}, ${distText(s).toLowerCase()}</span>${isRead(s) ? '<em>Read</em>' : ""}<button class="blue" data-act="read" data-id="${s.id}">${isRead(s) ? "Open" : "Read"}</button></div></article>`).join("")}</div>${CREDIT}</div>
    </section>`);
  const cards = document.getElementById("cards");
  const draw = () => M.stop(list, state.pick, i, HOME, { top: ui.querySelector(".top").offsetHeight, bottom: ui.querySelector(".foot").offsetHeight }, s => cards.querySelector(`[data-card="${s.id}"]`).scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }));
  cards.children[list.indexOf(state.pick)].scrollIntoView({ inline: "center", block: "nearest" });
  let t;
  cards.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(() => {
    if (!cards.isConnected) return;
    const mid = cards.scrollLeft + cards.clientWidth / 2, off = c => Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
    const k = [...cards.children].reduce((b, c, j, all) => off(c) < off(all[b]) ? j : b, 0);
    if (list[k] !== state.pick) { state.pick = list[k]; M.select(state.pick); }
  }, 90); });
  draw();
};
Object.assign(actions, {
  open(b) { state.stop = +b.dataset.i; state.pick = null; go("stop"); },
  go() { state.stop = nextStop(); state.pick = null; go("stop"); },
  stop() { go("stop"); },
  read(b) { openStory(byId(b.dataset.id), "stop"); },
  onward() { if (state.stop < STOPS.length - 1) { state.stop++; state.pick = null; go("stop"); } else go(pathDone() ? "done" : "home"); }
});
start();
