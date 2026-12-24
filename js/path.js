/* The start screen, shared by directions A and C.
   One trail holds all five stops and home at the same size. The map above shows the same path at its real scale:
   the whole route on the globe first, then one leg at a time when a stop is tapped. */
let leg = -1;   // -1 shows the whole route

const trail = () => {
  const n = nextStop(), read = n < 0 ? 5 : n, y = i => i % 2 ? 36 : 16, x = i => (i + 0.5) * 100 / 6;
  const bit = i => `M${x(i)} ${y(i)}C${x(i) + 8} ${y(i)} ${x(i + 1) - 8} ${y(i + 1)} ${x(i + 1)} ${y(i + 1)}`;
  return `<div class="trail"><svg viewBox="0 0 100 52" preserveAspectRatio="none" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<path class="${i < read ? "did" : ""}" d="${bit(i)}"/>`).join("")}</svg>
    ${STOPS.map((r, i) => `<button class="${stopDone(i) ? "did" : i === n ? "now" : ""}" data-act="leg" data-i="${i}" aria-pressed="${leg === i}" aria-label="Stop ${i + 1}, ${r.name}, ${lead(i).place}${stopDone(i) ? ", done" : ""}"><b>${stopDone(i) ? CHECK : i + 1}</b><strong>${SHORT[i]}</strong><small>${lead(i).place}</small></button>`).join("")}
    <button data-act="leg" data-i="-1" aria-pressed="${leg < 0}" aria-label="Home, show the whole path"><b>${maki("home")}</b><strong>Home</strong><small>Whole path</small></button></div>`;
};
// Words above the trail that say what the map is showing.
const legText = () => {
  if (leg < 0) return "The whole path. Tap a stop to zoom in.";
  const to = leg < 4 ? lead(leg + 1).place : "home", d = km(placeOf(lead(leg)), leg < 4 ? placeOf(lead(leg + 1)) : HOME);
  return `${lead(leg).place} to ${to}, ${d < 10 ? d.toFixed(1) : num(d)} km`;
};
const drawPath = () => {
  const box = ui.querySelector(".start"), top = box.querySelector(".top").offsetHeight;
  M.path(STOPS.map((_, i) => ({ at: placeOf(lead(i)), did: stopDone(i), now: i === nextStop() })), HOME, leg, { top: top + 4, bottom: box.offsetHeight - box.querySelector(".legname").offsetTop + 6 });
};
// Redraw only what changes, so the map keeps its place while it travels.
const showLeg = i => {
  leg = i;
  ui.querySelector(".legname").textContent = legText();
  ui.querySelectorAll(".trail button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.i === i));
  drawPath();
};
actions.leg = b => showLeg(+b.dataset.i);
