// Every story here is made up for this concept. Places are real, events are not.
// posted / resolved: hours ago. startsIn: hours from now. Coordinates: [lng, lat].
// pin (optional): where the marker sits, if the middle of the shape is too crowded.

const PLACES = [
  { id: "home", name: "Home", area: "Indiranagar", at: [77.6408, 12.9784] },
  { id: "work", name: "Work", area: "Koramangala", at: [77.6245, 12.9352] },
  { id: "hometown", name: "Hometown", area: "Mysuru", at: [76.6480, 12.3052] }
];

const NEARBY_KM = 3;

const IMPACTS = {
  travel: { label: "My travel", color: "#1a5fc4", icon: '<path d="M5 16V9l2-4h10l2 4v7M5 11h14M7 16v2M17 16v2M5 16h14"/>' },
  home:   { label: "My home", color: "#a34d00", icon: '<path d="M4 11l8-7 8 7M6 10v9h12v-9M10 19v-5h4v5"/>' },
  safety: { label: "My safety", color: "#c0262d", icon: '<path d="M12 4l9 16H3zM12 10v4M12 17v.5"/>' },
  good:   { label: "Good to know", color: "#1f7352", icon: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8v.5"/>' }
};

const STORIES = [
  {
    id: "road-100ft", impact: "travel", posted: 2, type: "line", shape: ROADS.hundredFeetRoad, pin: [77.6410, 12.9690],
    title: "Part of 100 Feet Road closed for drain repairs",
    summary: "A stretch of 100 Feet Road in Indiranagar is closed while crews repair a storm drain. Traffic is being sent through the inner roads, which are moving slowly. The work is expected to finish by tonight, and footpaths remain open.",
    advice: "Allow extra time if you drive through Indiranagar."
  },
  {
    id: "power-hal", impact: "home", posted: 5, startsIn: 3, type: "area", pin: [77.6468, 12.9765],
    shape: [[77.6370, 12.9800], [77.6462, 12.9806], [77.6470, 12.9722], [77.6420, 12.9700], [77.6366, 12.9716]],
    title: "Three-hour power cut planned in Indiranagar",
    summary: "Homes in parts of Indiranagar will lose power for about three hours while a transformer is replaced. Supply will return in stages, one street at a time. Lifts and water pumps without backup may stop working.",
    advice: "Charge your devices and fill water before it starts."
  },
  {
    id: "fire-cmh", impact: "safety", posted: 9, resolved: 6, type: "point", shape: [77.6328, 12.9786],
    title: "Kitchen fire closes lane near CMH Road",
    summary: "A small fire broke out in a restaurant kitchen near CMH Road, and the lane was closed for fire engines. Nobody was hurt. Neighbouring shops were asked to close while crews checked the building.",
    advice: "Stay clear of the lane until crews have finished."
  },
  {
    id: "market", impact: "good", posted: 20, startsIn: 26, type: "point", shape: [77.6480, 12.9860],
    title: "Plant market comes to Indiranagar",
    summary: "Around forty local growers will sell plants, seeds and compost at a two-day neighbourhood market. Entry is free, and there will be a short workshop on balcony gardening each morning. Parking is limited, so visitors are asked to walk or use the metro.",
    advice: "Mornings are likely to be quieter."
  },
  {
    id: "airport-road", impact: "travel", posted: 14, type: "line", shape: ROADS.oldAirportRoad,
    title: "Signal upgrade slows Old Airport Road",
    summary: "Traffic signals along part of Old Airport Road are being replaced over two days. Traffic police are directing vehicles by hand at the affected junctions. Queues are longest during the morning and evening peaks.",
    advice: "Avoid the peak hours if you can."
  },
  {
    id: "water-domlur", impact: "home", posted: 16, resolved: 3, type: "area", pin: [77.6348, 12.9615],
    shape: [[77.6340, 12.9655], [77.6432, 12.9660], [77.6440, 12.9580], [77.6352, 12.9572]],
    title: "Domlur water supply hit by damaged pipe",
    summary: "A damaged pipe cut the water supply to homes in Domlur, and repair crews were sent to the site. Pressure may stay low on upper floors for a few hours after supply returns. Residents may see slightly cloudy water at first.",
    advice: "When supply returns, run the tap for a few minutes first."
  },
  {
    id: "hosur-road", impact: "travel", posted: 1, type: "line", shape: ROADS.hosurRoad,
    title: "Waterlogging slows Hosur Road",
    summary: "Heavy rain has left water on one side of Hosur Road, and vehicles are moving in a single lane. Pumps are at work. Buses are running but are late, and two-wheeler riders are being asked to take another route.",
    advice: "Consider the metro or a later start."
  },
  {
    id: "flood-ejipura", impact: "safety", posted: 1.5, type: "area",
    shape: [[77.6262, 12.9440], [77.6345, 12.9446], [77.6352, 12.9372], [77.6290, 12.9355], [77.6258, 12.9385]],
    title: "Knee-deep water on low-lying Ejipura streets",
    summary: "Several low-lying streets in Ejipura are under knee-deep water after an hour of heavy rain. Residents have been asked to stay away from open drains and electric poles. More rain is possible later today.",
    advice: "Avoid walking through standing water."
  },
  {
    id: "tree", impact: "safety", posted: 11, resolved: 8, type: "point", shape: [77.6150, 12.9390],
    title: "Large tree falls on Koramangala street",
    summary: "A large tree fell across a residential street in Koramangala, and crews were called to clear it. Two parked cars were damaged, but nobody was hurt. Other old trees on the street will be checked later this week.",
    advice: "Take a parallel street until it is cleared."
  },
  {
    id: "library", impact: "good", posted: 21, type: "point", shape: [77.6312, 12.9298],
    title: "Neighbourhood library opens in Koramangala",
    summary: "A volunteer-run library with about three thousand books has opened in Koramangala. Membership is free for residents, and there is a children's reading hour every evening. The team is accepting donated books in good condition.",
    advice: "Open every day until 8 pm."
  },
  {
    id: "procession", impact: "travel", posted: 3, startsIn: 5, type: "line", shape: ROADS.sayyajiRaoRoad,
    title: "Procession to close part of Sayyaji Rao Road",
    summary: "Part of Sayyaji Rao Road in Mysuru will close to vehicles for a procession. Buses will use other routes, and temporary parking will be available nearby. The road should reopen about four hours later.",
    advice: "Plan another route while the road is closed."
  },
  {
    id: "water-mysuru", impact: "home", posted: 12, type: "area",
    shape: [[76.6330, 12.3010], [76.6425, 12.3018], [76.6432, 12.2938], [76.6340, 12.2925]],
    title: "Low water pressure in parts of Mysuru",
    summary: "Some Mysuru neighbourhoods have low water pressure while a pumping station is serviced. Supply is available in the early morning and late evening. Tankers are on standby for hospitals and schools.",
    advice: "Let family know to store water in the morning."
  },
  {
    id: "craft-fair", impact: "good", posted: 18, type: "point", shape: [76.6610, 12.3010],
    title: "Craft fair brings weavers to Mysuru",
    summary: "Weavers and woodworkers from across Karnataka are showing their work at a week-long craft fair in Mysuru. Visitors can try simple weaving and inlay techniques. Entry is free for students.",
    advice: "Runs all week."
  }
];
