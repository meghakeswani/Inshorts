/* Direction B: News timeline. Stops are headings, stories are the entries under them. */
screens.home = () => {
  show("home", `
    <section class="timeline">
      <div class="title"><h1 data-focus tabindex="-1">News Path</h1><p>From the world to your door</p><span class="streak">${streak().n}-day streak</span></div>
      <div class="chips" role="group" aria-label="Stops">${SHORT.map((t, i) => `<button data-act="jump" data-i="${i}">${t}</button>`).join("")}</div>
      <div class="banner"><p id="cap"></p></div>
      <div class="entries" id="entries" tabindex="0" aria-label="Today's stories">${STOPS.map((r, i) => `<div class="group" data-g="${i}"><h2 class="${stopDone(i) ? "did" : ""}">${r.name}<small>${stopDone(i) ? "Done" : "Read any one"}</small></h2>${storiesAt(i).map(s => `<div class="entry ${isRead(s) ? "did" : ""}">${row(s, "read")}</div>`).join("")}</div>`).join("")}
        <div class="group last"><h2 class="home">${maki("home")}Home</h2>${pathDone() ? button("done", "Finish today's path") : '<p class="hint">Read one story at each stop to keep your streak.</p>'}${CREDIT}</div></div>
    </section>`);
  const box = document.getElementById("entries"), groups = [...box.querySelectorAll("[data-g]")], chips = [...ui.querySelectorAll(".chips button")];
  let now = -1;
  const sync = () => {
    const y = box.scrollTop + 70; let i = 0;
    groups.forEach((g, k) => { if (g.offsetTop <= y) i = k; });
    if (i === now) return;
    now = i; state.stop = i;
    chips.forEach((c, k) => c.setAttribute("aria-pressed", k === i));
    const c = chips[i]; c.parentElement.scrollTo({ left: c.offsetLeft - 100, behavior: "smooth" });
    const list = storiesAt(i), far = Math.max(...list.map(distance));
    document.getElementById("cap").textContent = i === 4 ? "Around your home" : `${STOPS[i].name}, up to ${num(far)} km from home`;
    M.stop(list, null, i, HOME, { top: 8, bottom: 30 }, s => openStory(s));
  };
  let f; box.addEventListener("scroll", () => { cancelAnimationFrame(f); f = requestAnimationFrame(() => box.isConnected && sync()); });
  box.scrollTop = state.stop ? groups[state.stop].offsetTop : 0;
  sync();
};
actions.jump = b => { const g = ui.querySelector(`[data-g="${b.dataset.i}"]`); document.getElementById("entries").scrollTo({ top: g.offsetTop, behavior: REDUCED ? "auto" : "smooth" }); };
start();
