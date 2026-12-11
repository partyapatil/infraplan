// Single source of truth for the Projects & Clients page.
// Coordinates: WGS 84 (EPSG:4326). lat = Y, lng = X.
//
// types: any of "physical" | "mathematical" | "cfd".
// Filled ONLY where the brochure states it. Empty [] = not tagged yet (TODO: fill in).
// client: from brochure slide 5. null = not in the brochure (TODO: fill in).

export const STUDY_TYPES = {
  physical: { label: "Physical model", color: "#2563eb" },
  mathematical: { label: "Mathematical model", color: "#059669" },
  cfd: { label: "CFD", color: "#d97706" },
  untagged: { label: "Study type not tagged", color: "#64748b" },
};

// Client -> client's own country (slide 5 groups by client country,
// which can differ from the project country, e.g. Song Da 5 JSC is Vietnamese
// but Nam-E-Moun is in Laos).
export const CLIENTS = {
  "Greenko": "India",
  "Sikkim Urja": "India",
  "Tata Power": "India",
  "JSW Energy": "India",
  "Om Infra": "India",
  "Megha Engineering": "India",
  "PES Engineers": "India",
  "Patel Engineering": "India",
  "Afcons Infrastructure": "India",
  "RVR Projects": "India",
  "AD Hydro": "India",
  "Mandakini Jal Urja": "India",
  "SNC-Lavalin Engineering India": "India",
  "Ayesa India": "India",
  "Laxmi Civil Engineering Services": "India",
  "NASA Hydro Power": "Nepal",
  "Blue Energy": "Nepal",
  "Ta Dam Energy Consulting": "Laos",
  "Song Da 5 JSC": "Vietnam",
  "Meinhardt": "Singapore",
  "Struijk Group": "Georgia",
};

export const PROJECTS = [
  { id: 1,  name: "Dagachhu HEP",                   country: "Bhutan",  lat: 27.032286, lng: 89.887930, client: "SNC-Lavalin Engineering India", types: [] },
  { id: 2,  name: "Super Trishuli HPP",             country: "Nepal",   lat: 27.871176, lng: 84.610176, client: "Blue Energy", types: [] },
  { id: 3,  name: "Nam-E-Moun HPP (site 1)",        country: "Laos",    lat: 15.440556, lng: 107.015556, client: "Song Da 5 JSC", types: [] },
  { id: 4,  name: "Allain Duhangan HPP",            country: "India", state: "Himachal Pradesh", lat: 32.225159, lng: 77.198841, client: "AD Hydro", types: [] },
  { id: 5,  name: "Phata Byung HEP",                country: "India", state: "Uttarakhand",      lat: 30.577677, lng: 79.038727, client: "Mandakini Jal Urja", types: [] },
  { id: 6,  name: "Nam-E-Moun HPP (site 2)",        country: "Laos",    lat: 15.555278, lng: 107.026667, client: "Song Da 5 JSC", types: [] },
  { id: 7,  name: "Chorokhi River Mouth",           country: "Georgia", lat: 41.599761, lng: 41.581028, client: "Struijk Group", types: ["mathematical"] },
  { id: 8,  name: "Pakal Dul HPP",                  country: "India", state: "Jammu & Kashmir",  lat: 33.347095, lng: 75.786397, client: "PES Engineers", types: ["physical"] },
  { id: 9,  name: "Nagalwadi LIS Pump Sump",        country: "India", state: "Madhya Pradesh",   lat: 22.144483, lng: 78.716813, client: "Laxmi Civil Engineering Services", types: ["cfd"] },
  { id: 10, name: "Haliyal Pump Sump",              country: "India", state: "Karnataka",        lat: 15.341214, lng: 74.761210, client: "Laxmi Civil Engineering Services", types: [] },
  { id: 11, name: "Nam-Ngao HPP",                   country: "Laos",    lat: 20.399321, lng: 100.431216, client: "Ta Dam Energy Consulting", types: [] },
  { id: 12, name: "Annaram Barrage (Kaleshwaram)",  country: "India", state: "Telangana",        lat: 18.763572, lng: 79.824019, client: "Afcons Infrastructure", types: [] },
  { id: 13, name: "Baggi HEP",                      country: "India", state: "Himachal Pradesh", lat: 31.577694, lng: 76.963951, client: null, types: ["mathematical"] },
  { id: 14, name: "Nam Beng HPP",                   country: "Laos",    lat: 19.945841, lng: 101.240597, client: null, types: [] },
  { id: 15, name: "Nam Ngiep 2C HPP",               country: "Laos",    lat: 19.198115, lng: 103.367360, client: "Ta Dam Energy Consulting", types: [] },
  { id: 16, name: "Diversion Canal, Xekong River",  country: "Laos",    lat: 15.732967, lng: 106.762935, client: "Ta Dam Energy Consulting", types: ["mathematical"] },
  { id: 17, name: "Nam Houng 1 HPP",                country: "Laos",    lat: 19.189793, lng: 101.806108, client: "Ta Dam Energy Consulting", types: [] },
  { id: 18, name: "Vijayanagar PSP",                country: "India", state: "Karnataka",        lat: 15.166532, lng: 76.649001, client: "JSW Energy", types: ["mathematical"] },
  { id: 19, name: "Pinnapuram PSP",                 country: "India", state: "Andhra Pradesh",   lat: 15.600142, lng: 78.257762, client: "Greenko", types: [] },
  { id: 20, name: "Ganjem, Usgao",                  country: "India", state: "Goa",              lat: 15.468864, lng: 74.092883, client: "Laxmi Civil Engineering Services", types: ["mathematical"] },
  { id: 21, name: "Ratle HEP",                      country: "India", state: "Jammu & Kashmir",  lat: 33.181782, lng: 75.805270, client: "Megha Engineering", types: ["physical", "cfd"] },
  { id: 22, name: "Lapchi Khola",                   country: "Nepal",   lat: 28.044627, lng: 86.171295, client: "NASA Hydro Power", types: [] },
  { id: 23, name: "Kameng HEP",                     country: "India", state: "Arunachal Pradesh",lat: 27.165757, lng: 92.682394, client: null, types: ["mathematical"] },
  { id: 24, name: "Saundatti Lower Reservoir",      country: "India", state: "Karnataka",        lat: 15.846270, lng: 75.006848, client: "Greenko", types: [] },
  { id: 25, name: "Saundatti Upper Reservoir",      country: "India", state: "Karnataka",        lat: 15.856047, lng: 75.005416, client: "Greenko", types: [] },
  { id: 26, name: "Pak Ngum",                       country: "Laos",    lat: 18.167034, lng: 103.049267, client: null, types: [] },
  { id: 27, name: "Shongtong Karcham HEP",          country: "India", state: "Himachal Pradesh", lat: 31.539181, lng: 78.280070, client: "Patel Engineering", types: ["cfd"] },
  { id: 28, name: "MP30 Gandhisagar PSP",           country: "India", state: "Madhya Pradesh",   lat: 24.516458, lng: 75.523211, client: "Greenko", types: ["physical", "cfd"] },
  { id: 29, name: "Teesta III HEP",                 country: "India", state: "Sikkim",           lat: 27.598759, lng: 88.649637, client: "Sikkim Urja", types: ["physical", "mathematical"] },
  { id: 30, name: "Demwe HEP",                      country: "India", state: "Arunachal Pradesh",lat: 27.878958, lng: 96.372127, client: "Greenko", types: ["physical", "cfd"] },
  { id: 31, name: "Kwar HEP",                       country: "India", state: "Jammu & Kashmir",  lat: 33.350278, lng: 75.894167, client: "Om Infra", types: ["physical"] },
  { id: 32, name: "Bhivpuri PSP",                   country: "India", state: "Maharashtra",      lat: 18.938511, lng: 73.467530, client: "Tata Power", types: [] },
  { id: 33, name: "Bhavali PSP",                    country: "India", state: "Maharashtra",      lat: 19.597876, lng: 73.588020, client: "JSW Energy", types: [] },
  { id: 34, name: "Boras Barrage",                  country: "India", state: "Madhya Pradesh",   lat: 23.016947, lng: 78.553118, client: "RVR Projects", types: [] },
  { id: 35, name: "Song Dam",                       country: "India", state: "Uttarakhand",      lat: 30.302129, lng: 78.188260, client: "Ayesa India", types: ["cfd"] },
  { id: 36, name: "Musi River Front",               country: "India", state: "Telangana",        lat: 17.371262, lng: 78.412194, client: "Meinhardt", types: ["mathematical"] },
];

export const primaryType = (p) => p.types[0] || "untagged";