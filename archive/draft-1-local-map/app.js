const $ = id => document.getElementById(id);
const state = { place: PLACES[0], impact: "all", back: 0, selected: null };
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let map = null, mapReady = false, markers = [];

const icon = key => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${IMPACTS[key].icon}</svg>`;

/* ---------- Distance ---------- */
const pointsOf = s => s.type === "point" ? [s.shape] : s.shape;

function km(a, b) {
  const rad = Math.PI / 180;
  const x = (b[0] - a[0]) * rad * Math.cos((a[1] + b[1]) / 2 * rad);
  return 6371 * Math.hypot(x, (b[1] - a[1]) * rad);
}

function inside(p, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

function distance(s, place) {
  if (s.type === "area" && inside(place.at, s.shape)) return 0;
  return Math.min(...pointsOf(s).map(p => km(p, place.at)));
}

function anchor(s) {
  if (s.pin) return s.pin;
  if (s.type === "point") return s.shape;
  if (s.type === "line") return s.shape[Math.floor(s.shape.length / 2)];
  const n = s.shape.length;
  return [0, 1].map(i => s.shape.reduce((sum, p) => sum + p[i], 0) / n);
}

/* ---------- Time ---------- */
// Everything is read as if the clock stood `state.back` hours ago.
const published = s => s.posted >= state.back;
const age = s => s.posted - state.back;

function status(s) {
  if (s.resolved != null && s.resolved >= state.back) return "resolved";
  if (s.startsIn != null && s.startsIn + state.back > 0) return "upcoming";
  return "active";
}

function strength(s) {
  const st = status(s);
  if (st === "resolved") return 0.35;
  if (st === "upcoming") return 1;
  return Math.max(0.5, 1 - age(s) / 40);
}

const hours = h => h < 1 ? "less than an hour" : `${Math.round(h)} hour${Math.round(h) === 1 ? "" : "s"}`;

function timeText(s) {
  const st = status(s);
  if (st === "resolved") return "Resolved";
  if (st === "upcoming") return `Starts in ${hours(s.startsIn + state.back)}`;
  return age(s) < 1 ? "Just in" : `${hours(age(s))} ago`;
}

function distanceText(s) {
  const d = distance(s, state.place), name = state.place.name.toLowerCase();
  if (d === 0) return `Covers your ${name}`;
  return d < 0.1 ? `Next to your ${name}` : `${d.toFixed(1)} km from ${name}`;
}

/* ---------- Which stories ---------- */
const matches = s => published(s) && (state.impact === "all" || s.impact === state.impact);
const nearby = s => distance(s, state.place) <= NEARBY_KM;
const rank = { active: 0, upcoming: 1, resolved: 2 };

function listed() {
  return STORIES.filter(s => matches(s) && nearby(s))
    .sort((a, b) => rank[status(a)] - rank[status(b)] || distance(a, state.place) - distance(b, state.place));
}

/* ---------- Panel ---------- */
function renderControls() {
  $("places").innerHTML = PLACES.map(p =>
    `<button data-place="${p.id}" aria-pressed="${p === state.place}">${p.name}<small>${p.area}</small></button>`).join("");

  const near = STORIES.filter(s => published(s) && nearby(s));
  const chip = (key, label, svg, count, color) =>
    `<button data-impact="${key}" aria-pressed="${state.impact === key}" style="${color ? `--c:${color}` : ""}">${svg}${label} ${count}</button>`;
  $("impacts").innerHTML = chip("all", "All", "", near.length) + Object.entries(IMPACTS)
    .map(([k, v]) => chip(k, v.label, icon(k), near.filter(s => s.impact === k).length, v.color)).join("");

  $("time-label").textContent = state.back ? `${state.back} h ago` : "Now";
  $("time").setAttribute("aria-valuetext", state.back ? `${hours(state.back)} ago` : "Now");
}

function renderPanel() {
  const stories = listed();
  const active = stories.filter(s => status(s) === "active").length;
  $("heading").textContent = `Around ${state.place.name.toLowerCase()}, ${state.place.area}`;
  $("subheading").textContent = `${active} active now, within ${NEARBY_KM} km`;
  if (state.back) $("subheading").textContent = `${active} active ${hours(state.back)} ago, within ${NEARBY_KM} km`;

  const s = state.selected;
  document.body.classList.toggle("reading", !!s);
  if (s) {
    $("content").innerHTML = `
      <article class="card" style="--c:${IMPACTS[s.impact].color}">
        <button class="back" data-back>← All stories</button>
        <div class="tag">${icon(s.impact)} Affects: ${IMPACTS[s.impact].label.toLowerCase()}</div>
        <h2 tabindex="-1">${s.title}</h2>
        <p class="meta">${timeText(s)} · ${distanceText(s)}</p>
        <p>${s.summary}</p>
        <p class="advice">${status(s) === "resolved" ? "This is resolved. No action needed." : s.advice}</p>
        ${stories.length > 1 ? '<button class="next" data-next>Next story</button>' : ""}
      </article>`;
    if (s.impact === "good") $("content").querySelector(".tag").innerHTML = `${icon("good")} Good to know`;
    return;
  }

  $("content").innerHTML = stories.length
    ? `<ul>${stories.map(s => `
        <li><button class="row ${status(s)}" data-story="${s.id}" style="--c:${IMPACTS[s.impact].color}">
          <span class="badge">${icon(s.impact)}</span>
          <span><strong>${s.title}</strong><span class="meta">${timeText(s)} · ${distanceText(s)}</span></span>
        </button></li>`).join("")}</ul>`
    : `<p class="empty">Nothing here for this filter and time. Try All, or move the time to Now.</p>`;
}

/* ---------- Map ---------- */
function shapesGeoJSON() {
  return {
    type: "FeatureCollection",
    features: STORIES.filter(s => matches(s) && s.type !== "point").map(s => ({
      type: "Feature",
      properties: {
        id: s.id, color: IMPACTS[s.impact].color, status: status(s),
        opacity: s === state.selected ? 1 : strength(s), selected: s === state.selected
      },
      geometry: s.type === "line"
        ? { type: "LineString", coordinates: s.shape }
        : { type: "Polygon", coordinates: [[...s.shape, s.shape[0]]] }
    }))
  };
}

function radiusGeoJSON() {
  const [lng, lat] = state.place.at, ring = [];
  for (let i = 0; i <= 64; i++) {
    const a = i / 64 * 2 * Math.PI, d = NEARBY_KM / 111.2;
    ring.push([lng + d * Math.cos(a) / Math.cos(lat * Math.PI / 180), lat + d * Math.sin(a)]);
  }
  return { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: ring } };
}

function renderMap() {
  if (!mapReady) return;
  map.getSource("shapes").setData(shapesGeoJSON());
  map.getSource("radius").setData(radiusGeoJSON());
  markers.forEach(m => m.remove());
  markers = STORIES.filter(matches).map(s => {
    const el = document.createElement("button");
    el.className = `pin ${status(s)}${s === state.selected ? " selected" : ""}`;
    el.dataset.story = s.id;
    el.style.setProperty("--c", IMPACTS[s.impact].color);
    el.innerHTML = `<span style="opacity:${strength(s)}">${icon(s.impact)}</span>`;
    el.addEventListener("click", e => { e.stopPropagation(); select(s); });
    const marker = new maplibregl.Marker({ element: el }).setLngLat(anchor(s)).addTo(map);
    // Set after creation, because MapLibre writes its own label.
    el.setAttribute("aria-label", `${s.title}. ${timeText(s)}`);
    return marker;
  });
}

function fit(points, maxZoom) {
  if (!map) return;
  const b = new maplibregl.LngLatBounds();
  points.forEach(p => b.extend(p));
  map.fitBounds(b, { padding: { top: 85, bottom: 45, left: 40, right: 40 }, maxZoom, duration: reduceMotion ? 0 : 700 });
}

const showPlace = () => fit(radiusGeoJSON().geometry.coordinates, 14);

function setupMap() {
  try {
    map = new maplibregl.Map({
      container: "map", style: "https://tiles.openfreemap.org/styles/positron",
      center: state.place.at, zoom: 12.5, attributionControl: { compact: true }
    });
  } catch (err) {
    console.error(err);
    $("map-error").hidden = false;
    return;
  }
  map.once("style.load", () => {
    map.addSource("radius", { type: "geojson", data: radiusGeoJSON() });
    map.addSource("shapes", { type: "geojson", data: shapesGeoJSON() });
    const isArea = ["==", ["geometry-type"], "Polygon"], isLine = ["==", ["geometry-type"], "LineString"];
    const width = ["case", ["get", "selected"], 9, 6];
    map.addLayer({ id: "radius", type: "line", source: "radius", paint: { "line-color": "#5b636b", "line-width": 1.5, "line-dasharray": [2, 3] } });
    map.addLayer({ id: "areas", type: "fill", source: "shapes", filter: isArea, paint: { "fill-color": ["get", "color"], "fill-opacity": ["*", 0.25, ["get", "opacity"]] } });
    map.addLayer({ id: "area-edge", type: "line", source: "shapes", filter: isArea, paint: { "line-color": ["get", "color"], "line-width": ["case", ["get", "selected"], 3, 1.5], "line-opacity": ["get", "opacity"] } });
    map.addLayer({ id: "roads", type: "line", source: "shapes", filter: ["all", isLine, ["!=", ["get", "status"], "upcoming"]], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": ["get", "color"], "line-width": width, "line-opacity": ["get", "opacity"] } });
    map.addLayer({ id: "roads-upcoming", type: "line", source: "shapes", filter: ["all", isLine, ["==", ["get", "status"], "upcoming"]], paint: { "line-color": ["get", "color"], "line-width": width, "line-dasharray": [1.5, 1] } });

    ["areas", "roads", "roads-upcoming"].forEach(layer => {
      map.on("click", layer, e => {
        if (e.defaultPrevented) return;
        e.preventDefault();
        select(STORIES.find(s => s.id === e.features[0].properties.id));
      });
      map.on("mouseenter", layer, () => { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", layer, () => { map.getCanvas().style.cursor = ""; });
    });

    PLACES.forEach(p => {
      const el = document.createElement("div");
      el.className = "place-dot";
      el.textContent = p.name;
      new maplibregl.Marker({ element: el }).setLngLat(p.at).addTo(map);
    });
    mapReady = true;
    renderMap();
    state.selected ? fit(pointsOf(state.selected), 14.5) : showPlace();
  });
}

/* ---------- Actions ---------- */
function render() { renderControls(); renderPanel(); renderMap(); }

function select(s) {
  // A story outside the current radius belongs to whichever saved place is closest.
  if (!nearby(s)) state.place = [...PLACES].sort((a, b) => distance(s, a) - distance(s, b))[0];
  state.selected = s;
  render();
  $("content").scrollTop = 0;
  $("content").querySelector("h2").focus({ preventScroll: true });
  fit(pointsOf(s), 14.5);
}

$("places").addEventListener("click", e => {
  const b = e.target.closest("[data-place]");
  if (!b) return;
  state.place = PLACES.find(p => p.id === b.dataset.place);
  state.selected = null;
  render();
  showPlace();
  $("places").querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
});

$("impacts").addEventListener("click", e => {
  const b = e.target.closest("[data-impact]");
  if (!b) return;
  const scroll = $("impacts").scrollLeft;
  state.impact = b.dataset.impact;
  state.selected = null;
  render();
  $("impacts").scrollLeft = scroll;
  $("impacts").querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
});

$("content").addEventListener("click", e => {
  const row = e.target.closest("[data-story]");
  if (row) return select(STORIES.find(s => s.id === row.dataset.story));
  if (e.target.closest("[data-next]")) {
    const all = listed();
    return select(all[(all.indexOf(state.selected) + 1) % all.length]);
  }
  if (e.target.closest("[data-back]")) {
    const id = state.selected.id;
    state.selected = null;
    render();
    showPlace();
    $("content").querySelector(`[data-story="${id}"]`)?.focus();
  }
});

$("time").addEventListener("input", e => {
  state.back = -Number(e.target.value);
  if (state.selected && !published(state.selected)) state.selected = null;
  render();
});

render();
setupMap();
