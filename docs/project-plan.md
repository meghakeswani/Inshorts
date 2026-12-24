# Project summary: News path for Inshorts

Last updated: 24 December 2026

*To continue in another chat, paste this whole file and add: "This is my project so far. Help me with..."*

## The project
- **Course:** Map in App, a cartography assignment at NID Bengaluru
- **Issue:** https://github.com/mapschool/course/issues/116
- **Code:** https://github.com/meghakeswani/Inshorts
- **Live prototype:** https://meghakeswani.github.io/Inshorts/
- **Idea in one line:** turn the Inshorts streak into a daily news path that travels from across the world to your door, and says in one line how each story affects you.

## Problem
Inshorts has a streak feature called Daily Ritual. It rewards opening the app, but doesn't show why the stories matter to the reader, so the streak can feel forced.

**How might we** make a news streak worth completing, by showing how each story reaches the reader's own life?

## Target audience
- **Primary:** people aged 18 to 30 who study or work in a city away from their hometown. They read news in short bursts, care about two places, and often can't see what a distant story has to do with them.
- **Secondary:** Inshorts readers who already keep a streak but find it meaningless.
- *This is an assumption. It still needs to be checked with 3 to 5 real people.*

**Prototype user:** Ananya (made up), a design student at NID Bengaluru. Lives and studies in Yeshwantpur, takes the metro or bus, hometown is Delhi.

## Features
1. **Daily news path:** five stops, two or three stories at each. Reading one completes the stop.
2. **Local news directory:** stories around home, filtered by area of life.
3. **News travel map:** countries and places visited through stories. Bigger dots mean more stories read.

**Main flow:** questions → globe → five stops → path complete → travel map

## Rules
- **Stops, far to near:** the world (6,000 km or more), nearby countries (2,500 km), my country (400 km), my region (25 km), near me.
- **Impact orders the stories. Distance orders the stops.**
- **Impact score out of 100:** story strength 50%, area of life 35%, interest match 15%. Stories within 5 km of home get 20 extra points.
- **Labels:** high (75 or more), medium (55 to 74), low (below 55), plus an interest category.
- **Story card:** summary of 60 words or fewer, the Inshorts limit, with one short **For you** line under the headline. Low-impact stories don't get the line.
- **Streak:** weekdays only. A missed day never erases the travel map.

## Onboarding questions
1. **Which places matter to you?** Home / work or study / hometown
2. **What fills most of your day?** Studying / A job / Running a business / Home and family
3. **How do you usually get around?** Metro or bus / My own vehicle / Cab or auto / Mostly on foot
4. **If these changed tomorrow, which would you feel first?** Travel time and fares / Prices and monthly bills / Studies, jobs and skills / Water, power and supplies at home / Health / Safety / Events and free time (rank three)
5. **What do you enjoy reading about?** Business / Technology / Science / Environment / Politics / Sports / Culture / City (up to three)

## Visual style
- **Match the Inshorts app:** black tab bar with a blue active tab, white story card with small "inshorts" and save tabs, grey strip at the bottom, thin 1px lines
- **Raised red button** only to start and finish, as in Daily Ritual. Blue buttons everywhere else
- **Insights look** (navy, cyan capitals) on the globe screens. **Timelines look** (dashed line, red dots, bordered cards) in direction B
- **Map in place of the photo** on every story card
- **Icons:** Maki
- **Mood board:** https://pin.it/351bUODtB

## Map rules
- **Numbers mean stops.** Only the five-stop path has a line.
- **Icons mean stories.** Stories at one stop have no numbers and no line, because they are choices and not steps.
- The globe names only the countries facing you. Closer in, cities and areas appear.
- Red shows the real size of the affected area, or the affected road.

## Decisions so far
| Decision | Reason |
|---|---|
| "How it reaches you" became one line under the headline | Three steps felt forced, and one line is quicker to judge |
| Moved from a local news map to a news path | The first draft showed where news happens, not how it affects me |
| Built on Daily Ritual | The streak already exists there |
| One user for now | Keeps the prototype focused |
| Mobile web app | Easy to host on GitHub Pages |
| Made-up stories in real places | Safe to edit and share |
| India's borders shown as in official Indian maps | The audience is in India |

## Versions
**Version 3 (current): three directions, one still to be chosen**

| Direction | How it works | Strength | Risk |
|---|---|---|---|
| **A. Globe trail** | The whole route is on a globe, with one trail of five equal stops below. Tap a stop to zoom the map to that part of the route, then open it | The journey is clearest, and it does the most with the map | Most taps |
| **B. News timeline** | Stops are headings and stories are entries, as in Inshorts Timelines. The map follows as you scroll | Easiest to scan, closest to Inshorts | The map is small |
| **C. Swipe home** | One full story card per stop. Each swipe brings the map closer to home | Fastest, feels like the Inshorts feed | Other stories at a stop are easy to miss |

**Start screen reworked (A and C).** Stops 3 to 5 used to sit in a "Zoomed in: India" box. It split the path in two and gave those stops more weight than 1 and 2. Now one trail holds all five stops and home at the same size, and the map moves to the part you tap. On the full globe, stops too close to separate share one pin, such as "3–5". A stretched, fish-eye globe was also tried and dropped, because India was hard to recognise. The earlier screens are in `archive/draft-4-three-directions`.

**Version 2** (`archive/draft-3-news-path-v2`). Problems: only two stops showed on the globe, no country names, a line that looked the same for stops and stories, thick strokes unlike Inshorts, and "How it reaches you" as a separate three-step screen that felt forced.

**Version 1** (`archive/draft-2-news-path-v1`). Problems: distant stories showed only a globe, and the affected area was unexplained.

**Still weak:** places can't be changed, impact scores are assumptions, and no real users have tried it.

## Status
- [x] References, features, flow, dataset, wireframe, prototype versions 1 and 2, three directions for version 3
- [ ] Choose one direction
- [ ] Confirm in the app that Daily Ritual is the streak to redesign
- [ ] Test with 3 to 5 people
- [ ] Refine the design from feedback
- [x] Published on GitHub Pages
- [ ] Final interactions and animation

## Open questions
- Is far to near the right order, or should the path start close to home?
- Do people believe the impact label, and do they want to know how it was decided?
- Who writes the "For you" line in a real app: editors or AI?
- Can the map inform people without causing alarm?

## Files
| What | Where |
|---|---|
| Prototype | `index.html` lists the directions: `a.html`, `b.html`, `c.html`. Shared code in `js/` and `style.css` |
| Dataset to edit | `data/news-path-dataset.xlsx` |
| Dataset the app reads | `data/data.js` (must be updated after Excel edits) |
| Wireframe | `docs/wireframes` |
| Screenshots | `docs/screens/v2`, `docs/screens/v3`, `docs/screens/v4` (newest) |
| Reference images | `docs/references` |
| Issue comments | `docs/comments` |
| Version 1 | `archive/draft-2-news-path-v1` |
| Version 2 | `archive/draft-3-news-path-v2` |
| First three directions | `archive/draft-4-three-directions` |
| First draft (old idea) | `archive/draft-1-local-map` |

## Issue comments
Images load from the repo's main branch, so don't move or rename `docs/references`, `docs/screens` or `docs/wireframes` after posting.

| # | Comment | Add by hand |
|---|---|---|
| 1 | Change of direction | Notebook pages 2 and 3 |
| 2 | References | Nothing |
| 3 | Features, flow and wireframe | Nothing |
| 4 | Dataset | Nothing |
| 5 | Prototype, versions 1 and 2 | Nothing |
| 6 | Three directions | Nothing |
| 7, 8 | Feedback, final version | Templates to fill in later |
