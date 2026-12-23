// Made from news-path-dataset.xlsx. All stories are made up. Road shape: OpenStreetMap contributors (ODbL).
const DATA = {
 "note": "All stories and the user are made up. Places are real.",
 "today": "2027-01-08",
 "settings": {
  "weights": {
   "strength": 0.5,
   "life": 0.35,
   "interest": 0.15
  },
  "levels": {
   "High": 75,
   "Medium": 55
  },
  "home_bonus": 20,
  "home_bonus_km": 5,
  "base": 1,
  "rank": [
   4,
   3,
   2
  ],
  "rings": [
   {
    "name": "Near me",
    "from_km": 0,
    "label": "Yeshwantpur and Bengaluru"
   },
   {
    "name": "My region",
    "from_km": 25,
    "label": "Karnataka and nearby cities"
   },
   {
    "name": "My country",
    "from_km": 400,
    "label": "The rest of India, including my hometown"
   },
   {
    "name": "Nearby countries",
    "from_km": 2500,
    "label": "Around Asia"
   },
   {
    "name": "The world",
    "from_km": 6000,
    "label": "Everywhere further away"
   }
  ],
  "life_areas": [
   "Commute",
   "Money",
   "Safety",
   "Health",
   "Work",
   "Home",
   "Leisure"
  ],
  "interests": [
   "Business",
   "Technology",
   "Science",
   "Environment",
   "Politics",
   "Sports",
   "Culture",
   "City"
  ]
 },
 "questions": [
  {
   "id": "Q1",
   "type": "places",
   "q": "Which places matter to you?",
   "help": "Your path ends at home. News from your hometown gets a tag.",
   "options": []
  },
  {
   "id": "Q2",
   "type": "one",
   "q": "What fills most of your day?",
   "help": "Pick one.",
   "options": [
    {
     "label": "Studying",
     "adds": {
      "Work": 1
     }
    },
    {
     "label": "A job",
     "adds": {
      "Work": 1
     }
    },
    {
     "label": "Running a business",
     "adds": {
      "Money": 1
     }
    },
    {
     "label": "Home and family",
     "adds": {
      "Home": 1
     }
    }
   ]
  },
  {
   "id": "Q3",
   "type": "one",
   "q": "How do you usually get around?",
   "help": "Pick the one you use most.",
   "options": [
    {
     "label": "Metro or bus",
     "adds": {
      "Commute": 1
     }
    },
    {
     "label": "My own vehicle",
     "adds": {
      "Commute": 1
     }
    },
    {
     "label": "Cab or auto",
     "adds": {
      "Commute": 1
     }
    },
    {
     "label": "Mostly on foot",
     "adds": {}
    }
   ]
  },
  {
   "id": "Q4",
   "type": "rank",
   "q": "If these changed tomorrow, which would you feel first?",
   "help": "Pick three, starting with the strongest.",
   "options": [
    {
     "label": "Travel time and fares",
     "adds": {
      "Commute": 0
     }
    },
    {
     "label": "Prices and monthly bills",
     "adds": {
      "Money": 0
     }
    },
    {
     "label": "Studies, jobs and skills",
     "adds": {
      "Work": 0
     }
    },
    {
     "label": "Water, power and supplies at home",
     "adds": {
      "Home": 0
     }
    },
    {
     "label": "Health",
     "adds": {
      "Health": 0
     }
    },
    {
     "label": "Safety",
     "adds": {
      "Safety": 0
     }
    },
    {
     "label": "Events and free time",
     "adds": {
      "Leisure": 0
     }
    }
   ]
  },
  {
   "id": "Q5",
   "type": "topics",
   "q": "What do you enjoy reading about?",
   "help": "Pick up to three topics.",
   "options": [
    {
     "label": "Business",
     "adds": {}
    },
    {
     "label": "Technology",
     "adds": {}
    },
    {
     "label": "Science",
     "adds": {}
    },
    {
     "label": "Environment",
     "adds": {}
    },
    {
     "label": "Politics",
     "adds": {}
    },
    {
     "label": "Sports",
     "adds": {}
    },
    {
     "label": "Culture",
     "adds": {}
    },
    {
     "label": "City",
     "adds": {}
    }
   ]
  }
 ],
 "user": {
  "name": "Ananya",
  "about": "Design student at NID Bengaluru, away from her hometown",
  "home": {
   "name": "Yeshwantpur, Bengaluru",
   "at": [
    77.54,
    13.028
   ]
  },
  "study": "Yeshwantpur, Bengaluru",
  "hometown": {
   "name": "New Delhi",
   "at": [
    77.209,
    28.6139
   ]
  },
  "sample_answers": {
   "Q2": "Studying",
   "Q3": "Metro or bus",
   "Q4": [
    "Studies, jobs and skills",
    "Travel time and fares",
    "Prices and monthly bills"
   ],
   "Q5": [
    "Culture",
    "Technology",
    "Environment"
   ]
  }
 },
 "places": {
  "London": {
   "country": "United Kingdom",
   "at": [
    -0.1278,
    51.5074
   ]
  },
  "Washington DC": {
   "country": "United States",
   "at": [
    -77.0369,
    38.9072
   ]
  },
  "New York": {
   "country": "United States",
   "at": [
    -74.006,
    40.7128
   ]
  },
  "San Francisco": {
   "country": "United States",
   "at": [
    -122.4194,
    37.7749
   ]
  },
  "Geneva": {
   "country": "Switzerland",
   "at": [
    6.1432,
    46.2044
   ]
  },
  "Paris": {
   "country": "France",
   "at": [
    2.3522,
    48.8566
   ]
  },
  "Sao Paulo": {
   "country": "Brazil",
   "at": [
    -46.6333,
    -23.5505
   ]
  },
  "Dubai": {
   "country": "United Arab Emirates",
   "at": [
    55.2708,
    25.2048
   ]
  },
  "Riyadh": {
   "country": "Saudi Arabia",
   "at": [
    46.6753,
    24.7136
   ]
  },
  "Singapore": {
   "country": "Singapore",
   "at": [
    103.8198,
    1.3521
   ]
  },
  "Seoul": {
   "country": "South Korea",
   "at": [
    126.978,
    37.5665
   ]
  },
  "Taipei": {
   "country": "Taiwan",
   "at": [
    121.5654,
    25.033
   ]
  },
  "Jakarta": {
   "country": "Indonesia",
   "at": [
    106.8456,
    -6.2088
   ]
  },
  "New Delhi": {
   "country": "India",
   "at": [
    77.209,
    28.6139
   ]
  },
  "Mumbai": {
   "country": "India",
   "at": [
    72.8777,
    19.076
   ]
  },
  "Kolkata": {
   "country": "India",
   "at": [
    88.3639,
    22.5726
   ]
  },
  "Hyderabad": {
   "country": "India",
   "at": [
    78.4867,
    17.385
   ]
  },
  "Nashik": {
   "country": "India",
   "at": [
    73.7898,
    19.9975
   ]
  },
  "Mysuru": {
   "country": "India",
   "at": [
    76.6394,
    12.2958
   ]
  },
  "Kolar": {
   "country": "India",
   "at": [
    78.1292,
    13.1367
   ]
  },
  "Chennai": {
   "country": "India",
   "at": [
    80.2707,
    13.0827
   ]
  },
  "Mangaluru": {
   "country": "India",
   "at": [
    74.856,
    12.9141
   ]
  },
  "Hampi": {
   "country": "India",
   "at": [
    76.46,
    15.335
   ]
  },
  "Hassan": {
   "country": "India",
   "at": [
    76.1004,
    13.0068
   ]
  },
  "Indiranagar": {
   "country": "India",
   "at": [
    77.6408,
    12.9784
   ]
  },
  "Koramangala": {
   "country": "India",
   "at": [
    77.6245,
    12.9352
   ]
  },
  "Whitefield": {
   "country": "India",
   "at": [
    77.75,
    12.9698
   ]
  },
  "Jayanagar": {
   "country": "India",
   "at": [
    77.5938,
    12.925
   ]
  },
  "MG Road": {
   "country": "India",
   "at": [
    77.606,
    12.9757
   ]
  },
  "Silk Board": {
   "country": "India",
   "at": [
    77.6238,
    12.9177
   ]
  },
  "Hebbal": {
   "country": "India",
   "at": [
    77.597,
    13.0358
   ]
  },
  "Yeshwantpur": {
   "country": "India",
   "at": [
    77.54,
    13.028
   ]
  },
  "Malleshwaram": {
   "country": "India",
   "at": [
    77.57,
    13.0031
   ]
  },
  "Tumkur Road": {
   "country": "India",
   "at": [
    77.5335,
    13.031
   ]
  }
 },
 "stories": [
  {
   "id": "N01",
   "date": "2027-01-04",
   "place": "London",
   "interest": "Business",
   "life": "Money",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Oil price jumps after supply cuts",
   "summary": "Crude oil rose sharply after several producers agreed to pump less. Traders expect higher prices for at least two months.",
   "reach": [
    "Oil costs more",
    "fuel and delivery cost more",
    "your groceries and cab fares may rise"
   ]
  },
  {
   "id": "N02",
   "date": "2027-01-04",
   "place": "San Francisco",
   "interest": "Technology",
   "life": "Work",
   "strength": 3,
   "shape": "Point",
   "radius_km": 0,
   "title": "AI tool that drafts app screens opens to everyone",
   "summary": "A tool that turns sketches into working screens is now free for small teams. Designers are debating how it changes junior roles.",
   "reach": [
    "New tool spreads",
    "teams change how they hire",
    "the skills you need may shift"
   ]
  },
  {
   "id": "N03",
   "date": "2027-01-04",
   "place": "Singapore",
   "interest": "Business",
   "life": "Money",
   "strength": 3,
   "shape": "Point",
   "radius_km": 0,
   "title": "Shipping delays build up at Singapore port",
   "summary": "A backlog has added about a week to cargo leaving Singapore. Electronics and cooking oil are among the goods affected.",
   "reach": [
    "Ships wait",
    "imports arrive late",
    "some items get costlier or run short"
   ]
  },
  {
   "id": "N04",
   "date": "2027-01-04",
   "place": "Seoul",
   "interest": "Culture",
   "life": "Leisure",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Korean film festival streams free worldwide",
   "summary": "A Seoul festival is streaming forty short films free for one week, with subtitles in six languages including Hindi.",
   "reach": [
    "Festival goes online",
    "you can watch from home this week"
   ]
  },
  {
   "id": "N05",
   "date": "2027-01-04",
   "place": "New Delhi",
   "interest": "Politics",
   "life": "Commute",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "New rule caps surge pricing on cab apps",
   "summary": "Cab apps may charge no more than one and a half times the base fare at peak hours under a new national guideline.",
   "reach": [
    "Rule changes",
    "apps update fares",
    "your peak-hour rides may cost less"
   ]
  },
  {
   "id": "N06",
   "date": "2027-01-04",
   "place": "Mumbai",
   "interest": "Business",
   "life": "Money",
   "strength": 5,
   "shape": "Point",
   "radius_km": 0,
   "title": "Home loan rates to rise after central bank move",
   "summary": "The central bank raised its main lending rate by a quarter point. Banks usually pass on such changes within weeks.",
   "reach": [
    "Bank rate rises",
    "lenders follow",
    "monthly loan payments go up"
   ]
  },
  {
   "id": "N07",
   "date": "2027-01-04",
   "place": "Mysuru",
   "interest": "City",
   "life": "Commute",
   "strength": 3,
   "shape": "Route",
   "radius_km": 0,
   "title": "Bengaluru to Mysuru highway lane closed for repairs",
   "summary": "One lane near Mysuru is closed for ten days of resurfacing. Weekend traffic is expected to be the slowest.",
   "reach": [
    "Lane closes",
    "traffic slows",
    "allow extra time for a weekend trip"
   ]
  },
  {
   "id": "N08",
   "date": "2027-01-04",
   "place": "Kolar",
   "interest": "Environment",
   "life": "Home",
   "strength": 4,
   "shape": "Area",
   "radius_km": 18,
   "title": "Tomato crop in Kolar damaged by unseasonal rain",
   "summary": "Growers around Kolar lost part of their crop after three days of heavy rain. Market arrivals have already fallen.",
   "reach": [
    "Fewer tomatoes reach markets",
    "city prices rise",
    "your kitchen budget feels it"
   ]
  },
  {
   "id": "N09",
   "date": "2027-01-04",
   "place": "Indiranagar",
   "interest": "City",
   "life": "Commute",
   "strength": 4,
   "shape": "Route",
   "radius_km": 0,
   "title": "Metro runs every ten minutes this week",
   "summary": "Trains through Indiranagar are less frequent while signals are upgraded. Normal service returns on Saturday.",
   "reach": [
    "Fewer trains",
    "fuller platforms",
    "leave ten minutes early"
   ]
  },
  {
   "id": "N10",
   "date": "2027-01-04",
   "place": "Jayanagar",
   "interest": "City",
   "life": "Home",
   "strength": 4,
   "shape": "Area",
   "radius_km": 2,
   "title": "Water supply cut for a day in south Bengaluru",
   "summary": "Pipeline work will stop water supply in Jayanagar and nearby areas from Tuesday morning until night.",
   "reach": [
    "Pipeline work",
    "taps run dry for a day",
    "store water tonight"
   ]
  },
  {
   "id": "N11",
   "date": "2027-01-05",
   "place": "Geneva",
   "interest": "Science",
   "life": "Health",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "New flu strain spreads faster than expected",
   "summary": "Health officials advise older people and carers to check their vaccines after a new flu strain spread in several countries.",
   "reach": [
    "Strain spreads through travel",
    "cases may reach Indian cities",
    "check vaccines at home"
   ]
  },
  {
   "id": "N12",
   "date": "2027-01-05",
   "place": "New York",
   "interest": "Business",
   "life": "Work",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Global tech firms slow hiring for the quarter",
   "summary": "Several large technology firms said they will hire fewer people until spring. Overseas teams are included.",
   "reach": [
    "Head offices slow hiring",
    "Bengaluru teams follow",
    "fewer openings and transfers"
   ]
  },
  {
   "id": "N13",
   "date": "2027-01-05",
   "place": "Dubai",
   "interest": "Business",
   "life": "Money",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Cooking oil shipments rerouted through Dubai",
   "summary": "Exporters are using longer routes, which adds cost to edible oil bound for South Asia.",
   "reach": [
    "Longer route",
    "costlier imports",
    "cooking oil prices may rise"
   ]
  },
  {
   "id": "N14",
   "date": "2027-01-05",
   "place": "Taipei",
   "interest": "Technology",
   "life": "Work",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Chip shortage pushes back new laptops",
   "summary": "A factory shutdown will delay some laptops and phones by up to two months, suppliers say.",
   "reach": [
    "Fewer chips",
    "late laptops",
    "plan device purchases early"
   ]
  },
  {
   "id": "N15",
   "date": "2027-01-05",
   "place": "New Delhi",
   "interest": "Politics",
   "life": "Health",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "More medicines added to price control list",
   "summary": "Forty commonly used medicines, including some for blood pressure, will have a maximum price from next month.",
   "reach": [
    "Price cap begins",
    "pharmacies update prices",
    "regular medicines may cost less"
   ]
  },
  {
   "id": "N16",
   "date": "2027-01-05",
   "place": "Hyderabad",
   "interest": "Technology",
   "life": "Leisure",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Open design week begins in Hyderabad",
   "summary": "Studios across the city are opening their doors, and talks will be streamed free for students.",
   "reach": [
    "Event goes online",
    "join the talks from anywhere"
   ]
  },
  {
   "id": "N17",
   "date": "2027-01-05",
   "place": "Chennai",
   "interest": "Business",
   "life": "Work",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Electronics park near Chennai to add 8,000 jobs",
   "summary": "A new park will start hiring engineers, planners and support staff in March.",
   "reach": [
    "New park opens",
    "firms hire across the south",
    "more roles within a train ride"
   ]
  },
  {
   "id": "N18",
   "date": "2027-01-05",
   "place": "Hassan",
   "interest": "Environment",
   "life": "Safety",
   "strength": 3,
   "shape": "Area",
   "radius_km": 15,
   "title": "Fog warning on roads around Hassan",
   "summary": "Thick morning fog is expected on hill roads for three days. Drivers are asked to avoid travelling before eight.",
   "reach": [
    "Fog cuts visibility",
    "hill roads become risky",
    "travel after 8 am"
   ]
  },
  {
   "id": "N19",
   "date": "2027-01-05",
   "place": "Silk Board",
   "interest": "City",
   "life": "Commute",
   "strength": 5,
   "shape": "Route",
   "radius_km": 0,
   "title": "Flyover ramp at Silk Board shut for four nights",
   "summary": "One ramp will close from 10 pm to 6 am for repairs. Early buses will use the service road.",
   "reach": [
    "Ramp closes",
    "service road fills up",
    "late and early trips take longer"
   ]
  },
  {
   "id": "N20",
   "date": "2027-01-05",
   "place": "Whitefield",
   "interest": "City",
   "life": "Home",
   "strength": 4,
   "shape": "Area",
   "radius_km": 3,
   "title": "Planned power cut across Whitefield on Wednesday",
   "summary": "Supply will stop between 10 am and 2 pm while a substation is upgraded.",
   "reach": [
    "Substation work",
    "four hours without power",
    "charge devices before 10 am"
   ]
  },
  {
   "id": "N21",
   "date": "2027-01-06",
   "place": "Washington DC",
   "interest": "Politics",
   "life": "Work",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Skilled work visa rules to change in April",
   "summary": "Applicants will be ranked by salary and experience under new rules. Student visas are not affected.",
   "reach": [
    "Rules change",
    "companies plan fewer transfers",
    "overseas projects may move here"
   ]
  },
  {
   "id": "N22",
   "date": "2027-01-06",
   "place": "Paris",
   "interest": "Culture",
   "life": "Leisure",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Paris museum puts its map archive online",
   "summary": "More than twenty thousand historical maps can now be downloaded free, including early maps of South India.",
   "reach": [
    "Archive opens",
    "free material for your projects"
   ]
  },
  {
   "id": "N23",
   "date": "2027-01-06",
   "place": "Riyadh",
   "interest": "Business",
   "life": "Money",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Gold price touches a six-month high",
   "summary": "Investors moved to gold as oil prices stayed high. Jewellers expect fewer sales this season.",
   "reach": [
    "Gold gets costlier",
    "savings gain value, but wedding shopping costs more"
   ]
  },
  {
   "id": "N24",
   "date": "2027-01-06",
   "place": "Jakarta",
   "interest": "Environment",
   "life": "Health",
   "strength": 3,
   "shape": "Area",
   "radius_km": 60,
   "title": "Palm oil growers switch crops after dry season",
   "summary": "Lower output is expected from Indonesia, and food makers are testing other oils.",
   "reach": [
    "Less palm oil",
    "recipes and prices change",
    "check labels on packed food"
   ]
  },
  {
   "id": "N25",
   "date": "2027-01-06",
   "place": "Kolkata",
   "interest": "Sports",
   "life": "Leisure",
   "strength": 3,
   "shape": "Point",
   "radius_km": 0,
   "title": "Tickets open for national badminton finals",
   "summary": "The finals begin next month, and matches will also be shown free online.",
   "reach": [
    "Tickets open",
    "plan a trip or watch from home"
   ]
  },
  {
   "id": "N26",
   "date": "2027-01-06",
   "place": "Nashik",
   "interest": "Environment",
   "life": "Money",
   "strength": 5,
   "shape": "Area",
   "radius_km": 25,
   "title": "Onion prices double at Nashik market",
   "summary": "Stored onions spoiled in damp weather, and wholesale prices doubled in a week.",
   "reach": [
    "Less supply at the main market",
    "city shops raise prices",
    "food businesses pay more"
   ]
  },
  {
   "id": "N27",
   "date": "2027-01-06",
   "place": "Mangaluru",
   "interest": "Environment",
   "life": "Safety",
   "strength": 4,
   "shape": "Area",
   "radius_km": 12,
   "title": "Strong waves expected along the Mangaluru coast",
   "summary": "Swimmers and small boats are asked to stay out of the water for two days.",
   "reach": [
    "High waves",
    "beaches close",
    "change any coastal plans"
   ]
  },
  {
   "id": "N28",
   "date": "2027-01-06",
   "place": "Kolar",
   "interest": "Business",
   "life": "Home",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Milk cooperative near Kolar raises prices",
   "summary": "The price of a litre goes up by two rupees from Friday as cattle feed costs rise.",
   "reach": [
    "Feed costs more",
    "milk costs more",
    "your weekly bill rises"
   ]
  },
  {
   "id": "N29",
   "date": "2027-01-06",
   "place": "Koramangala",
   "interest": "City",
   "life": "Safety",
   "strength": 4,
   "shape": "Area",
   "radius_km": 1.5,
   "title": "Waterlogging alert for Koramangala streets",
   "summary": "More rain is likely tonight, and three low-lying streets may flood.",
   "reach": [
    "Rain fills low streets",
    "walking gets unsafe",
    "take the main road home"
   ]
  },
  {
   "id": "N30",
   "date": "2027-01-06",
   "place": "Hebbal",
   "interest": "City",
   "life": "Work",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Large job fair at Hebbal on Saturday",
   "summary": "About ninety companies will meet applicants, with a separate hall for first jobs.",
   "reach": [
    "Fair comes to the city",
    "meet employers in person",
    "carry printed CVs"
   ]
  },
  {
   "id": "N31",
   "date": "2027-01-07",
   "place": "Sao Paulo",
   "interest": "Environment",
   "life": "Money",
   "strength": 4,
   "shape": "Area",
   "radius_km": 120,
   "title": "Coffee harvest in Brazil falls short",
   "summary": "Dry weather has cut the harvest by an estimated tenth, pushing up world coffee prices.",
   "reach": [
    "Smaller harvest",
    "beans cost more",
    "your daily coffee may cost more"
   ]
  },
  {
   "id": "N32",
   "date": "2027-01-07",
   "place": "London",
   "interest": "Technology",
   "life": "Safety",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Phone scam that copies voices spreads",
   "summary": "Police in several countries warn of calls that copy a relative's voice to ask for money.",
   "reach": [
    "Scam spreads online",
    "calls can reach anyone",
    "agree a family code word"
   ]
  },
  {
   "id": "N33",
   "date": "2027-01-07",
   "place": "Seoul",
   "interest": "Technology",
   "life": "Commute",
   "strength": 3,
   "shape": "Point",
   "radius_km": 0,
   "title": "Seoul tests buses that change route by demand",
   "summary": "Small electric buses pick routes based on passenger requests. Other Asian cities are watching the trial.",
   "reach": [
    "Trial succeeds",
    "other cities copy it",
    "bus travel here could change"
   ]
  },
  {
   "id": "N34",
   "date": "2027-01-07",
   "place": "Singapore",
   "interest": "Science",
   "life": "Health",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Dengue vaccine shows strong results in trial",
   "summary": "A large trial in Singapore found fewer severe cases among adults. Approval elsewhere could take a year.",
   "reach": [
    "Trial succeeds",
    "approval may follow in India",
    "better protection in monsoon"
   ]
  },
  {
   "id": "N35",
   "date": "2027-01-07",
   "place": "New Delhi",
   "interest": "Politics",
   "life": "Money",
   "strength": 5,
   "shape": "Point",
   "radius_km": 0,
   "title": "Income tax slabs may change in new budget",
   "summary": "A proposal would raise the income level at which tax starts. The final decision is due next month.",
   "reach": [
    "Budget changes slabs",
    "take-home pay changes",
    "hold big tax decisions until then"
   ]
  },
  {
   "id": "N36",
   "date": "2027-01-07",
   "place": "Mumbai",
   "interest": "Culture",
   "life": "Leisure",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Independent comics fair goes on tour",
   "summary": "The Mumbai fair will visit four more cities, including Bengaluru in February.",
   "reach": [
    "Fair travels",
    "it comes to your city",
    "save the date"
   ]
  },
  {
   "id": "N37",
   "date": "2027-01-07",
   "place": "Hampi",
   "interest": "Culture",
   "life": "Leisure",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Hampi opens guided night walks",
   "summary": "Small groups can now visit selected monuments after sunset on weekends.",
   "reach": [
    "Night walks begin",
    "a new weekend trip",
    "book early"
   ]
  },
  {
   "id": "N38",
   "date": "2027-01-07",
   "place": "Chennai",
   "interest": "Science",
   "life": "Health",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Free heart check camps across southern cities",
   "summary": "A Chennai hospital group will run free camps for people above forty-five during January.",
   "reach": [
    "Camps travel",
    "one comes to Bengaluru",
    "book a check for your parents"
   ]
  },
  {
   "id": "N39",
   "date": "2027-01-07",
   "place": "MG Road",
   "interest": "City",
   "life": "Commute",
   "strength": 4,
   "shape": "Route",
   "radius_km": 0,
   "title": "MG Road closed to cars on Sunday morning",
   "summary": "The road will be open only to walkers and cyclists from 6 to 11 am. Metro service is unchanged.",
   "reach": [
    "Road closes to cars",
    "traffic moves to side roads",
    "take the metro"
   ]
  },
  {
   "id": "N40",
   "date": "2027-01-07",
   "place": "Whitefield",
   "interest": "Technology",
   "life": "Work",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Shared office opens beside Whitefield metro",
   "summary": "Desks can be booked by the hour, and the first month is half price for residents.",
   "reach": [
    "New office opens",
    "work closer to home",
    "skip one long commute"
   ]
  },
  {
   "id": "N41",
   "date": "2027-01-08",
   "place": "San Francisco",
   "interest": "Technology",
   "life": "Work",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "New AI tool turns rough sketches into working app screens",
   "summary": "A design software company has released a free tool that turns hand-drawn sketches into working app screens within a minute. Several studios say they will use it for early ideas and keep designers for research and final decisions. Teachers are asking colleges to add it to coursework, while some designers worry about fewer junior roles.",
   "reach": [
    "Studios adopt the tool",
    "Junior design roles change",
    "Your portfolio may need to show thinking, not only screens"
   ]
  },
  {
   "id": "N42",
   "date": "2027-01-08",
   "place": "London",
   "interest": "Business",
   "life": "Money",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Oil prices jump 8% as producers agree to pump less",
   "summary": "Crude oil prices rose 8% in London trading after a group of producers agreed to cut supply for three months. Analysts expect fuel prices in importing countries to follow within weeks. Airlines and delivery firms are likely to feel the change first, and food prices may rise later as transport gets costlier.",
   "reach": [
    "Fuel costs more in India",
    "Deliveries and cabs raise prices",
    "Your monthly spending goes up"
   ]
  },
  {
   "id": "N43",
   "date": "2027-01-08",
   "place": "Paris",
   "interest": "Culture",
   "life": "Leisure",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Paris library puts 20,000 historical maps online for free",
   "summary": "A Paris library has scanned more than 20,000 historical maps and made them free to download and reuse. The collection includes hand-drawn city plans, sea charts and early maps of South India. Visitors can lay an old map over a modern one to compare them. More maps will be added every month this year.",
   "reach": [
    "The archive opens to everyone",
    "You can reuse the maps freely",
    "New material for your cartography project"
   ]
  },
  {
   "id": "N44",
   "date": "2027-01-08",
   "place": "Taipei",
   "interest": "Technology",
   "life": "Work",
   "strength": 3,
   "shape": "Point",
   "radius_km": 0,
   "title": "Chip shortage pushes new laptops back by two months",
   "summary": "A fire at a chip factory near Taipei has delayed several new laptops and tablets by up to two months. The company says nobody was hurt and that repairs have begun. Shops across Asia expect fewer discounts until stock returns to normal. Repair centres are also reporting longer waits for some replacement parts.",
   "reach": [
    "Fewer laptops reach India",
    "Discounts shrink and repairs slow down",
    "Plan any laptop purchase early"
   ]
  },
  {
   "id": "N45",
   "date": "2027-01-08",
   "place": "Singapore",
   "interest": "Business",
   "life": "Money",
   "strength": 3,
   "shape": "Point",
   "radius_km": 0,
   "title": "Singapore port delays slow food and electronics shipments",
   "summary": "Ships are waiting up to a week to unload at Singapore after a software fault slowed the port. Cooking oil, packaged food and small electronics are among the goods held up. Port officials say extra night shifts should clear the backlog by the end of the month, though some shipping charges have already risen.",
   "reach": [
    "Imports reach India late",
    "Some groceries cost a little more",
    "Your hostel or kitchen budget feels it"
   ]
  },
  {
   "id": "N46",
   "date": "2027-01-08",
   "place": "New Delhi",
   "interest": "Environment",
   "life": "Health",
   "strength": 4,
   "shape": "Area",
   "radius_km": 18,
   "title": "Delhi limits cars again as air quality turns severe",
   "summary": "Delhi has brought back limits on older diesel cars after air quality stayed in the severe range for three days. Schools have moved outdoor classes inside, and the metro is running extra trains. Doctors advise older people and children to stay indoors in the early morning. Officials will review the limits on Monday.",
   "reach": [
    "Air gets worse in your hometown",
    "Your family spends more time indoors",
    "Call home, and carry a mask if you visit"
   ]
  },
  {
   "id": "N47",
   "date": "2027-01-08",
   "place": "Mumbai",
   "interest": "Business",
   "life": "Money",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Education loans may get cheaper after central bank move",
   "summary": "The central bank in Mumbai has cut its main lending rate by a quarter point. Banks are expected to lower interest on new education and home loans within two months. Existing borrowers with floating rates should also see smaller payments. Savings accounts and fixed deposits, however, may earn slightly less than before.",
   "reach": [
    "The main rate falls",
    "Banks lower education loan rates",
    "Your loan payments may shrink"
   ]
  },
  {
   "id": "N48",
   "date": "2027-01-08",
   "place": "Hyderabad",
   "interest": "Technology",
   "life": "Work",
   "strength": 5,
   "shape": "Point",
   "radius_km": 0,
   "title": "Hyderabad studios open 1,200 paid design internships",
   "summary": "A group of Hyderabad studios and startups will offer 1,200 paid design internships this summer. Half of the places can be done remotely, and applications open on Monday. Students need a short portfolio and a one-page note on how they solve problems. Selected interns will be told by the middle of March.",
   "reach": [
    "Applications open on Monday",
    "Half the places are remote",
    "You could apply from Bengaluru"
   ]
  },
  {
   "id": "N49",
   "date": "2027-01-08",
   "place": "Kolar",
   "interest": "Environment",
   "life": "Money",
   "strength": 3,
   "shape": "Area",
   "radius_km": 22,
   "title": "Rain damages Kolar tomato crop and city prices climb",
   "summary": "Three days of unseasonal rain have damaged part of the tomato crop around Kolar, one of the main suppliers to Bengaluru. Traders say arrivals at city markets have fallen by a third. Retail prices have started to rise and may stay high for two weeks, until fresh stock arrives from other districts.",
   "reach": [
    "Fewer tomatoes reach Bengaluru",
    "Market prices go up",
    "Mess and home meals may cost more"
   ]
  },
  {
   "id": "N50",
   "date": "2027-01-08",
   "place": "Mysuru",
   "interest": "Culture",
   "life": "Leisure",
   "strength": 4,
   "shape": "Point",
   "radius_km": 0,
   "title": "Mysuru craft fair invites students to learn from weavers",
   "summary": "A week-long craft fair in Mysuru will host sixty weavers, woodworkers and inlay artists from across Karnataka. Students with a college card enter free and can join short workshops each afternoon. Organisers have asked for two extra morning trains from Bengaluru during the weekend. The fair closes on the evening of 17 January.",
   "reach": [
    "The fair opens to students",
    "Trains run from Bengaluru",
    "An easy day trip for research or fun"
   ]
  },
  {
   "id": "N51",
   "date": "2027-01-08",
   "place": "Tumkur Road",
   "interest": "City",
   "life": "Commute",
   "strength": 5,
   "shape": "Route",
   "radius_km": 0,
   "title": "Part of Tumkur Road near Yeshwantpur shut at night",
   "summary": "A stretch of Tumkur Road near Yeshwantpur will close from 10 pm to 5 am for five nights while a flyover joint is repaired. Vehicles will use the service road, and buses may run up to twenty minutes late. The metro will run as usual. Traffic police advise long-distance travellers to leave earlier.",
   "reach": [
    "The road closes after 10 pm",
    "Buses and cabs slow down",
    "Take the metro if you leave campus late"
   ]
  },
  {
   "id": "N52",
   "date": "2027-01-08",
   "place": "Yeshwantpur",
   "interest": "City",
   "life": "Home",
   "strength": 4,
   "shape": "Area",
   "radius_km": 1.4,
   "title": "Water supply to stop for a day in Yeshwantpur",
   "summary": "Water supply will stop in Yeshwantpur and nearby streets from 9 am on Saturday until early Sunday while a main pipe is replaced. Tankers will be available on request for hospitals and hostels. Pressure may stay low for a few hours after supply returns. Residents have been asked to store enough water tonight.",
   "reach": [
    "The main pipe is replaced",
    "Taps run dry on Saturday",
    "Fill your bottles and buckets tonight"
   ]
  },
  {
   "id": "N53",
   "date": "2027-01-08",
   "place": "Malleshwaram",
   "interest": "City",
   "life": "Health",
   "strength": 4,
   "shape": "Area",
   "radius_km": 1.3,
   "title": "Dengue cases rise around Malleshwaram after late rain",
   "summary": "Clinics around Malleshwaram have reported more dengue cases this week after late rain left water standing in open plots. Health workers are visiting homes and hostels to check for breeding spots. Doctors say anyone with a high fever for two days should get tested. Residents are asked to empty buckets and plant trays.",
   "reach": [
    "Mosquitoes breed in still water",
    "Cases rise close to campus",
    "Use repellent and empty standing water"
   ]
  }
 ],
 "routes": {
  "Tumkur Road": [
   [
    77.541703,
    13.027155
   ],
   [
    77.541833,
    13.02739
   ],
   [
    77.541847,
    13.027407
   ],
   [
    77.541866,
    13.027422
   ],
   [
    77.541904,
    13.027443
   ],
   [
    77.541957,
    13.027455
   ],
   [
    77.542037,
    13.027544
   ],
   [
    77.541889,
    13.027627
   ],
   [
    77.541655,
    13.027759
   ],
   [
    77.541021,
    13.028116
   ],
   [
    77.54096,
    13.02815
   ],
   [
    77.540901,
    13.028183
   ],
   [
    77.540847,
    13.028214
   ],
   [
    77.540789,
    13.028247
   ],
   [
    77.540683,
    13.028306
   ],
   [
    77.540624,
    13.028339
   ],
   [
    77.540562,
    13.028374
   ],
   [
    77.540535,
    13.028389
   ],
   [
    77.5403,
    13.028522
   ],
   [
    77.540244,
    13.028552
   ],
   [
    77.540174,
    13.02859
   ],
   [
    77.540074,
    13.028644
   ],
   [
    77.540031,
    13.028669
   ],
   [
    77.54,
    13.028688
   ],
   [
    77.539867,
    13.028762
   ],
   [
    77.539809,
    13.028808
   ],
   [
    77.539779,
    13.028867
   ],
   [
    77.539702,
    13.028909
   ],
   [
    77.539552,
    13.028992
   ],
   [
    77.53943,
    13.029058
   ],
   [
    77.539343,
    13.029106
   ],
   [
    77.539167,
    13.029212
   ],
   [
    77.53904,
    13.029311
   ],
   [
    77.537487,
    13.030196
   ],
   [
    77.537329,
    13.030286
   ],
   [
    77.537247,
    13.030339
   ],
   [
    77.537166,
    13.030389
   ],
   [
    77.537124,
    13.030411
   ],
   [
    77.53671,
    13.030627
   ],
   [
    77.536195,
    13.030924
   ],
   [
    77.536122,
    13.03096
   ],
   [
    77.535954,
    13.031053
   ],
   [
    77.535716,
    13.031185
   ],
   [
    77.535496,
    13.031313
   ],
   [
    77.535436,
    13.031348
   ],
   [
    77.535389,
    13.031371
   ],
   [
    77.534336,
    13.031987
   ],
   [
    77.534193,
    13.032029
   ],
   [
    77.533593,
    13.032362
   ],
   [
    77.530949,
    13.033968
   ],
   [
    77.530703,
    13.034116
   ],
   [
    77.530465,
    13.034245
   ],
   [
    77.530257,
    13.034351
   ],
   [
    77.530232,
    13.034364
   ],
   [
    77.529978,
    13.034477
   ],
   [
    77.529973,
    13.034479
   ],
   [
    77.529649,
    13.034608
   ],
   [
    77.529635,
    13.034572
   ],
   [
    77.529575,
    13.034597
   ],
   [
    77.529305,
    13.034649
   ],
   [
    77.528855,
    13.034755
   ],
   [
    77.528434,
    13.034625
   ],
   [
    77.527512,
    13.034338
   ],
   [
    77.527093,
    13.034233
   ],
   [
    77.527014,
    13.034213
   ],
   [
    77.526593,
    13.034288
   ],
   [
    77.526517,
    13.034294
   ],
   [
    77.526199,
    13.034321
   ],
   [
    77.525918,
    13.034353
   ],
   [
    77.525004,
    13.034418
   ]
  ]
 },
 "log": [
  {
   "date": "2027-01-04",
   "story": "N02"
  },
  {
   "date": "2027-01-04",
   "story": "N01"
  },
  {
   "date": "2027-01-04",
   "story": "N04"
  },
  {
   "date": "2027-01-04",
   "story": "N05"
  },
  {
   "date": "2027-01-04",
   "story": "N06"
  },
  {
   "date": "2027-01-04",
   "story": "N07"
  },
  {
   "date": "2027-01-04",
   "story": "N09"
  },
  {
   "date": "2027-01-05",
   "story": "N12"
  },
  {
   "date": "2027-01-05",
   "story": "N11"
  },
  {
   "date": "2027-01-05",
   "story": "N14"
  },
  {
   "date": "2027-01-05",
   "story": "N16"
  },
  {
   "date": "2027-01-05",
   "story": "N15"
  },
  {
   "date": "2027-01-05",
   "story": "N17"
  },
  {
   "date": "2027-01-05",
   "story": "N19"
  },
  {
   "date": "2027-01-06",
   "story": "N21"
  },
  {
   "date": "2027-01-06",
   "story": "N22"
  },
  {
   "date": "2027-01-06",
   "story": "N23"
  },
  {
   "date": "2027-01-06",
   "story": "N26"
  },
  {
   "date": "2027-01-06",
   "story": "N25"
  },
  {
   "date": "2027-01-06",
   "story": "N27"
  },
  {
   "date": "2027-01-06",
   "story": "N30"
  },
  {
   "date": "2027-01-07",
   "story": "N31"
  },
  {
   "date": "2027-01-07",
   "story": "N32"
  },
  {
   "date": "2027-01-07",
   "story": "N33"
  },
  {
   "date": "2027-01-07",
   "story": "N35"
  },
  {
   "date": "2027-01-07",
   "story": "N36"
  },
  {
   "date": "2027-01-07",
   "story": "N37"
  },
  {
   "date": "2027-01-07",
   "story": "N40"
  }
 ]
};
