// All tour content lives here. The app reads nothing else.
// Edit text freely; run `node scripts/check-content.mjs` afterwards.
//
// Stop fields
//   id          stable slug, used in URLs (#/stop/<id>) and saved progress
//   part        1–4, see `parts`
//   title       stop name
//   tagline     one-line "main attraction"
//   duration    as shown to the visitor
//   plan        minutes after the tour start at which you planned to arrive
//   coords      [lat, lng] for the map pin (from OpenStreetMap)
//   grid        reference on the official City of London estate map, if listed in its index
//   access      "outdoor" | "free" | "ticketed" | "booking" | "exterior"
//   optional    true if it's a detour you can skip without breaking the route
//   getThere    paragraphs: how to reach this stop from the previous one
//   onArrival   paragraphs: what to do once you're there
//   lookFor     { label, items: [{ id, text, themes: [themeId] }] }
//   context     paragraphs: background to read while you pause
//   tip         { label, text }
//   practical   paragraphs: hours, tickets, access
//   rules       machine-checked: { closedDays: [0-6, Sunday = 0], opens, closes, note }
//   closure     long-term closure: { from: "YYYY-MM-DD" (first closed day), label, outlook }; see README
//   nearby      [{ title, text }] other things at this spot (tickets, cafés, private areas)
//   sources     [{ label, url }]
//
// Text may contain simple inline HTML (<strong>, <em>, <a>).

export const OFFICIAL_MAP_URL =
  "https://www.cityoflondon.gov.uk/assets/Services-DCCS/barbican-estate/barbican-estate-map.pdf";

export const meta = {
  title: "Barbican Estate",
  subtitle: "A self-guided architectural tour",
  intro: [
    "The best way to appreciate the Barbican is to approach it from the surrounding city, explore its perimeter, gradually penetrate its interior and experience the contrast between its monumental exterior and surprisingly intimate communal spaces.",
    "This tour has architecture as its main focus, rather than simply treating the Barbican as an arts destination.",
    "The Barbican was built on a Blitz bomb site as an experiment in city living: a self-contained neighbourhood of homes, schools, a library and an arts centre in the Square Mile. The first stop explains the thinking.",
  ],
  facts: [
    { label: "Duration", value: "5–6½ hours, including lunch" },
    { label: "Distance", value: "About 4–5 km on foot" },
    { label: "Start", value: "Farringdon station" },
    { label: "Finish", value: "Barbican station" },
    { label: "Best day", value: "Saturday" },
    { label: "Cost", value: "Mostly free, excluding optional exhibitions and performances" },
  ],
  plannedStart: "10:00",
  finishPlan: 380, // minutes after start when you'd leave London Wall Place
  finishWalk: "About 10–15 minutes' walk",
  start: { name: "Farringdon station", coords: [51.5205, -0.10605] },
  finish: { name: "Barbican station", coords: [51.52087, -0.09732], grid: "E1" },
};

// Shown on the start screen, before stop 1.
export const beforeYouGo = [
  {
    id: "conservatory",
    title: "The Conservatory is closing",
    text: "It's closed for renovation from <strong>4 January 2027</strong> and expected to reopen around 2030. The Barbican's page has any remaining opening dates and news about reopening.",
    link: { label: "Conservatory dates and tickets", url: "https://www.barbican.org.uk/conservatory" },
  },
  {
    id: "navigation",
    title: "Don't rely on your usual maps app",
    text: "Ordinary navigation apps are not particularly helpful once you reach the elevated walkways. Use the directions on each stop and the map in this guide. Grid references (like “E5”) match the official estate map.",
    link: { label: "Official estate map (PDF)", url: OFFICIAL_MAP_URL },
  },
  {
    id: "offline",
    title: "Save this guide to your home screen",
    text: "Once opened, the guide works without signal. Your progress is kept on this phone only.",
  },
  {
    id: "private",
    title: "Respect the residents",
    text: "The Barbican is home to around 4,000 people. Flats, communal residential corridors, tower rooftops and residents' gardens are not open to the public. Speed House Garden, Thomas More Garden and the wildlife gardens are reserved for residents and their guests.",
    link: {
      label: "Source",
      url: "https://www.cityoflondon.gov.uk/services/barbican-estate/barbican-estate-resident-information-pack/barbican-estate-gardens",
    },
  },
];

export const themes = [
  { id: "texture", name: "Concrete texture", short: "Texture", text: "Rough surfaces that interact strongly with light." },
  { id: "geometry", name: "Geometry", short: "Geometry", text: "Triangles, cylinders, semicircles and barrel vaults." },
  { id: "repetition", name: "Repetition", short: "Repetition", text: "Balconies, columns and windows creating visual rhythm." },
  { id: "fortification", name: "Fortification", short: "Fortress", text: "References to walls, bridges, defensive towers and moats." },
  { id: "separation", name: "Pedestrian separation", short: "Walkways", text: "An entire network of circulation above the streets." },
  { id: "landscape", name: "Landscape", short: "Landscape", text: "Water and planting as integral architectural elements." },
  { id: "scale", name: "Scale", short: "Scale", text: "The transitions between monumental towers and intimate human spaces." },
];

export const themesOutro =
  "The Barbican becomes considerably more interesting once you start noticing how often these principles recur, from the overall layout down to an individual handrail.";

export const parts = [
  { n: 1, title: "Approaching the estate", blurb: "From the historic streets of Smithfield, see the Barbican first as a skyline, then as a perimeter." },
  { n: 2, title: "Exploring the estate grounds", blurb: "Up onto the podium: gardens, highwalks, ancient walls and the lake." },
  { n: 3, title: "The Barbican interiors", blurb: "The arts centre explored vertically, from the foyers up to the Sculpture Court." },
  { n: 4, title: "Completing the circuit", blurb: "Out along the eastern highwalks, down to the street and a last look back." },
];

export const stops = [
  // ───────────────────────── Part I ─────────────────────────
  {
    id: "charterhouse-square",
    part: 1,
    title: "Charterhouse Square",
    tagline: "Distant views",
    duration: "10–15 min",
    plan: 0,
    coords: [51.52075, -0.09944],
    access: "outdoor",
    getThere: [
      "From Farringdon station, take the <strong>Cowcross Street</strong> exit and make your way along <strong>Charterhouse Street</strong> to Charterhouse Square.",
    ],
    onArrival: ["Walk around the square, looking <strong>east</strong> towards the Barbican towers whenever the sightlines permit."],
    lookFor: {
      label: "Pay attention to",
      items: [
        { id: "cs-1", text: "The towers rising above the comparatively low historic buildings of Smithfield.", themes: ["scale"] },
        { id: "cs-2", text: "Their distinctive crowns and serrated silhouettes.", themes: ["geometry"] },
        { id: "cs-3", text: "The contrast between the traditional London streetscape and the scale of the post-war development.", themes: ["scale"] },
      ],
    },
    context: [
      "This is a useful first encounter with the Barbican as a feature of London's skyline.",
      "<strong>Why it exists.</strong> Bombing in December 1940 flattened the Cripplegate area, and by 1951 only 48 people still lived in the ward. The City of London Corporation, which governs the Square Mile, first considered commercial development. It chose instead a mostly residential neighbourhood, approved in 1957, to bring people back to live in the City.",
      "<strong>Who it was for.</strong> Unlike Golden Lane, your next stop, the Barbican was not council housing. The Corporation let its flats at commercial rents, aimed at professionals working in the City, and paid for the project itself.",
    ],
    sources: [{ label: "Barbican Estate history", url: "https://en.wikipedia.org/wiki/Barbican_Estate" }],
  },
  {
    id: "golden-lane",
    part: 1,
    title: "Golden Lane Estate",
    tagline: "Architectural context",
    duration: "20 min",
    plan: 15,
    coords: [51.52212, -0.09597],
    access: "outdoor",
    getThere: [
      "Leave Charterhouse Square towards <strong>Goswell Road</strong>. Turn north, then east along <strong>Fann Street</strong> towards the Golden Lane Estate.",
    ],
    lookFor: {
      label: "Look for",
      items: [
        { id: "gl-1", text: "Great Arthur House and its distinctive yellow panels.", themes: ["repetition"] },
        { id: "gl-2", text: "The colourful façades of the smaller residential blocks.", themes: ["repetition"] },
        { id: "gl-3", text: "The arrangement of buildings around communal courtyards.", themes: ["landscape", "scale"] },
        { id: "gl-4", text: "The more playful, lightweight appearance compared with the Barbican's monumental concrete structures.", themes: ["texture", "scale"] },
      ],
    },
    context: [
      "Golden Lane was designed by <strong>Chamberlin, Powell and Bon</strong>, who won a 1951–52 competition for it. It was council housing, and the City then commissioned the same architects to design the Barbican.",
      "Both owe a debt to Le Corbusier's <em>vertical garden city</em>: tall blocks standing in open, landscaped space.",
    ],
    nearby: [{ title: "Residential estate", text: "Golden Lane is a lived-in estate. Keep to the public routes and courtyards." }],
  },
  {
    id: "fann-street",
    part: 1,
    title: "Fann Street and the northern perimeter",
    tagline: "The northern perimeter",
    duration: "15 min",
    plan: 40,
    coords: [51.52163, -0.0951],
    access: "outdoor",
    getThere: ["Continue east along <strong>Fann Street</strong> towards Golden Lane and Whitecross Street."],
    onArrival: ["Here you can study the northern face of the Barbican from outside the estate."],
    lookFor: {
      label: "Pay attention to",
      items: [
        { id: "fs-1", text: "The continuous balconies and integrated planting boxes.", themes: ["repetition", "landscape"] },
        { id: "fs-2", text: "The strongly horizontal lines of the lower residential blocks.", themes: ["repetition", "geometry"] },
        { id: "fs-3", text: "The contrast between those horizontal lines and the verticality of Cromwell Tower.", themes: ["geometry", "scale"] },
        { id: "fs-4", text: "How the buildings define a perimeter around the estate.", themes: ["fortification"] },
      ],
    },
  },
  {
    id: "beech-street",
    part: 1,
    title: "Beech Street",
    tagline: "Street-level infrastructure",
    duration: "15 min",
    plan: 55,
    coords: [51.52068, -0.0938],
    grid: "D3",
    access: "outdoor",
    getThere: [
      "Walk south along <strong>Whitecross Street</strong> to Beech Street. Explore a short section of the covered street, then return to the junction.",
    ],
    lookFor: {
      label: "Notice",
      items: [
        { id: "bs-1", text: "The enormous structure supporting the residential buildings and pedestrian areas overhead.", themes: ["separation", "scale"] },
        { id: "bs-2", text: "How traffic is kept down here, beneath everything you'll walk on later.", themes: ["separation"] },
      ],
    },
    context: [
      "Beech Street reveals one of the fundamental principles of the Barbican: <strong>separating pedestrians from motor vehicles</strong>.",
      "What appears to be ground level once you enter the estate is actually an artificial elevated landscape.",
      "The idea was bigger than the Barbican. Post-war plans imagined raised “pedways” across the whole City, but only fragments were ever built.",
    ],
    nearby: [{ title: "Cinemas 2 and 3", text: "On Beech Street. Film ticket needed for the cinemas; the café is open to everyone." }],
  },

  // ───────────────────────── Part II ─────────────────────────
  {
    id: "beech-gardens",
    part: 2,
    title: "Beech Gardens and Bryer Court",
    tagline: "Landscape and housing",
    duration: "20 min",
    plan: 70,
    coords: [51.52062, -0.09555],
    grid: "D2",
    access: "outdoor",
    getThere: [
      "At the junction of Whitecross Street and Beech Street, take the <strong>ramp up to podium level</strong>.",
      "Follow the signs towards <strong>Barbican station</strong>, passing between <strong>Ben Jonson House</strong> and <strong>Shakespeare Tower</strong>. Beech Gardens and the shallow pool beneath Bryer Court will appear on your <strong>right</strong>.",
    ],
    lookFor: {
      label: "Look for",
      items: [
        { id: "bg-1", text: "Shakespeare Tower from directly beneath its projecting balconies.", themes: ["scale", "repetition"] },
        { id: "bg-2", text: "The repeating geometric forms of the residential blocks.", themes: ["geometry", "repetition"] },
        { id: "bg-3", text: "Reflections of the concrete buildings in the water.", themes: ["landscape"] },
        { id: "bg-4", text: "The contrast between structural concrete and the naturalistic planting.", themes: ["landscape", "texture"] },
        { id: "bg-5", text: "The way columns allow the landscape to continue underneath buildings.", themes: ["landscape", "separation"] },
      ],
    },
    context: ["The gardens were substantially redesigned in 2013 by landscape designer <strong>Nigel Dunnett</strong>."],
    tip: { label: "Photography tip", text: "This is one of the best places to experiment with abstract reflections." },
    sources: [{ label: "Source", url: "https://www.barbican.org.uk/s/membersphotowalk/" }],
  },
  {
    id: "seddon-highwalk",
    part: 2,
    title: "Seddon Highwalk and Lauderdale Tower",
    tagline: "Fortress-like architecture",
    duration: "15 min",
    plan: 90,
    coords: [51.51959, -0.09665],
    grid: "E2 · F2",
    access: "outdoor",
    getThere: [
      "Continue towards Barbican station but <strong>stay on the elevated level</strong>. Follow <strong>Seddon Highwalk</strong> past Lauderdale Tower and Seddon House, then on towards <strong>Thomas More Highwalk</strong>.",
    ],
    onArrival: ["This is where the fortress-like character of the estate becomes particularly pronounced."],
    lookFor: {
      label: "Look for",
      items: [
        { id: "sh-1", text: "Curving, enclosed pedestrian passages.", themes: ["fortification", "separation"] },
        { id: "sh-2", text: "Narrow openings resembling arrow slits.", themes: ["fortification"] },
        { id: "sh-3", text: "Heavy parapets and cylindrical forms.", themes: ["fortification", "geometry"] },
        { id: "sh-4", text: "Deep shadows and sudden openings onto bright courtyards.", themes: ["scale", "texture"] },
        { id: "sh-5", text: "The concrete at close range: its rough, hammered finish.", themes: ["texture"] },
        { id: "sh-6", text: "From Thomas More Highwalk, look down into Thomas More Garden.", themes: ["landscape"] },
      ],
    },
    context: [
      "The rough, hammered concrete finish is one of the estate's defining characteristics. The surface was hammered after casting to expose the granite aggregate, labour-intensive work meant to give it the texture of weathered stone.",
      "The name <em>barbican</em> comes from an old word for a fortified outpost or gateway, which suits a place that looks like a castle.",
    ],
    nearby: [{ title: "Thomas More Garden", text: "Residents and their guests only. Enjoy it from the highwalk." }],
    sources: [
      { label: "Source", url: "https://www.cityoflondon.gov.uk/services/barbican-estate/barbican-estate-history" },
      { label: "Historic England listing", url: "https://historicengland.org.uk/listing/the-list/list-entry/1352667" },
    ],
  },
  {
    id: "ironmongers-hall",
    part: 2,
    title: "Ironmongers' Hall",
    tagline: "Architectural contrast",
    duration: "10–15 min",
    plan: 105,
    coords: [51.51824, -0.09603],
    grid: "H3",
    access: "exterior",
    optional: true,
    getThere: ["Make a short detour along <strong>John Wesley Highwalk</strong> towards Ironmongers' Hall."],
    lookFor: {
      label: "Observe",
      items: [
        { id: "ih-1", text: "The brickwork, Gothic windows and Tudor-inspired detailing.", themes: ["texture"] },
        { id: "ih-2", text: "The juxtaposition of traditional craftsmanship and modernist massing.", themes: ["scale", "texture"] },
      ],
    },
    context: [
      "Opened in 1925, the hall belongs to the Ironmongers' Company, one of the City's livery companies (historic trade guilds). It predates the estate by decades, so it feels almost transplanted into the Barbican.",
    ],
    practical: ["The hall is not normally open for casual interior visits. This is an exterior stop."],
  },
  {
    id: "wallside",
    part: 2,
    title: "Wallside and the Roman and medieval walls",
    tagline: "Ancient walls and modern housing",
    duration: "15 min",
    plan: 120,
    coords: [51.51833, -0.09399],
    grid: "G5",
    access: "outdoor",
    getThere: ["Return to <strong>Thomas More Highwalk</strong> and continue east along <strong>Wallside</strong>."],
    onArrival: [
      "On your <strong>left</strong>, look down towards the remains of London's historic defensive walls and their circular bastions.",
      "On your <strong>right</strong>, examine the Barbican's terraced houses.",
    ],
    lookFor: {
      label: "Pay particular attention to",
      items: [
        { id: "ws-0", text: "The circular bastions of the old city wall below.", themes: ["fortification", "geometry"] },
        { id: "ws-1", text: "The barrel-vaulted roofs.", themes: ["geometry", "repetition"] },
        { id: "ws-2", text: "Recessed entrances and changes in scale.", themes: ["scale"] },
        { id: "ws-3", text: "The relationship between the historical fortifications and the modern estate.", themes: ["fortification"] },
        { id: "ws-4", text: "The unusual appearance of individual houses within a development dominated by apartment blocks.", themes: ["scale"] },
      ],
    },
    context: [
      "A Roman fort stood near here from the 2nd century AD, and the city wall followed around AD 200. Bastions were added later: one near the estate stands on Roman foundations beneath 13th-century stonework.",
      "This is also one of the best places to see the Barbican's variety of housing types.",
    ],
  },
  {
    id: "st-giles",
    part: 2,
    title: "St Giles' without Cripplegate",
    tagline: "Historic interior",
    duration: "20 min",
    plan: 135,
    coords: [51.51871, -0.09383],
    grid: "F5",
    access: "free",
    getThere: [
      "At the end of Wallside, turn <strong>left into the Postern</strong> and descend the steps to <strong>St Giles Terrace</strong>.",
    ],
    onArrival: [
      "Visit the church, which predates the surrounding estate by centuries. Afterwards, walk around the outside to see how dramatically its historic silhouette contrasts with the towers.",
    ],
    lookFor: {
      label: "Inside, look for",
      items: [
        { id: "sg-1", text: "The Gothic nave and arches.", themes: ["geometry"] },
        { id: "sg-2", text: "The timber roof.", themes: ["texture"] },
        { id: "sg-3", text: "The memorials to historical figures, including John Milton.", themes: [] },
        { id: "sg-4", text: "Evidence of the church's reconstruction following wartime bombing.", themes: [] },
        { id: "sg-5", text: "Outside: the church's silhouette against the towers.", themes: ["scale"] },
      ],
    },
    context: [
      "The church is older than the district around it: founded in the 11th century or earlier, rebuilt in 1394, and gutted in the Blitz before being restored. The devastation of Cripplegate gave the Barbican its site, and the church's survival is part of that story.",
      "Milton is buried here, and Oliver Cromwell married here in 1620. John Foxe, Martin Frobisher and John Speed are also commemorated. The estate's names recall them: Cromwell Tower, Frobisher Crescent, Speed House, and Mountjoy House, after Shakespeare's landlord.",
    ],
    practical: ["Open daily, 8am–6pm, except Thursday and Saturday, 11am–4pm."],
    rules: { note: "Thursday and Saturday 11am–4pm; other days 8am–6pm." },
    sources: [{ label: "Church opening hours", url: "https://www.stgileschurch.com/contact" }],
  },
  {
    id: "gilbert-bridge",
    part: 2,
    title: "Gilbert Bridge",
    tagline: "Panoramic estate views",
    duration: "10–15 min",
    plan: 155,
    coords: [51.51922, -0.09298],
    access: "outdoor",
    highlight: "Arguably the finest viewpoint within the estate.",
    getThere: ["Return to <strong>podium level</strong> and cross Gilbert Bridge towards the Barbican Centre."],
    onArrival: ["Stop around the <strong>middle of the bridge</strong> and look in both directions."],
    lookFor: {
      label: "Look both ways",
      items: [
        { id: "gb-1", text: "One side: the Barbican Centre and the Lakeside Terrace.", themes: ["scale"] },
        { id: "gb-2", text: "One side: the fountains and planted lakes.", themes: ["landscape"] },
        { id: "gb-3", text: "Other side: the residential terraces.", themes: ["repetition"] },
        { id: "gb-4", text: "Other side: the cascading water feature.", themes: ["landscape"] },
        { id: "gb-5", text: "Other side: the surrounding City skyline.", themes: ["scale"] },
        { id: "gb-6", text: "How the long horizontal balconies enclose the lake, creating an enormous outdoor room.", themes: ["repetition", "landscape", "scale"] },
      ],
    },
  },
  {
    id: "lakeside-terrace",
    part: 2,
    title: "Lakeside Terrace",
    tagline: "Lunch",
    duration: "40 min, including lunch",
    plan: 170,
    coords: [51.51956, -0.09382],
    grid: "E5",
    access: "outdoor",
    getThere: ["Descend to the public Lakeside Terrace by the Barbican Centre."],
    onArrival: [
      "Spend some time walking along the water's edge before stopping for lunch at <strong>Barbican Kitchen</strong>.",
      "This lower perspective gives you a very different appreciation of the estate.",
    ],
    lookFor: {
      label: "From down here, look for",
      items: [
        { id: "lt-1", text: "Gilbert House spanning the water.", themes: ["separation", "landscape"] },
        { id: "lt-2", text: "The enormous supporting columns.", themes: ["scale", "repetition"] },
        { id: "lt-3", text: "The Dolphin Fountain.", themes: ["landscape"] },
        { id: "lt-4", text: "The reflection of the towers.", themes: ["landscape"] },
        { id: "lt-5", text: "The relationship between the residential buildings and the cultural centre.", themes: ["scale"] },
      ],
    },
    context: ["The lake is much more than decoration. It is the organising feature of the estate's central landscape."],
  },

  // ───────────────────────── Part III ─────────────────────────
  {
    id: "barbican-centre",
    part: 3,
    title: "Barbican Centre — public foyers",
    tagline: "Public interiors",
    duration: "30–40 min",
    plan: 210,
    coords: [51.51985, -0.09352],
    grid: "E5",
    access: "free",
    getThere: ["Enter through the <strong>Lakeside doors</strong>."],
    onArrival: ["Explore the building vertically, using the <strong>stairs</strong> wherever possible."],
    levels: [
      { level: "3", text: "Upper foyers, Art Gallery and Sculpture Court connection" },
      { level: "2", text: "Library and restaurant areas" },
      { level: "1", text: "Mezzanine and overlooking balconies" },
      { level: "G", text: "Main foyer, Silk Street ramp, shop and café" },
      { level: "−1", text: "Concert Hall and Theatre entrance foyers" },
      { level: "−2", text: "Cinema 1 entrance and foyer, when open" },
    ],
    lookFor: {
      label: "Throughout the building",
      items: [
        { id: "bc-1", text: "The unusual intersections of stairs, ramps and balconies.", themes: ["geometry", "separation"] },
        { id: "bc-2", text: "Exposed concrete structures and ceilings.", themes: ["texture"] },
        { id: "bc-3", text: "Original typography and signage.", themes: [] },
        { id: "bc-4", text: "The warmer materials used inside, particularly wood and carpeting.", themes: ["texture"] },
        { id: "bc-5", text: "The changing sightlines between different levels.", themes: ["scale"] },
        { id: "bc-6", text: "The way the building creates numerous smaller social spaces.", themes: ["scale"] },
      ],
    },
    context: [
      "The Centre was the cultural heart of the plan. The Corporation invited the London Symphony Orchestra and the Royal Shakespeare Company to be resident, and the Guildhall School of Music &amp; Drama moved here too. Queen Elizabeth II opened it on 3 March 1982.",
      "The City acted as patron, and the Corporation still owns and largely funds the Centre.",
    ],
    practical: [
      "The Centre's public foyers are free to explore daily.",
      "A major renewal is due to start in 2027, so some areas may close; check before you go.",
    ],
    nearby: [
      { title: "Concert Hall · Barbican Theatre", text: "Performance ticket." },
      { title: "The Pit studio theatre", text: "Performance ticket, when programmed." },
      { title: "Cinema 1", text: "Film ticket." },
      { title: "Barbican Bar and Grill · Martini Bar", text: "As a customer." },
      { title: "Exhibitions on the mezzanine", text: "Free displays about the Barbican are sometimes shown on Level 1. Worth a look if one is on." },
    ],
    sources: [{ label: "Opening hours", url: "https://www.barbican.org.uk/your-visit/general-info/opening-hours" }],
  },
  {
    id: "the-curve",
    part: 3,
    title: "The Curve",
    tagline: "Gallery",
    duration: "20–30 min",
    plan: 240,
    coords: [51.5202, -0.0932],
    access: "free",
    optional: true,
    getThere: [
      "Return to <strong>Level G</strong>. The entrance is opposite the Barbican Shop, near the bottom of the <strong>Silk Street ramp</strong>.",
    ],
    lookFor: {
      label: "Notice",
      items: [{ id: "cv-1", text: "The long, curving space that follows the perimeter of the Concert Hall.", themes: ["geometry"] }],
    },
    context: ["Free contemporary art commissions here often respond to the building itself."],
    practical: ["Free admission. Usually open Tuesday–Sunday, 11am–7pm, while an exhibition is on; it closes between shows."],
    rules: { closedDays: [1], opens: "11:00", closes: "19:00" },
    sources: [{ label: "What's on", url: "https://www.barbican.org.uk/whats-on/art-design" }],
  },
  {
    id: "library",
    part: 3,
    title: "Barbican Library",
    tagline: "The everyday side",
    duration: "15 min",
    plan: 255,
    coords: [51.51993, -0.09417],
    access: "free",
    optional: true,
    getThere: ["Go up to <strong>Level 2</strong> and enter the public library."],
    lookFor: {
      label: "Explore",
      items: [
        { id: "lb-1", text: "The main library.", themes: [] },
        { id: "lb-2", text: "The Music Library.", themes: [] },
        { id: "lb-3", text: "The exhibition and reading spaces.", themes: ["scale"] },
      ],
    },
    context: [
      "It is worth experiencing the quieter, everyday side of the building. The Barbican was conceived as a complete urban neighbourhood, and the library embodies that ambition.",
    ],
    practical: ["Open Monday–Saturday (until 5:30pm; 7:30pm on Tuesday and Thursday; 4pm on Saturday). Closed Sundays."],
    rules: { closedDays: [0] },
    sources: [{ label: "Library hours", url: "https://www.barbican.org.uk/your-visit/during-your-visit/library" }],
  },
  {
    id: "art-gallery",
    part: 3,
    title: "Barbican Art Gallery",
    tagline: "Ticketed exhibition",
    duration: "20 min minimum",
    plan: 270,
    coords: [51.5203, -0.094],
    access: "ticketed",
    optional: true,
    highlight: "<strong>Ticket needed.</strong> There is no publicly accessible part of the gallery, so you can see nothing on this stop without one. Skip it if you don't want to visit the exhibition.",
    getThere: ["If you are visiting the exhibition, continue up to <strong>Level 3</strong>. Otherwise, go on to the next stop."],
    lookFor: {
      label: "Inside, with a ticket",
      items: [
        { id: "ag-1", text: "The large exhibition volumes.", themes: ["scale"] },
        { id: "ag-2", text: "The upper-level viewing areas.", themes: ["separation"] },
        { id: "ag-3", text: "The intimate subsidiary rooms.", themes: ["scale"] },
      ],
    },
    rules: { closedDays: [1] },
    sources: [{ label: "What's on and tickets", url: "https://www.barbican.org.uk/whats-on/art-design" }],
    practical: [
      "You need an exhibition ticket to get in. The gallery is closed on Mondays.",
      "Allow another hour if you intend to properly explore the exhibition as well.",
    ],
  },
  {
    id: "sculpture-court",
    part: 3,
    title: "Sculpture Court and Frobisher Crescent",
    tagline: "The great crescent",
    duration: "15 min",
    plan: 285,
    coords: [51.52035, -0.09355],
    access: "outdoor",
    getThere: ["From <strong>Level 3</strong> (go up one floor if you skipped the gallery), follow signs towards the <strong>Sculpture Court</strong>."],
    onArrival: ["Stand in the open court and look back at the enormous semicircular sweep of <strong>Frobisher Crescent</strong>."],
    lookFor: {
      label: "Notice",
      items: [
        { id: "sc-1", text: "The disciplined repetition of the façade.", themes: ["repetition"] },
        { id: "sc-2", text: "The curvature of the building.", themes: ["geometry"] },
        { id: "sc-3", text: "The disproportionately large scale of the public space.", themes: ["scale"] },
        { id: "sc-4", text: "The contrast between its curved perimeter and the estate's predominantly rectangular forms.", themes: ["geometry"] },
      ],
    },
    context: ["The court sits directly above the Concert Hall."],
    practical: ["The court is being renewed (reopening planned for 2030), so check for temporary access restrictions."],
    sources: [{ label: "Sculpture Court project", url: "https://www.barbican.org.uk/sculpture-court-project" }],
  },
  {
    id: "conservatory",
    part: 3,
    title: "Barbican Conservatory",
    tagline: "Tropical gardens",
    duration: "30–45 min",
    plan: 300,
    coords: [51.51988, -0.09263],
    access: "booking",
    closure: {
      from: "2027-01-04",
      label: "Closed for renovation",
      outlook: "It's expected to reopen around 2030, but no date is confirmed.",
    },
    highlight: "Arguably the most extraordinary interior in the entire complex.",
    getThere: ["Enter from <strong>Level 3</strong>."],
    onArrival: ["Explore all the internal paths and upper walkways that are open on the day."],
    context: [
      "The Conservatory sits on top of the Theatre's fly tower, the tall structure above the stage. Building the Conservatory here hid a bulky concrete stump that was thought unattractive for residents of Cromwell Tower.",
    ],
    lookFor: {
      label: "Look for",
      items: [
        { id: "co-1", text: "The massive concrete theatre fly tower around which the Conservatory was built.", themes: ["scale", "texture"] },
        { id: "co-2", text: "Tropical plants climbing and softening the structure.", themes: ["landscape"] },
        { id: "co-3", text: "Elevated planted walkways.", themes: ["separation", "landscape"] },
        { id: "co-4", text: "The glass roof and changing natural light.", themes: ["texture"] },
        { id: "co-5", text: "The interplay between dense vegetation and monumental architecture.", themes: ["landscape", "scale"] },
      ],
    },
    practical: [
      "Admission is free, but it opens only on selected dates. Booking is recommended; a limited number of day tickets are released online from 9:30am on opening days.",
      "It closes for renovation from 4 January 2027, so check for remaining dates before you go.",
    ],
    rules: { note: "Selected dates only. Check before you go." },
    sources: [{ label: "Dates and tickets", url: "https://www.barbican.org.uk/conservatory" }],
  },

  // ───────────────────────── Part IV ─────────────────────────
  {
    id: "speed-house",
    part: 4,
    title: "Speed House and the eastern highwalks",
    tagline: "Eastern perimeter",
    duration: "15 min",
    plan: 340,
    coords: [51.51958, -0.09134],
    grid: "D7",
    access: "outdoor",
    getThere: [
      "Return towards <strong>Gilbert Bridge</strong> and follow the public highwalks <strong>beneath Speed House</strong> towards Silk Street.",
    ],
    onArrival: ["Look back across Speed Garden, without entering the private garden itself."],
    lookFor: {
      label: "Notice how",
      items: [
        { id: "sp-1", text: "Entire residential blocks are lifted above pedestrian routes.", themes: ["separation", "scale"] },
        { id: "sp-2", text: "Balconies and planting create a layered façade.", themes: ["repetition", "landscape"] },
        { id: "sp-3", text: "Large buildings are made permeable through openings and passageways.", themes: ["separation"] },
      ],
    },
    context: [
      "Speed House, opened in 1969, was the first building completed on the estate. The last, Shakespeare Tower, followed in 1976.",
      "The Corporation originally let every flat at commercial rents. Since the 1980s, Right to Buy has made nearly all of them privately owned.",
    ],
    nearby: [{ title: "Speed House Garden", text: "Residents and their guests only." }],
  },
  {
    id: "silk-street",
    part: 4,
    title: "Guildhall School and Silk Street",
    tagline: "The understated entrance",
    duration: "10 min",
    plan: 350,
    coords: [51.5204, -0.0918],
    grid: "E6",
    access: "outdoor",
    getThere: ["Continue down to <strong>street level</strong> near Silk Street."],
    onArrival: ["Walk along Silk Street, passing the <strong>Guildhall School of Music &amp; Drama</strong> and the Barbican Centre's main street-level entrance."],
    lookFor: {
      label: "Compare",
      items: [
        { id: "ss-1", text: "The deliberately understated main entrance, against the enormous cultural complex concealed behind it.", themes: ["scale"] },
      ],
    },
    practical: [
      "The Guildhall School is not generally open for unrestricted exploration, but public concerts and theatrical performances are a way to visit its performance spaces.",
    ],
    nearby: [{ title: "Guildhall School performance spaces", text: "Public event ticket." }],
  },
  {
    id: "london-wall-place",
    part: 4,
    title: "London Wall Place",
    tagline: "Southern perspective",
    duration: "15–20 min",
    plan: 360,
    coords: [51.51775, -0.09207],
    access: "outdoor",
    getThere: ["Continue south towards <strong>Fore Street</strong> and the London Wall Place development."],
    onArrival: ["Explore its public landscaping and elevated walkways, where open, looking back towards the Barbican."],
    lookFor: {
      label: "Compare",
      items: [
        { id: "lw-1", text: "A final medium-distance view back to the Barbican.", themes: ["scale"] },
        { id: "lw-2", text: "The original Barbican highwalks against this contemporary attempt at a multi-level pedestrian environment.", themes: ["separation"] },
      ],
    },
  },
];

export const finish = {
  getThere: ["Walk west along <strong>London Wall</strong> to <strong>Aldersgate Street</strong>, then turn north and follow it up to Barbican station."],
  extensions: {
    intro: "If you want to extend the tour beyond the immediate neighbourhood:",
    items: [
      { name: "St Paul's Cathedral upper galleries", distance: "1 km", text: "Elevated view across the surrounding City.", coords: [51.51381, -0.09841] },
      { name: "Waterloo Bridge", distance: "2.5 km", text: "Wider City skyline context.", coords: [51.50866, -0.11689] },
      { name: "Parliament Hill", distance: "6 km", text: "The Barbican within the broader London skyline.", coords: [51.55943, -0.16003] },
    ],
    outro: "These are supplementary viewpoints; modern office towers can obscure parts of the estate. Charterhouse Square, the estate perimeter and Gilbert Bridge are more rewarding if the Barbican itself is your subject.",
  },
};
