## Update 3: Features, flow and wireframe

1. **Daily news path:** five stops from far to near, with two or three stories at each. Reading one story completes a stop.
2. **Local news directory:** more stories around home
3. **News travel map:** all the places I have visited through news

**Main flow:** completing one day's path

```mermaid
flowchart LR
    A[5 questions] --> B[Globe] --> C[5 stops, far to near] --> D[Streak kept] --> E[Travel map]
```

**The five stops**

| Stop | Distance from home | Example |
|---|---|---|
| 1. World | 6,000 km or more | San Francisco |
| 2. Nearby countries | 2,500 to 6,000 km | Taipei |
| 3. My country | 400 to 2,500 km | Hyderabad |
| 4. My region | 25 to 400 km | Kolar |
| 5. Near me | Under 25 km | Tumkur Road |

**Distance decides the order of the stops. Impact decides which story comes first at each stop.**

![Wireframe: today's stop, story card and travel map](https://raw.githubusercontent.com/meghakeswani/Inshorts/main/docs/wireframes/wireframe-v1.png)

*Early wireframe. The design has changed since.*

**Feedback wanted:** should the path start far away or close to home?
