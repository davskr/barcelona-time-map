// Barcelona 5-Zone Time-Layered Cartographic Data, Area Types & 3D Illustrative Landmarks
// Coordinates are real WGS84 [lat, lng] so the 2D/3D Illustrative Map and
// Live Street Map share one exact geographic source of truth.

export const BCN_CENTER = [41.3945, 2.1635];

export const HOME_LOCATION = {
  id: 'home-la-pau',
  name: 'Home · La Pau',
  shortLabel: 'Home (La Pau)',
  metro: 'Metro L2 · L4',
  neighborhood: 'Sant Martí / La Verneda',
  lat: 41.4234,
  lng: 2.2051,
  elevation: 4,
  note: 'Direct L4 Yellow straight to Poblenou, Bogatell, Ciutadella & Born; Direct L2 Purple straight to Sagrada Família, Passeig de Gràcia, Sant Antoni & Paral·lel (Montjuïc).'
};

export const SEASONS = {
  winter: {
    id: 'winter',
    label: 'Winter',
    sunrise: 8.2,   // 08:12
    sunset: 17.5,   // 17:30
    duskEnd: 18.1,
    bunkersClose: 17.5,
    note: 'Daylight fades around 5:30 PM — elevation & unlit trails drop off the workweek evening map.'
  },
  summer: {
    id: 'summer',
    label: 'Summer',
    sunrise: 6.3,   // 06:18
    sunset: 21.35,  // 21:21
    duskEnd: 22.0,
    bunkersClose: 19.5,
    note: 'Long daylight until ~9:20 PM unlocks after-work ridge walks in Zone D and extended evening beach loops.'
  }
};

export const PRESETS = [
  {
    id: 'workweek-evening',
    label: 'Workweek Evening',
    shortLabel: 'Weeknight',
    timeRange: '18:00–22:00',
    dayType: 'workweek',
    hour: 19.0,
    summary: 'Live in A (outer boardwalk), C (low-decision village dinners & errands), and B (deliberate plans). Leave D off the map in winter.'
  },
  {
    id: 'weekend-morning',
    label: 'Weekend Morning',
    shortLabel: 'Wknd AM',
    timeRange: '07:30–11:30',
    dayType: 'weekend',
    hour: 8.5,
    summary: 'Claim the highest-value open space while it is quiet — D for ridge hikes, A for empty waterfront miles, or E for calm park loops.'
  },
  {
    id: 'weekend-midday',
    label: 'Weekend Midday',
    shortLabel: 'Wknd Midday',
    timeRange: '11:30–17:00',
    dayType: 'weekend',
    hour: 13.5,
    summary: 'Dodge peak coast and downtown congestion by shifting into E (shaded hillside gardens), C (unhurried neighborhood lunches), or D viewpoints before closing.'
  },
  {
    id: 'weekend-evening',
    label: 'Weekend Evening',
    shortLabel: 'Wknd PM',
    timeRange: '17:30+',
    dayType: 'weekend',
    hour: 19.5,
    summary: 'Drop back into C for relaxed square-side dinners or B when you intentionally want urban energy.'
  }
];

// ================= AREA TYPES (Parks, Shopping, Dining, Tourist, Culture, Active) =================
export const AREA_TYPES = [
  {
    id: 'parks',
    label: 'Parks',
    fullLabel: 'Parks & Gardens',
    color: '#10b981',
    bgSoft: 'rgba(16, 185, 129, 0.24)',
    icon: 'park',
    description: 'Hillside gardens, pine buffers, and restorative urban green pockets.'
  },
  {
    id: 'dining',
    label: 'Dining',
    fullLabel: 'Dining & Plazas',
    color: '#f59e0b',
    bgSoft: 'rgba(245, 158, 11, 0.24)',
    icon: 'dining',
    description: 'Square-side tapas, neighborhood bistros, vermouth terraces, and wine bars.'
  },
  {
    id: 'coffee',
    label: 'Coffee',
    fullLabel: 'Specialty Coffee & Bakeries',
    color: '#b45309',
    bgSoft: 'rgba(180, 83, 9, 0.24)',
    icon: 'coffee',
    description: 'Third-wave micro-roasters, pour-over bars, sunlit café terraces, and artisan sourdough bakeries.'
  },
  {
    id: 'shopping',
    label: 'Shopping',
    fullLabel: 'Shopping & Boulevards',
    color: '#ec4899',
    bgSoft: 'rgba(236, 72, 153, 0.22)',
    icon: 'shopping',
    description: 'Flagship boulevards, independent Born/Gràcia boutiques, and design markets.'
  },
  {
    id: 'tourist',
    label: 'Tourist',
    fullLabel: 'Tourist & Iconic Sights',
    color: '#ef4444',
    bgSoft: 'rgba(239, 68, 68, 0.22)',
    icon: 'tourist',
    description: 'High-draw monuments and visitor corridors — time these early or dodge at peak midday.'
  },
  {
    id: 'culture',
    label: 'Culture',
    fullLabel: 'Culture & Museums',
    color: '#8b5cf6',
    bgSoft: 'rgba(139, 92, 246, 0.22)',
    icon: 'culture',
    description: 'Contemporary museums, modernist halls, galleries, and evening cultural venues.'
  },
  {
    id: 'active',
    label: 'Active',
    fullLabel: 'Waterfront & Trails',
    color: '#06b6d4',
    bgSoft: 'rgba(6, 182, 212, 0.24)',
    icon: 'active',
    description: 'Uninterrupted running promenades, coastal miles, and ridge hiking paths.'
  }
];

// Illustrative Activity Cluster Zones (highlighted visually on the map)
export const AREA_DISTRICTS = [
  {
    id: 'dist-shopping-pg',
    type: 'shopping',
    name: 'Passeig de Gràcia & Rambla Catalunya',
    clusterLabel: 'Shopping Boulevard',
    labelPos: [41.3925, 2.1635],
    note: 'Flagship shopping & Modernisme promenade',
    elevation: 4,
    polygon: [
      [41.3865, 2.1670], [41.3965, 2.1560], [41.3982, 2.1592], [41.3885, 2.1715]
    ]
  },
  {
    id: 'dist-shopping-angel',
    type: 'shopping',
    name: 'Portal de l’Àngel & Plaça Catalunya',
    clusterLabel: 'Retail Core',
    labelPos: [41.3858, 2.1725],
    note: 'High-density pedestrian retail core',
    elevation: 3,
    polygon: [
      [41.3832, 2.1710], [41.3878, 2.1678], [41.3888, 2.1735], [41.3840, 2.1765]
    ]
  },
  {
    id: 'dist-shopping-diagonal',
    type: 'shopping',
    name: 'Avinguda Diagonal / L’Illa',
    clusterLabel: 'Uptown Shopping',
    labelPos: [41.3912, 2.1382],
    note: 'Uptown shopping boulevard',
    elevation: 6,
    polygon: [
      [41.3880, 2.1310], [41.3915, 2.1300], [41.3945, 2.1455], [41.3908, 2.1465]
    ]
  },
  {
    id: 'dist-dining-gracia',
    type: 'dining',
    name: 'Gràcia Plaza Dining Cluster',
    clusterLabel: 'Gràcia Plazas',
    labelPos: [41.4038, 2.1568],
    note: 'Plaça del Sol, Virreina & Carrer Verdi tables',
    elevation: 7,
    polygon: [
      [41.4005, 2.1525], [41.4068, 2.1520], [41.4072, 2.1615], [41.4005, 2.1620]
    ]
  },
  {
    id: 'dist-dining-sant-antoni',
    type: 'dining',
    name: 'Sant Antoni & Carrer Parlament',
    clusterLabel: 'Vermouth & Tapas',
    labelPos: [41.3776, 2.1612],
    note: 'Vermouth terraces & neighborhood bistros',
    elevation: 4,
    polygon: [
      [41.3748, 2.1575], [41.3802, 2.1570], [41.3805, 2.1650], [41.3752, 2.1655]
    ]
  },
  {
    id: 'dist-dining-born',
    type: 'dining',
    name: 'El Born Wine & Tapas Quarter',
    clusterLabel: 'Born Nightlife',
    labelPos: [41.3844, 2.1826],
    note: 'Evening bars, restaurants & artisan boutiques',
    elevation: 3,
    polygon: [
      [41.3822, 2.1795], [41.3868, 2.1795], [41.3865, 2.1858], [41.3818, 2.1855]
    ]
  },
  {
    id: 'dist-dining-poblenou',
    type: 'dining',
    name: 'Rambla del Poblenou Tables',
    clusterLabel: 'Poblenou Dining',
    labelPos: [41.4020, 2.2005],
    note: 'Relaxed post-beach dining spine — close to La Pau!',
    elevation: 2,
    polygon: [
      [41.3982, 2.1985], [41.4048, 2.1955], [41.4060, 2.2015], [41.3992, 2.2045]
    ]
  },
  {
    id: 'dist-tourist-sagrada',
    type: 'tourist',
    name: 'Sagrada Família District',
    clusterLabel: 'Sagrada Core',
    labelPos: [41.4036, 2.1744],
    note: 'Peak visitor draw 10:00–18:00',
    elevation: 6,
    polygon: [
      [41.4012, 2.1705], [41.4062, 2.1705], [41.4062, 2.1782], [41.4012, 2.1782]
    ]
  },
  {
    id: 'dist-tourist-ramblas',
    type: 'tourist',
    name: 'Las Ramblas & Barri Gòtic Core',
    clusterLabel: 'Old Town Tourist',
    labelPos: [41.3810, 2.1752],
    note: 'Heavy midday tourist flow; calmer after dusk',
    elevation: 3,
    polygon: [
      [41.3770, 2.1720], [41.3845, 2.1695], [41.3852, 2.1785], [41.3782, 2.1805]
    ]
  },
  {
    id: 'dist-tourist-barceloneta',
    type: 'tourist',
    name: 'Barceloneta Beach Core',
    clusterLabel: 'Beach Tourist Core',
    labelPos: [41.3782, 2.1908],
    note: 'Quiet at sunrise; flips crowded by noon on weekends',
    elevation: 1,
    polygon: [
      [41.3740, 2.1875], [41.3815, 2.1875], [41.3835, 2.1955], [41.3750, 2.1925]
    ]
  },
  {
    id: 'dist-culture-montjuic',
    type: 'culture',
    name: 'Montjuïc Museum Mile (MNAC & Miró)',
    clusterLabel: 'Museum Mile',
    labelPos: [41.3688, 2.1558],
    note: 'Hillside museums, pavilions & amphitheater',
    elevation: 18,
    polygon: [
      [41.3665, 2.1505], [41.3712, 2.1510], [41.3710, 2.1615], [41.3662, 2.1610]
    ]
  },
  {
    id: 'dist-culture-raval',
    type: 'culture',
    name: 'Raval Cultural Hub (MACBA / CCCB)',
    clusterLabel: 'Raval Arts',
    labelPos: [41.3828, 2.1670],
    note: 'Contemporary art, galleries & evening energy',
    elevation: 3,
    polygon: [
      [41.3802, 2.1642], [41.3855, 2.1642], [41.3855, 2.1700], [41.3802, 2.1700]
    ]
  },
  {
    id: 'dist-park-montjuic',
    type: 'parks',
    name: 'Montjuïc Botanical & Laribal Gardens',
    clusterLabel: 'Hillside Gardens',
    labelPos: [41.3635, 2.1605],
    note: 'Terraced cypress shade & viewpoints',
    elevation: 22,
    polygon: [
      [41.3585, 2.1520], [41.3675, 2.1515], [41.3685, 2.1685], [41.3595, 2.1670]
    ]
  },
  {
    id: 'dist-park-ciutadella',
    type: 'parks',
    name: 'Parc de la Ciutadella',
    clusterLabel: 'Ciutadella Park',
    labelPos: [41.3880, 2.1872],
    note: 'Central botanical loop & lit perimeter walks',
    elevation: 2,
    polygon: [
      [41.3848, 2.1838], [41.3896, 2.1834], [41.3912, 2.1894], [41.3864, 2.1916]
    ]
  },
  {
    id: 'dist-park-guell',
    type: 'parks',
    name: 'Park Güell & Guinardó Forest',
    clusterLabel: 'Upper Pine Parks',
    labelPos: [41.4150, 2.1595],
    note: 'Elevated pine woodland linking C & D',
    elevation: 24,
    polygon: [
      [41.4115, 2.1495], [41.4182, 2.1515], [41.4190, 2.1705], [41.4125, 2.1695]
    ]
  },
  {
    id: 'dist-active-boardwalk',
    type: 'active',
    name: 'Outer Boardwalk (Bogatell → Fòrum)',
    clusterLabel: 'Boardwalk Run Corridor',
    labelPos: [41.4015, 2.2145],
    note: 'Flat, lit waterfront running & walking — super close to La Pau!',
    elevation: 1,
    polygon: [
      [41.3875, 2.1985], [41.3910, 2.1955], [41.4135, 2.2220], [41.4105, 2.2275]
    ]
  },
  {
    id: 'dist-active-aigues',
    type: 'active',
    name: 'Carretera de les Aigües Ridge Trail',
    clusterLabel: 'Ridge Hike Corridor',
    labelPos: [41.4185, 2.1180],
    note: '9km panoramic dirt balcony along Collserola',
    elevation: 38,
    polygon: [
      [41.4045, 2.0990], [41.4095, 2.0965], [41.4335, 2.1380], [41.4280, 2.1425]
    ]
  },
  {
    id: 'dist-coffee-poblenou',
    type: 'coffee',
    name: 'Poblenou Roastery Belt (Nomad & Espai Joliu)',
    clusterLabel: 'Poblenou Coffee Belt',
    labelPos: [41.3992, 2.1965],
    note: 'Warehouse micro-roasters & plant-filled cafés — 13 min L4 from La Pau',
    elevation: 4,
    polygon: [
      [41.3955, 2.1920], [41.4025, 2.1925], [41.4028, 2.2020], [41.3960, 2.2015]
    ]
  },
  {
    id: 'dist-coffee-born',
    type: 'coffee',
    name: 'El Born & Gòtic Espresso Quarter',
    clusterLabel: 'Born Coffee Quarter',
    labelPos: [41.3860, 2.1785],
    note: 'Nomad Coffee Lab, Cafès El Magnífico, Satan’s & Hofmann pastries',
    elevation: 5,
    polygon: [
      [41.3818, 2.1740], [41.3895, 2.1755], [41.3890, 2.1830], [41.3815, 2.1820]
    ]
  },
  {
    id: 'dist-coffee-gracia',
    type: 'coffee',
    name: 'Gràcia & Sant Antoni Micro-Roasters',
    clusterLabel: 'Gràcia Coffee Pocket',
    labelPos: [41.4025, 2.1575],
    note: 'SlowMov, Syra Flagship, Origo Bakery & calm sunlit plaza mornings',
    elevation: 10,
    polygon: [
      [41.3995, 2.1525], [41.4058, 2.1535], [41.4055, 2.1620], [41.3995, 2.1610]
    ]
  }
];

// ================= 3D ILLUSTRATIVE LANDMARKS =================
export const LANDMARKS_3D = [
  {
    id: 'lm-sagrada',
    name: 'Sagrada Família',
    type: 'sagrada',
    areaType: 'tourist',
    lat: 41.4036,
    lng: 2.1744,
    baseZ: 6,
    height: 46,
    color: '#d9a066'
  },
  {
    id: 'lm-glories',
    name: 'Torre Glòries',
    type: 'glories',
    areaType: 'culture',
    lat: 41.4035,
    lng: 2.1894,
    baseZ: 4,
    height: 40,
    color: '#5b8fb9'
  },
  {
    id: 'lm-hotel-w',
    name: 'Hotel W (Vela)',
    type: 'hotelW',
    areaType: 'active',
    lat: 41.3684,
    lng: 2.1902,
    baseZ: 1,
    height: 36,
    color: '#93c5fd'
  },
  {
    id: 'lm-tibidabo',
    name: 'Tibidabo Temple & Tower',
    type: 'tibidabo',
    areaType: 'tourist',
    lat: 41.4225,
    lng: 2.1188,
    baseZ: 92,
    height: 48,
    color: '#e2d9c8'
  },
  {
    id: 'lm-montjuic-castle',
    name: 'Castell de Montjuïc',
    type: 'castle',
    areaType: 'parks',
    lat: 41.3633,
    lng: 2.1651,
    baseZ: 56,
    height: 18,
    color: '#c9b497'
  },
  {
    id: 'lm-mnac',
    name: 'MNAC Palace',
    type: 'mnac',
    areaType: 'culture',
    lat: 41.3687,
    lng: 2.1536,
    baseZ: 38,
    height: 22,
    color: '#dfd3be'
  },
  {
    id: 'lm-arc-triomf',
    name: 'Arc de Triomf',
    type: 'arc',
    areaType: 'parks',
    lat: 41.3911,
    lng: 2.1806,
    baseZ: 3,
    height: 16,
    color: '#c76d53'
  },
  {
    id: 'lm-columbus',
    name: 'Mirador de Colom',
    type: 'column',
    areaType: 'tourist',
    lat: 41.3758,
    lng: 2.1777,
    baseZ: 2,
    height: 24,
    color: '#b89b72'
  },
  {
    id: 'lm-bunkers',
    name: 'Bunkers Crest',
    type: 'bunkers',
    areaType: 'tourist',
    lat: 41.4191,
    lng: 2.1617,
    baseZ: 48,
    height: 14,
    color: '#a3a39b'
  },
  {
    id: 'lm-twin-towers',
    name: 'Port Olímpic Towers',
    type: 'twins',
    areaType: 'active',
    lat: 41.3873,
    lng: 2.1965,
    baseZ: 2,
    height: 44,
    color: '#93c5fd'
  },
  {
    id: 'lm-calatrava',
    name: 'Torre Calatrava',
    type: 'calatrava',
    areaType: 'culture',
    lat: 41.3642,
    lng: 2.1506,
    baseZ: 44,
    height: 34,
    color: '#f8fafc'
  },
  {
    id: 'lm-cathedral',
    name: 'Barcelona Cathedral',
    type: 'cathedral',
    areaType: 'tourist',
    lat: 41.3840,
    lng: 2.1762,
    baseZ: 4,
    height: 28,
    color: '#d8c5a8'
  },
  {
    id: 'lm-forum-pergola',
    name: 'Fòrum Solar Pergola',
    type: 'forum',
    areaType: 'active',
    lat: 41.4112,
    lng: 2.2248,
    baseZ: 2,
    height: 18,
    color: '#38bdf8'
  },
  {
    id: 'lm-espanya',
    name: 'Plaça Espanya Towers',
    type: 'espanya',
    areaType: 'culture',
    lat: 41.3750,
    lng: 2.1492,
    baseZ: 4,
    height: 22,
    color: '#c97a5b'
  },
  {
    id: 'lm-camp-nou',
    name: 'Spotify Camp Nou',
    type: 'stadium',
    areaType: 'tourist',
    lat: 41.3809,
    lng: 2.1228,
    baseZ: 6,
    height: 14,
    color: '#94a3b8'
  },
  {
    id: 'lm-estadi-olimpic',
    name: 'Estadi Olímpic',
    type: 'olympic',
    areaType: 'culture',
    lat: 41.3647,
    lng: 2.1556,
    baseZ: 42,
    height: 12,
    color: '#d6c7b2'
  },
  {
    id: 'lm-casa-batllo',
    name: 'Casa Batlló',
    type: 'casabatllo',
    areaType: 'tourist',
    lat: 41.3917,
    lng: 2.1649,
    baseZ: 5,
    height: 16,
    color: '#38bdf8'
  },
  {
    id: 'lm-pedrera',
    name: 'La Pedrera',
    type: 'pedrera',
    areaType: 'tourist',
    lat: 41.3954,
    lng: 2.1619,
    baseZ: 6,
    height: 16,
    color: '#e5dccb'
  },
  {
    id: 'lm-sant-antoni',
    name: 'Mercat de Sant Antoni',
    type: 'santantoni',
    areaType: 'dining',
    lat: 41.3789,
    lng: 2.1617,
    baseZ: 4,
    height: 13,
    color: '#c97856'
  },
  {
    id: 'lm-sant-pau',
    name: 'Hospital de Sant Pau',
    type: 'santpau',
    areaType: 'culture',
    lat: 41.4117,
    lng: 2.1744,
    baseZ: 9,
    height: 20,
    color: '#d97757'
  },
  {
    id: 'lm-collserola-tower',
    name: 'Torre de Collserola',
    type: 'collserolaTower',
    areaType: 'active',
    lat: 41.4173,
    lng: 2.1142,
    baseZ: 88,
    height: 54,
    color: '#e2e8f0'
  },
  {
    id: 'lm-pl-catalunya',
    name: 'Plaça de Catalunya',
    type: 'plCatalunya',
    areaType: 'shopping',
    lat: 41.3870,
    lng: 2.1700,
    baseZ: 3,
    height: 8,
    color: '#cbd5e1'
  },
  {
    id: 'lm-santa-maria',
    name: 'Santa Maria del Mar',
    type: 'santamaria',
    areaType: 'culture',
    lat: 41.3839,
    lng: 2.1821,
    baseZ: 3,
    height: 24,
    color: '#d4b896'
  },
  {
    id: 'lm-palau-musica',
    name: 'Palau de la Música',
    type: 'palauMusica',
    areaType: 'culture',
    lat: 41.3876,
    lng: 2.1753,
    baseZ: 3,
    height: 18,
    color: '#c95c48'
  },
  {
    id: 'lm-macba',
    name: 'MACBA Museum',
    type: 'macba',
    areaType: 'culture',
    lat: 41.3832,
    lng: 2.1669,
    baseZ: 3,
    height: 15,
    color: '#f8fafc'
  },
  {
    id: 'lm-boqueria',
    name: 'Mercat de la Boqueria',
    type: 'boqueria',
    areaType: 'dining',
    lat: 41.3816,
    lng: 2.1716,
    baseZ: 3,
    height: 11,
    color: '#38bdf8'
  },
  {
    id: 'lm-arenas',
    name: 'Las Arenas Dome',
    type: 'arenas',
    areaType: 'shopping',
    lat: 41.3763,
    lng: 2.1494,
    baseZ: 4,
    height: 16,
    color: '#d97757'
  },
  {
    id: 'lm-encants',
    name: 'Mercat dels Encants',
    type: 'encants',
    areaType: 'shopping',
    lat: 41.4012,
    lng: 2.1862,
    baseZ: 4,
    height: 14,
    color: '#f59e0b'
  },
  {
    id: 'lm-cascada',
    name: 'Ciutadella Cascada',
    type: 'cascada',
    areaType: 'parks',
    lat: 41.3899,
    lng: 2.1868,
    baseZ: 3,
    height: 15,
    color: '#eab308'
  },
  {
    id: 'lm-peix',
    name: 'Peix Olímpic (Gehry)',
    type: 'peix',
    areaType: 'active',
    lat: 41.3859,
    lng: 2.1973,
    baseZ: 2,
    height: 16,
    color: '#f59e0b'
  },
  {
    id: 'lm-teleferic',
    name: 'Port Vell Cable Car',
    type: 'teleferic',
    areaType: 'tourist',
    lat: 41.3733,
    lng: 2.1883,
    baseZ: 2,
    height: 32,
    color: '#ef4444'
  }
];

// Key Metro Stations (revealed progressively as you zoom in!)
export const METRO_STATIONS = [
  { name: 'La Pau', lines: ['L2', 'L4'], lat: 41.4234, lng: 2.2051 },
  { name: 'Poblenou', lines: ['L4'], lat: 41.4042, lng: 2.2016 },
  { name: 'Bogatell', lines: ['L4'], lat: 41.3945, lng: 2.1912 },
  { name: 'El Maresme | Fòrum', lines: ['L4'], lat: 41.4118, lng: 2.2175 },
  { name: 'Clot', lines: ['L1', 'L2'], lat: 41.4098, lng: 2.1872 },
  { name: 'Sagrada Família', lines: ['L2', 'L5'], lat: 41.4039, lng: 2.1744 },
  { name: 'Glòries', lines: ['L1'], lat: 41.4033, lng: 2.1875 },
  { name: 'Ciutadella', lines: ['L4'], lat: 41.3885, lng: 2.1924 },
  { name: 'Barceloneta', lines: ['L4'], lat: 41.3822, lng: 2.1856 },
  { name: 'Jaume I', lines: ['L4'], lat: 41.3842, lng: 2.1786 },
  { name: 'Passeig de Gràcia', lines: ['L2', 'L3', 'L4'], lat: 41.3916, lng: 2.1649 },
  { name: 'Catalunya', lines: ['L1', 'L3'], lat: 41.3870, lng: 2.1700 },
  { name: 'Sant Antoni', lines: ['L2'], lat: 41.3792, lng: 2.1636 },
  { name: 'Paral·lel', lines: ['L2', 'L3'], lat: 41.3750, lng: 2.1686 },
  { name: 'Espanya', lines: ['L1', 'L3'], lat: 41.3752, lng: 2.1492 },
  { name: 'Fontana', lines: ['L3'], lat: 41.4021, lng: 2.1528 },
  { name: 'Joanic', lines: ['L4'], lat: 41.4055, lng: 2.1628 },
  { name: 'Alfons X', lines: ['L4'], lat: 41.4116, lng: 2.1656 },
  { name: 'Sarrià', lines: ['FGC'], lat: 41.3985, lng: 2.1255 },
  { name: 'Peu del Funicular', lines: ['FGC'], lat: 41.4056, lng: 2.1112 }
];

export const ZONES = [
  {
    id: 'A',
    code: 'Zone A',
    name: 'Coastline',
    subtitle: 'Barceloneta → Forum Strip',
    bandLabel: 'Bottom Strip · Horizontal Decompression Corridor',
    color: '#0d9488',
    colorLight: '#2dd4bf',
    colorSoft: 'rgba(13, 148, 136, 0.22)',
    colorBorder: '#14b8a6',
    elevation: 1,
    coreThesis: 'Your bottom strip works as a horizontal decompression corridor, but its usability flips sharply depending on the clock.',
    bestWindows: [
      { label: 'Weekend Morning', detail: '07:30–11:00 · Empty waterfront miles' },
      { label: 'Workweek Evening', detail: '18:00–21:00 · Outer boardwalk runs & walks' }
    ],
    avoidWindows: 'Weekend midday (11:30–16:30) — heavy tourist & beach congestion near Barceloneta.',
    labelAnchor: [41.385, 2.212],
    polygons: [
      [
        [41.3675, 2.1865],
        [41.3755, 2.1895],
        [41.3835, 2.1965],
        [41.3895, 2.2030],
        [41.3965, 2.2125],
        [41.4045, 2.2215],
        [41.4125, 2.2285],
        [41.4165, 2.2230],
        [41.4085, 2.2130],
        [41.4005, 2.2040],
        [41.3925, 2.1955],
        [41.3860, 2.1895],
        [41.3785, 2.1835],
        [41.3720, 2.1795],
        [41.3685, 2.1820]
      ]
    ]
  },
  {
    id: 'B',
    code: 'Zone B',
    name: 'Downtown',
    subtitle: 'Eixample, Ciutat Vella & El Born',
    bandLabel: 'Central Strip · Density, Commerce & Structured Plans',
    color: '#d95d39',
    colorLight: '#fb923c',
    colorSoft: 'rgba(217, 93, 57, 0.20)',
    colorBorder: '#ea580c',
    elevation: 4,
    coreThesis: 'Your central strip is engineered for density, commerce, and structured evening plans rather than passive recovery.',
    bestWindows: [
      { label: 'Workweek Evening', detail: '18:30–22:30 · Deliberate plans, culture & dining' },
      { label: 'Weekend Evening', detail: '18:30–23:30 · Intentional urban energy' }
    ],
    avoidWindows: 'Weekend midday (12:00–17:00) — peak shopping & tourist saturation along Ramblas, Gòtic & Passeig de Gràcia.',
    labelAnchor: [41.3860, 2.1640],
    polygons: [
      [
        [41.3755, 2.1670],
        [41.3775, 2.1815],
        [41.3845, 2.1860],
        [41.3930, 2.1825],
        [41.3995, 2.1740],
        [41.4005, 2.1590],
        [41.3935, 2.1505],
        [41.3845, 2.1535],
        [41.3790, 2.1610]
      ]
    ]
  },
  {
    id: 'C',
    code: 'Zone C',
    name: 'Villages',
    subtitle: 'Gràcia, Sant Antoni, Poblenou, Sarrià & Sants',
    bandLabel: 'Middle Band · Overlapping Habit Pockets',
    color: '#d97706',
    colorLight: '#fbbf24',
    colorSoft: 'rgba(217, 119, 6, 0.22)',
    colorBorder: '#f59e0b',
    elevation: 6,
    coreThesis: 'The overlapping pockets inside your middle band are where repeat habits replace tourist novelty.',
    bestWindows: [
      { label: 'Workweek Evening', detail: '18:00–22:00 · Low-decision village dinners & errands' },
      { label: 'Weekend Midday', detail: '12:00–16:30 · Unhurried neighborhood lunches' },
      { label: 'Weekend Evening', detail: '18:00–22:30 · Relaxed square-side dinners' }
    ],
    avoidWindows: 'Rarely unusable — consistently low friction all week, though late weekend nights peak around main Gràcia plazas.',
    labelAnchor: [41.4075, 2.1460],
    polygons: [
      // Vila de Gràcia
      [
        [41.3985, 2.1510],
        [41.4045, 2.1480],
        [41.4105, 2.1535],
        [41.4095, 2.1645],
        [41.4020, 2.1675],
        [41.3975, 2.1610]
      ],
      // Sant Antoni & Poble-sec
      [
        [41.3715, 2.1545],
        [41.3785, 2.1510],
        [41.3835, 2.1585],
        [41.3805, 2.1665],
        [41.3735, 2.1695],
        [41.3705, 2.1620]
      ],
      // Poblenou & Clot
      [
        [41.3965, 2.1930],
        [41.4040, 2.1895],
        [41.4110, 2.1985],
        [41.4075, 2.2105],
        [41.3985, 2.2070],
        [41.3945, 2.2000]
      ],
      // Sarrià & Sant Gervasi
      [
        [41.3935, 2.1180],
        [41.4025, 2.1155],
        [41.4065, 2.1265],
        [41.4015, 2.1370],
        [41.3940, 2.1350],
        [41.3910, 2.1260]
      ],
      // Sants
      [
        [41.3710, 2.1280],
        [41.3790, 2.1260],
        [41.3825, 2.1380],
        [41.3780, 2.1455],
        [41.3715, 2.1425]
      ],
      // El Clot & Camp de l'Arpa (right next to La Pau!)
      [
        [41.4055, 2.1815],
        [41.4125, 2.1810],
        [41.4150, 2.1920],
        [41.4085, 2.1945],
        [41.4045, 2.1885]
      ],
      // La Verneda / Sant Martí (Home · La Pau village band)
      [
        [41.4165, 2.1975],
        [41.4245, 2.1965],
        [41.4285, 2.2085],
        [41.4220, 2.2145],
        [41.4155, 2.2075]
      ],
      // Les Corts
      [
        [41.3825, 2.1255],
        [41.3905, 2.1245],
        [41.3920, 2.1375],
        [41.3840, 2.1385]
      ],
      // Horta Old Village
      [
        [41.4265, 2.1555],
        [41.4345, 2.1560],
        [41.4345, 2.1665],
        [41.4265, 2.1660]
      ]
    ]
  },
  {
    id: 'D',
    code: 'Zone D',
    name: 'High Ground',
    subtitle: 'Collserola, Carretera de les Aigües, Tibidabo & Bunkers',
    bandLabel: 'Top Band · Elevation, Trails & Perspective',
    color: '#6366f1',
    colorLight: '#818cf8',
    colorSoft: 'rgba(99, 102, 241, 0.22)',
    colorBorder: '#818cf8',
    elevation: 44,
    coreThesis: 'Your top band provides elevation and perspective, but winter darkness and operating hours make it almost exclusively a weekend daytime zone outside of summer.',
    bestWindows: [
      { label: 'Weekend Morning', detail: '07:30–11:30 · Crisp ridge hikes & empty trails' },
      { label: 'Weekend Midday', detail: '11:30–17:00 · Viewpoints before 5:00–6:00 PM closures' }
    ],
    avoidWindows: 'Workweek evenings in winter — drops off the usable map after ~5:30 PM dusk due to unlit trails and closing hours.',
    labelAnchor: [41.4305, 2.1370],
    polygons: [
      // Collserola / Carretera de les Aigües / Tibidabo ridge band
      [
        [41.3980, 2.0920],
        [41.4125, 2.0985],
        [41.4260, 2.1110],
        [41.4345, 2.1270],
        [41.4395, 2.1460],
        [41.4410, 2.1640],
        [41.4310, 2.1700],
        [41.4235, 2.1550],
        [41.4190, 2.1380],
        [41.4110, 2.1210],
        [41.4025, 2.1060]
      ],
      // Turó de la Rovira / Bunkers crest
      [
        [41.4160, 2.1560],
        [41.4220, 2.1585],
        [41.4225, 2.1660],
        [41.4170, 2.1670],
        [41.4145, 2.1610]
      ],
      // Turó de la Creueta del Coll
      [
        [41.4175, 2.1415],
        [41.4230, 2.1425],
        [41.4235, 2.1495],
        [41.4180, 2.1490]
      ]
    ]
  },
  {
    id: 'E',
    code: 'Zone E',
    name: 'Parks',
    subtitle: 'Montjuïc, Ciutadella, Park Güell & Guinardó',
    bandLabel: 'Vertical Green Spine · Restorative Middle Ground',
    color: '#059669',
    colorLight: '#34d399',
    colorSoft: 'rgba(5, 150, 105, 0.24)',
    colorBorder: '#10b981',
    elevation: 22,
    coreThesis: 'Your vertical green zone acts as the middle ground—more restorative than downtown, with far less transit friction than the upper ridge.',
    bestWindows: [
      { label: 'Weekend Morning', detail: '07:30–11:30 · Calm park loops & morning light' },
      { label: 'Weekend Midday', detail: '11:30–17:00 · Shaded hillside gardens away from crowds' }
    ],
    avoidWindows: 'After dark in winter — interior hillside gardens close; stick to lit perimeters (Ciutadella edge, Miramar promenade).',
    labelAnchor: [41.3610, 2.1540],
    polygons: [
      // Montjuïc hillside gardens & park massif
      [
        [41.3565, 2.1465],
        [41.3665, 2.1445],
        [41.3715, 2.1535],
        [41.3705, 2.1665],
        [41.3645, 2.1725],
        [41.3570, 2.1665],
        [41.3545, 2.1560]
      ],
      // Parc de la Ciutadella
      [
        [41.3845, 2.1835],
        [41.3895, 2.1830],
        [41.3915, 2.1895],
        [41.3865, 2.1920]
      ],
      // Park Güell & Guinardó green corridor
      [
        [41.4110, 2.1485],
        [41.4165, 2.1495],
        [41.4195, 2.1570],
        [41.4195, 2.1715],
        [41.4135, 2.1720],
        [41.4115, 2.1610]
      ],
      // Turó Park
      [
        [41.3925, 2.1380],
        [41.3965, 2.1390],
        [41.3960, 2.1435],
        [41.3920, 2.1425]
      ],
      // Parc de Diagonal Mar (close to La Pau!)
      [
        [41.4075, 2.2105],
        [41.4125, 2.2100],
        [41.4140, 2.2180],
        [41.4085, 2.2190]
      ],
      // Parc del Laberint d'Horta
      [
        [41.4365, 2.1425],
        [41.4425, 2.1435],
        [41.4420, 2.1510],
        [41.4360, 2.1500]
      ],
      // Jardins de Pedralbes & Cervantes Rose Garden
      [
        [41.3845, 2.1095],
        [41.3905, 2.1085],
        [41.3915, 2.1195],
        [41.3855, 2.1205]
      ]
    ]
  }
];

export const SPOTS = [
  // Zone A — Coastline
  {
    id: 'bogatell-promenade',
    zone: 'A',
    areaType: 'active',
    name: 'Bogatell & Nova Icària Boardwalk',
    lat: 41.3948,
    lng: 2.2068,
    elevation: 2,
    tag: 'Outer Decompression',
    bestTime: { dayType: 'workweek', hour: 19.0 },
    bestLabel: 'Workweek Evenings & Early AM',
    litAtNight: true,
    crowdSensitive: true,
    vibe: 'Wide, lit seaside running & walking strip with far less friction than inner Barceloneta.',
    tip: 'Ideal after 6:00 PM on weeknights: steady ocean breeze, smooth pavement, zero decision fatigue.'
  },
  {
    id: 'barceloneta-w',
    zone: 'A',
    areaType: 'tourist',
    name: 'Barceloneta Promenade & Hotel W',
    lat: 41.3752,
    lng: 2.1912,
    elevation: 2,
    tag: 'Sunrise Miles / Noon Crowds',
    bestTime: { dayType: 'weekend', hour: 8.0 },
    bestLabel: 'Weekend 07:30–10:30',
    litAtNight: true,
    crowdSensitive: true,
    vibe: 'Iconic open horizon that belongs to runners and swimmers at dawn, then flips to peak tourist flow by noon.',
    tip: 'Claim this stretch before 10:30 AM on weekends, or bypass outward toward Mar Bella at midday.'
  },
  {
    id: 'mar-bella-forum',
    zone: 'A',
    areaType: 'active',
    name: 'Mar Bella → Fòrum Esplanade',
    lat: 41.4065,
    lng: 2.2205,
    elevation: 2,
    tag: 'Open Horizon',
    bestTime: { dayType: 'workweek', hour: 18.5 },
    bestLabel: 'Weeknights & Quiet Mornings',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Expansive outer waterfront where the city opens up — reliable space even when central beaches pack in.',
    tip: 'Pair an outer boardwalk walk with a quick turn inland up Rambla del Poblenou (Zone C) for dinner.'
  },
  {
    id: 'port-vell',
    zone: 'A',
    areaType: 'tourist',
    name: 'Port Vell & Moll de la Fusta',
    lat: 41.3788,
    lng: 2.1825,
    elevation: 2,
    tag: 'Harbor Promenade',
    bestTime: { dayType: 'workweek', hour: 20.0 },
    bestLabel: 'Lit Evening Stroll',
    litAtNight: true,
    crowdSensitive: true,
    vibe: 'Harbor promenade bridging Downtown (B) to the outer coastline corridor (A).',
    tip: 'Works well as a post-dinner evening loop when hills and parks have gone dark.'
  },

  // Zone B — Downtown
  {
    id: 'el-born',
    zone: 'B',
    areaType: 'dining',
    name: 'El Born & Passeig del Born',
    lat: 41.3845,
    lng: 2.1828,
    elevation: 5,
    tag: 'Wine Bars & Boutiques',
    bestTime: { dayType: 'weekend', hour: 20.0 },
    bestLabel: 'Fri–Sun Evenings',
    litAtNight: true,
    crowdSensitive: true,
    vibe: 'Structured cocktail bars, independent design shops, and late kitchens built for deliberate nights out.',
    tip: 'Skip Saturday afternoon crush; arrive after 7:30 PM with a specific dinner or bar anchor.'
  },
  {
    id: 'enric-granados',
    zone: 'B',
    areaType: 'dining',
    name: 'Carrer d’Enric Granados (Eixample)',
    lat: 41.3912,
    lng: 2.1592,
    elevation: 6,
    tag: 'Structured Dining',
    bestTime: { dayType: 'workweek', hour: 20.0 },
    bestLabel: 'Workweek Evenings',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Semi-pedestrian Eixample spine with crisp lighting, reliable restaurants, and calm geometry.',
    tip: 'Great weekday evening meeting ground when you want downtown polish without Old Town chaos.'
  },
  {
    id: 'passeig-de-gracia',
    zone: 'B',
    areaType: 'shopping',
    name: 'Passeig de Gràcia & Rambla Catalunya',
    lat: 41.3935,
    lng: 2.1648,
    elevation: 6,
    tag: 'Flagship Shopping',
    bestTime: { dayType: 'workweek', hour: 18.5 },
    bestLabel: 'Weeknight Shopping & Architecture',
    litAtNight: true,
    crowdSensitive: true,
    vibe: 'Grand Modernisme boulevard packed with flagship retail, Gaudí facades, and brisk city pace.',
    tip: 'Best treated as a targeted weeknight errand or early morning architecture walk rather than a Saturday noon stroll.'
  },
  {
    id: 'portal-angel',
    zone: 'B',
    areaType: 'shopping',
    name: 'Portal de l’Àngel & Plaça Catalunya',
    lat: 41.3858,
    lng: 2.1726,
    elevation: 5,
    tag: 'High-Street Retail',
    bestTime: { dayType: 'workweek', hour: 18.0 },
    bestLabel: 'Weekday Errands',
    litAtNight: true,
    crowdSensitive: true,
    vibe: 'Pedestrian retail artery linking Eixample and the Gothic Quarter — highest foot traffic in the city.',
    tip: 'Hit this efficiently on weekday late afternoons; bypass completely on weekend middays.'
  },
  {
    id: 'sagrada-familia',
    zone: 'B',
    areaType: 'tourist',
    name: 'Sagrada Família Quarter',
    lat: 41.4036,
    lng: 2.1744,
    elevation: 8,
    tag: 'Iconic Landmark',
    bestTime: { dayType: 'weekend', hour: 8.5 },
    bestLabel: 'Before 09:30 AM or Dusk Glow',
    litAtNight: true,
    crowdSensitive: true,
    vibe: 'Barcelona’s unmistakable architectural crown — serene in early morning golden light, intensely crowded midday.',
    tip: 'View the Nativity facade from Plaça de Gaudí right after sunrise or illuminated after sunset.'
  },
  {
    id: 'gotic-raval',
    zone: 'B',
    areaType: 'culture',
    name: 'Raval Cultural Core (MACBA & CCCB)',
    lat: 41.3832,
    lng: 2.1672,
    elevation: 5,
    tag: 'Museums & Urban Energy',
    bestTime: { dayType: 'weekend', hour: 20.5 },
    bestLabel: 'Evening Culture & Exhibitions',
    litAtNight: true,
    crowdSensitive: true,
    vibe: 'Contemporary art museums, independent bookshops, and vibrant evening plaza energy.',
    tip: 'Step in after dusk when tour groups clear and neighborhood theaters, cinemas, and galleries wake up.'
  },

  // Zone C — Villages
  {
    id: 'gracia-plazas',
    zone: 'C',
    areaType: 'dining',
    name: 'Vila de Gràcia (Virreina & Sol)',
    lat: 41.4038,
    lng: 2.1572,
    elevation: 9,
    tag: 'Square-Side Dining',
    bestTime: { dayType: 'weekend', hour: 19.5 },
    bestLabel: 'Weeknight & Weekend Plazas',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Interconnected pedestrian squares where repeat cafés, indie cinemas, and low-decision dinners live.',
    tip: 'Your default anchor when you want warm atmosphere without committing to downtown density.'
  },
  {
    id: 'gracia-verdi',
    zone: 'C',
    areaType: 'shopping',
    name: 'Carrer de Verdi & Astúries',
    lat: 41.4055,
    lng: 2.1545,
    elevation: 10,
    tag: 'Indie Boutiques',
    bestTime: { dayType: 'weekend', hour: 12.0 },
    bestLabel: 'Midday Village Browsing',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Local designers, vinyl shops, independent bookstores, and Cine Verdi without mall friction.',
    tip: 'Pairs effortlessly with a midday plaza lunch while Passeig de Gràcia hits peak saturation.'
  },
  {
    id: 'sant-antoni',
    zone: 'C',
    areaType: 'dining',
    name: 'Sant Antoni & Carrer Parlament',
    lat: 41.3778,
    lng: 2.1618,
    elevation: 5,
    tag: 'Vermouth & Bistros',
    bestTime: { dayType: 'weekend', hour: 13.5 },
    bestLabel: 'Weekend Midday & Weeknights',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Sunlit chamfered corners, vermouth terraces, and easy neighborhood groceries and bakeries.',
    tip: 'Ideal midday refuge on weekends while Barceloneta and Passeig de Gràcia hit peak crowd waves.'
  },
  {
    id: 'poblenou-rambla',
    zone: 'C',
    areaType: 'dining',
    name: 'Rambla del Poblenou',
    lat: 41.4018,
    lng: 2.2015,
    elevation: 4,
    tag: 'Coastal Village Dining',
    bestTime: { dayType: 'workweek', hour: 19.5 },
    bestLabel: 'Post-Boardwalk Dinners',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Tree-lined village spine with neighborhood tables just minutes from the Bogatell boardwalk.',
    tip: 'Seamless Zone A → Zone C pairing: finish a 6:30 PM coast walk, sit down for an effortless dinner.'
  },
  {
    id: 'sarria-village',
    zone: 'C',
    areaType: 'shopping',
    name: 'Old Sarrià (Major de Sarrià)',
    lat: 41.3992,
    lng: 2.1218,
    elevation: 14,
    tag: 'Village Shops & Bakeries',
    bestTime: { dayType: 'weekend', hour: 12.5 },
    bestLabel: 'Post-Hike Weekend Lunch',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Quiet former hillside town with artisanal bakeries, small boutiques, and zero tourist novelty.',
    tip: 'Natural landing pad after a weekend morning Collserola ridge hike via Peu del Funicular.'
  },
  {
    id: 'poble-sec',
    zone: 'C',
    areaType: 'dining',
    name: 'Poble-sec & Plaça del Sortidor',
    lat: 41.3728,
    lng: 2.1625,
    elevation: 7,
    tag: 'Foothill Tapas',
    bestTime: { dayType: 'weekend', hour: 18.5 },
    bestLabel: 'Post-Montjuïc Evenings',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Intimate foothill neighborhood tucked directly below Montjuïc’s green slopes.',
    tip: 'Drop straight down from Zone E hillside gardens into Plaça del Sortidor as twilight hits.'
  },
  {
    id: 'sants-osca',
    zone: 'C',
    areaType: 'dining',
    name: 'Sants & Plaça d’Osca',
    lat: 41.3755,
    lng: 2.1365,
    elevation: 6,
    tag: 'Local Square',
    bestTime: { dayType: 'workweek', hour: 19.5 },
    bestLabel: 'Unfiltered Local Evenings',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Grounded neighborhood square built entirely around everyday local rhythm and errands.',
    tip: 'Reliable weeknight reset with zero tourist markup or crowd spikes.'
  },

  // Zone D — High Ground
  {
    id: 'carretera-aigues',
    zone: 'D',
    areaType: 'active',
    name: 'Carretera de les Aigües',
    lat: 41.4165,
    lng: 2.1155,
    elevation: 44,
    tag: 'Panoramic Ridge Trail',
    bestTime: { dayType: 'weekend', hour: 8.5 },
    bestLabel: 'Weekend Morning (Daylight)',
    litAtNight: false,
    crowdSensitive: false,
    vibe: '9 km panoramic dirt balcony wrapping Collserola above the whole city grid and sea.',
    tip: 'Unlit after sunset — peak magic at 8:00–10:30 AM on weekends, off the map on winter weeknights.'
  },
  {
    id: 'tibidabo-vallvidrera',
    zone: 'D',
    areaType: 'tourist',
    name: 'Tibidabo & Vallvidrera Crest',
    lat: 41.4225,
    lng: 2.1188,
    elevation: 54,
    tag: '512m Summit Landmark',
    bestTime: { dayType: 'weekend', hour: 9.5 },
    bestLabel: 'Weekend 08:00–15:30',
    litAtNight: false,
    crowdSensitive: true,
    vibe: 'Maximum elevation and long-range Mediterranean perspective via FGC + funicular.',
    tip: 'Requires transit buffer and daylight — reserve for weekend mornings or bright winter middays.'
  },
  {
    id: 'bunkers-carmel',
    zone: 'D',
    areaType: 'tourist',
    name: 'Bunkers del Carmel (Turó de la Rovira)',
    lat: 41.4191,
    lng: 2.1617,
    elevation: 38,
    tag: '360° Viewpoint',
    bestTime: { dayType: 'weekend', hour: 15.0 },
    bestLabel: 'Midday Before Closing Gate',
    litAtNight: false,
    crowdSensitive: true,
    vibe: 'Sweeping 360° city panorama — now gated early (17:30 in winter, 19:30 in summer).',
    tip: 'Visit in the crisp weekend morning or early afternoon window well before the 5:30 PM winter gate.'
  },
  {
    id: 'collserola-trails',
    zone: 'D',
    areaType: 'active',
    name: 'Collserola / Sant Pere Màrtir',
    lat: 41.4045,
    lng: 2.0995,
    elevation: 46,
    tag: 'Pine Forest Trails',
    bestTime: { dayType: 'weekend', hour: 9.0 },
    bestLabel: 'Weekend Morning Hikes',
    litAtNight: false,
    crowdSensitive: false,
    vibe: 'True pine-forest trail network with steep climbs and total acoustic break from the grid.',
    tip: 'Strictly a daylight zone outside summer; pair the descent with lunch in Sarrià (Zone C).'
  },

  // Zone E — Parks
  {
    id: 'montjuic-gardens',
    zone: 'E',
    areaType: 'parks',
    name: 'Montjuïc Gardens (Laribal & Brossa)',
    lat: 41.3672,
    lng: 2.1615,
    elevation: 26,
    tag: 'Shaded Sanctuary',
    bestTime: { dayType: 'weekend', hour: 14.0 },
    bestLabel: 'Weekend Midday Escape',
    litAtNight: false,
    perimeterLit: true,
    crowdSensitive: false,
    vibe: 'Terraced cypress stairs, fountains, and botanical shade right above downtown without mountain transit friction.',
    tip: 'Unbeatable weekend midday refuge while the coast and downtown peak — exit before interior gates lock at dusk.'
  },
  {
    id: 'mnac-miro',
    zone: 'E',
    areaType: 'culture',
    name: 'MNAC & Fundació Joan Miró',
    lat: 41.3687,
    lng: 2.1536,
    elevation: 22,
    tag: 'Hillside Museums',
    bestTime: { dayType: 'weekend', hour: 13.0 },
    bestLabel: 'Weekend Midday Culture',
    litAtNight: false,
    perimeterLit: true,
    crowdSensitive: false,
    vibe: 'World-class art palaces set inside Montjuïc’s green terraces with sweeping overlooks back toward Tibidabo.',
    tip: 'Ideal midday weekend culture anchor — pair with Laribal Gardens and drop into Poble-sec for evening.'
  },
  {
    id: 'ciutadella-park',
    zone: 'E',
    areaType: 'parks',
    name: 'Parc de la Ciutadella',
    lat: 41.3881,
    lng: 2.1869,
    elevation: 3,
    tag: 'Calm Morning Loop',
    bestTime: { dayType: 'weekend', hour: 8.5 },
    bestLabel: 'Weekend AM / Lit Perimeter PM',
    litAtNight: false,
    perimeterLit: true,
    crowdSensitive: true,
    vibe: 'Flat, restorative central green anchor bridging Born (B) and the Vila Olímpica coastline (A).',
    tip: 'Serene for morning runs; on winter evenings, use the lit outer Passeig de Pujades & Picasso perimeters.'
  },
  {
    id: 'park-guell-buffer',
    zone: 'E',
    areaType: 'parks',
    name: 'Park Güell Perimeter & Tres Creus',
    lat: 41.4145,
    lng: 2.1527,
    elevation: 26,
    tag: 'Upper Green Buffer',
    bestTime: { dayType: 'weekend', hour: 9.0 },
    bestLabel: 'Early Morning / Shaded Midday',
    litAtNight: false,
    perimeterLit: false,
    crowdSensitive: true,
    vibe: 'Elevated woodland rim sitting directly between Gràcia (C) and the Carmel ridge (D).',
    tip: 'Stick to the free forest trails around the perimeter early in the morning to skip monument queues.'
  },
  {
    id: 'parc-guinardo',
    zone: 'E',
    areaType: 'parks',
    name: 'Parc del Guinardó',
    lat: 41.4165,
    lng: 2.1678,
    elevation: 24,
    tag: 'Hillside Green Spine',
    bestTime: { dayType: 'weekend', hour: 13.0 },
    bestLabel: 'Weekend Midday Walks',
    litAtNight: false,
    perimeterLit: true,
    crowdSensitive: false,
    vibe: 'Quiet pine terraces climbing gently from city streets toward the Bunkers crest.',
    tip: 'Far calmer than Park Güell — bridges urban errands and high-ground views in 15 minutes.'
  },
  {
    id: 'turo-park',
    zone: 'E',
    areaType: 'parks',
    name: 'Turó Park',
    lat: 41.3945,
    lng: 2.1407,
    elevation: 9,
    tag: 'Pocket Recovery',
    bestTime: { dayType: 'weekend', hour: 11.0 },
    bestLabel: 'Morning Coffee & Reading',
    litAtNight: false,
    perimeterLit: true,
    crowdSensitive: false,
    vibe: 'Compact, elegant shaded garden loop tucked into the upper-middle band.',
    tip: 'Low-friction green reset when you only have 45 minutes between errands.'
  },
  // Additional Detailed Neighborhood & Park Anchors
  {
    id: 'diagonal-mar-park',
    zone: 'E',
    areaType: 'parks',
    name: 'Parc de Diagonal Mar',
    lat: 41.4106,
    lng: 2.2144,
    elevation: 3,
    tag: 'Near La Pau Green Loop',
    bestTime: { dayType: 'workweek', hour: 18.0 },
    bestLabel: 'Quick After-Work Walk from La Pau',
    litAtNight: false,
    perimeterLit: true,
    crowdSensitive: false,
    vibe: 'Modern lakeside hills, sculptural pergolas, and sea breeze minutes from La Pau & Fòrum.',
    tip: 'Your fastest green decompression loop from La Pau — connects straight to Mar Bella boardwalk.'
  },
  {
    id: 'el-clot-square',
    zone: 'C',
    areaType: 'dining',
    name: 'El Clot Market & Plaça del Mercat',
    lat: 41.4090,
    lng: 2.1885,
    elevation: 5,
    tag: 'Neighboring Village',
    bestTime: { dayType: 'workweek', hour: 19.5 },
    bestLabel: 'Easy Weeknights (2 Stops L2)',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Warm local village pocket with pedestrian terraces, historic market hall, and zero tourist buzz.',
    tip: 'Only 2 metro stops on L2 from La Pau — effortless weeknight tapas and errands.'
  },
  {
    id: 'poblenou-22a',
    zone: 'C',
    areaType: 'culture',
    name: 'Poblenou 22@ & Disseny Hub',
    lat: 41.4024,
    lng: 2.1890,
    elevation: 5,
    tag: 'Design & Creative Quarter',
    bestTime: { dayType: 'weekend', hour: 12.0 },
    bestLabel: 'Design Museums & Coffee Roasters',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Converted factories, specialty coffee roasters, Palo Alto creative studios, and Disseny Hub by Torre Glòries.',
    tip: 'Super accessible from La Pau via L4/L2 — great weekend midday culture without Old Town crowds.'
  },
  {
    id: 'port-olimpic',
    zone: 'A',
    areaType: 'active',
    name: 'Port Olímpic & Twin Towers',
    lat: 41.3873,
    lng: 2.1965,
    elevation: 2,
    tag: 'Refreshed Marina Promenade',
    bestTime: { dayType: 'weekend', hour: 9.0 },
    bestLabel: 'Morning Sea Walk & Sunset',
    litAtNight: true,
    crowdSensitive: true,
    vibe: 'Newly revitalized waterfront promenade framed by Hotel Arts and Torre Mapfre.',
    tip: 'Clean midpoint connecting Barceloneta and the quieter Bogatell stretch.'
  },
  {
    id: 'cathedral-gotic',
    zone: 'B',
    areaType: 'tourist',
    name: 'Barcelona Cathedral & Plaça del Rei',
    lat: 41.3840,
    lng: 2.1762,
    elevation: 5,
    tag: 'Gothic Crown',
    bestTime: { dayType: 'weekend', hour: 8.5 },
    bestLabel: 'Early Morning or Lit Evening',
    litAtNight: true,
    crowdSensitive: true,
    vibe: 'Soaring Gothic spires and Roman stonework — magical in dawn quiet or warm night uplighting.',
    tip: 'Direct L4 from La Pau to Jaume I; skip noon crowds and stroll through after 7:30 PM.'
  },
  {
    id: 'placa-espanya',
    zone: 'B',
    areaType: 'shopping',
    name: 'Plaça Espanya & Arenas Terrace',
    lat: 41.3750,
    lng: 2.1492,
    elevation: 5,
    tag: 'Gateway & 360° Roof',
    bestTime: { dayType: 'workweek', hour: 18.5 },
    bestLabel: 'Sunset Roof & Montjuïc Entry',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Venetian towers, converted bullring shopping dome, and grand steps climbing toward MNAC.',
    tip: 'Ride the outside elevator to the Arenas roof for an easy sunset sweep toward Montjuïc.'
  },
  {
    id: 'laberint-horta',
    zone: 'E',
    areaType: 'parks',
    name: 'Parc del Laberint d’Horta',
    lat: 41.4392,
    lng: 2.1462,
    elevation: 34,
    tag: 'Historic Cypress Maze',
    bestTime: { dayType: 'weekend', hour: 11.0 },
    bestLabel: 'Weekend Morning / Midday',
    litAtNight: false,
    perimeterLit: false,
    crowdSensitive: false,
    vibe: 'Barcelona’s oldest neoclassical garden tucked against Collserola with a real cypress hedge maze.',
    tip: 'Pair with lunch in old Horta village right below it; closes before dusk.'
  },
  {
    id: 'pedralbes-gardens',
    zone: 'E',
    areaType: 'parks',
    name: 'Pedralbes & Cervantes Rose Garden',
    lat: 41.3878,
    lng: 2.1145,
    elevation: 18,
    tag: 'Quiet Upper Gardens',
    bestTime: { dayType: 'weekend', hour: 13.0 },
    bestLabel: 'Unhurried Weekend Midday',
    litAtNight: false,
    perimeterLit: false,
    crowdSensitive: false,
    vibe: 'Serene palatial lawns, cedar shade, and thousands of rose bushes far from downtown rush.',
    tip: 'Ideal calm afternoon buffer paired with a coffee in old Sarrià.'
  },
  {
    id: 'les-corts-illa',
    zone: 'C',
    areaType: 'shopping',
    name: 'Les Corts & L’Illa Diagonal',
    lat: 41.3895,
    lng: 2.1355,
    elevation: 9,
    tag: 'Local Uptown Shopping',
    bestTime: { dayType: 'workweek', hour: 18.0 },
    bestLabel: 'Smooth Weekday Shopping',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Architectural shopping horizontal skyscraper surrounded by calm local plazas in Les Corts.',
    tip: 'Far less tourist friction than Portal de l’Àngel for practical errands and food hall stops.'
  },
  {
    id: 'creueta-coll',
    zone: 'D',
    areaType: 'active',
    name: 'Turó de la Creueta del Coll',
    lat: 41.4202,
    lng: 2.1455,
    elevation: 44,
    tag: 'Quarry Overlook & Trails',
    bestTime: { dayType: 'weekend', hour: 9.0 },
    bestLabel: 'Weekend Morning Views',
    litAtNight: false,
    crowdSensitive: false,
    vibe: 'Dramatic carved hill park with Chillida’s suspended sculpture and ridge links to Park Güell.',
    tip: 'Quieter alternative to Bunkers del Carmel with sweeping morning views across the city.'
  },
  // Expanded cross-activity spots so every Zone (A–E) has rich Tourist, Culture, Shopping, Dining & Parks options
  {
    id: 'barceloneta-seafood',
    zone: 'A',
    areaType: 'dining',
    name: 'Barceloneta Seafood & Vermut Strip',
    lat: 41.3792,
    lng: 2.1892,
    elevation: 2,
    tag: 'Waterfront Dining & Tapas',
    bestTime: { dayType: 'workweek', hour: 19.5 },
    bestLabel: 'Weeknight Sea Breeze Dinner',
    litAtNight: true,
    crowdSensitive: true,
    vibe: 'Classic fisherman’s quarter taverns, paella terraces, and casual bombas bars tucked off Passeig de Joan de Borbó.',
    tip: 'Duck two alleys inward from the main strip for authentic local plates without beachfront markups.'
  },
  {
    id: 'museu-historia-cat',
    zone: 'A',
    areaType: 'culture',
    name: 'Museu d’Història · Palau de Mar',
    lat: 41.3808,
    lng: 2.1858,
    elevation: 4,
    tag: 'Harbor Culture & Rooftop',
    bestTime: { dayType: 'weekend', hour: 11.5 },
    bestLabel: 'Late Morning Harbor Culture',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Brick 19th-century port warehouse housing Catalonia’s history museum plus a sweeping terrace overlooking Port Vell.',
    tip: 'Go up to the rooftop terrace cafe for panoramic harbor views without entering crowded beaches.'
  },
  {
    id: 'maremagnum-waterfront',
    zone: 'A',
    areaType: 'shopping',
    name: 'Port Vell & Maremagnum Pier',
    lat: 41.3746,
    lng: 2.1828,
    elevation: 2,
    tag: 'Sunday-Open Waterfront Shopping',
    bestTime: { dayType: 'weekend', hour: 17.5 },
    bestLabel: 'Golden Hour Pier Stroll',
    litAtNight: true,
    crowdSensitive: true,
    vibe: 'The only Barcelona shopping pier open on Sundays, connected by the wooden Rambla de Mar swing bridge.',
    tip: 'Best on Sunday afternoons when central retail streets are closed; combine with a Port Vell sunset walk.'
  },
  {
    id: 'palau-musica',
    zone: 'B',
    areaType: 'culture',
    name: 'Palau de la Música Catalana',
    lat: 41.3876,
    lng: 2.1753,
    elevation: 6,
    tag: 'UNESCO Modernisme Concert Hall',
    bestTime: { dayType: 'workweek', hour: 19.5 },
    bestLabel: 'Structured Evening Concert',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Domènech i Montaner’s stained-glass modernist jewel tucked on a narrow Sant Pere street.',
    tip: 'Book an evening guitar or chamber concert to experience the glowing skylight and acoustics live.'
  },
  {
    id: 'casa-vicens-gracia',
    zone: 'C',
    areaType: 'tourist',
    name: 'Casa Vicens · Gaudí in Gràcia',
    lat: 41.4035,
    lng: 2.1507,
    elevation: 10,
    tag: 'Gaudí’s First Masterpiece',
    bestTime: { dayType: 'weekend', hour: 10.0 },
    bestLabel: 'Calm Morning Architecture',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Vibrant ceramic-tiled Moorish-revival house that launched Antoni Gaudí’s career in quiet Vila de Gràcia.',
    tip: 'Far calmer than Casa Batlló or Sagrada Família — pair directly with a Gràcia plaza lunch.'
  },
  {
    id: 'parc-del-clot',
    zone: 'C',
    areaType: 'parks',
    name: 'Parc del Clot · Aqueduct Gardens',
    lat: 41.4076,
    lng: 2.1904,
    elevation: 6,
    tag: 'Neighborhood Industrial Park',
    bestTime: { dayType: 'workweek', hour: 18.0 },
    bestLabel: 'Easy After-Work Stroll',
    litAtNight: true,
    perimeterLit: true,
    crowdSensitive: false,
    vibe: 'Former 19th-century railway depot transformed into brick-archway lawns and waterfall walkways 2 stops from La Pau.',
    tip: 'Effortless 10-minute hop on L2 from La Pau for a calm green reset before dinner in El Clot.'
  },
  {
    id: 'cosmocaixa-collserola',
    zone: 'D',
    areaType: 'culture',
    name: 'CosmoCaixa · Science Museum',
    lat: 41.4130,
    lng: 2.1312,
    elevation: 28,
    tag: 'Foothills Culture & Rainforest',
    bestTime: { dayType: 'weekend', hour: 12.0 },
    bestLabel: 'Weekend Midday Discovery',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'World-class science museum built into a modernist hillside brick hall with a living flooded Amazon forest.',
    tip: 'Ideal rainy-day or hot-midday anchor right below Tibidabo and Carretera de les Aigües.'
  },
  {
    id: 'mirablau-terrace',
    zone: 'D',
    areaType: 'dining',
    name: 'Mirablau · Tibidabo Slope Terrace',
    lat: 41.4163,
    lng: 2.1322,
    elevation: 36,
    tag: 'Panoramic Hillside Drinks & Tapas',
    bestTime: { dayType: 'weekend', hour: 16.5 },
    bestLabel: 'Late Afternoon City Panorama',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Glass-walled hillside cocktail bar and tapas terrace perched halfway up Tibidabo overlooking all of Barcelona.',
    tip: 'Best post-hike reward after Carretera de les Aigües as the city lights switch on at dusk.'
  },
  {
    id: 'mirador-montjuic-castle',
    zone: 'E',
    areaType: 'tourist',
    name: 'Castell de Montjuïc & Telefèric',
    lat: 41.3636,
    lng: 2.1656,
    elevation: 54,
    tag: '360° Harbor Fortress & Cable Car',
    bestTime: { dayType: 'weekend', hour: 10.5 },
    bestLabel: 'Clear Morning Sea & City Views',
    litAtNight: false,
    perimeterLit: true,
    crowdSensitive: true,
    vibe: '17th-century hilltop fortress gazing straight down over the port, Barceloneta, and the Eixample grid.',
    tip: 'Walk up through Jardins de Mossèn Costa i Llobera cactus gardens and ride the cable car or bus down.'
  },
  {
    id: 'salts-montjuic',
    zone: 'E',
    areaType: 'dining',
    name: 'Salts Terrassa · Olympic Pool Bar',
    lat: 41.3690,
    lng: 2.1652,
    elevation: 38,
    tag: 'Skyline Poolside Terrace',
    bestTime: { dayType: 'weekend', hour: 14.0 },
    bestLabel: 'Sunny Midday Skyline Lunch',
    litAtNight: true,
    crowdSensitive: false,
    vibe: 'Unpretentious outdoor terrace perched right behind the iconic 1992 Olympic diving pool with Sagrada Família framed below.',
    tip: 'One of Barcelona’s best-value skyline aperitifs — 5 minutes from the Montjuïc Funicular top station.'
  },
  {
    id: 'anella-olimpica-loop',
    zone: 'E',
    areaType: 'active',
    name: 'Anella Olímpica · Montjuïc Loop',
    lat: 41.3642,
    lng: 2.1552,
    elevation: 42,
    tag: 'Hillside Running & Cycling',
    bestTime: { dayType: 'weekend', hour: 8.5 },
    bestLabel: 'Quiet Morning Hill Loop',
    litAtNight: true,
    perimeterLit: true,
    crowdSensitive: false,
    vibe: 'Wide traffic-calmed esplanades wrapping Estadi Olímpic, Calatrava Tower, and pine-shaded Montjuïc roads.',
    tip: 'Great gentle-grade hill run when you want elevation without trekking all the way to Collserola.'
  },
  // Dedicated Specialty Coffee & Bakery Map Hubs across Zones A–E
  {
    id: 'coffee-poblenou-roasters',
    zone: 'C',
    areaType: 'coffee',
    name: 'Poblenou Roastery Belt (Nomad & Joliu)',
    lat: 41.3988,
    lng: 2.1965,
    elevation: 4,
    tag: 'Flagship Roasters & Plant Cafés',
    bestTime: { dayType: 'weekend', hour: 9.5 },
    bestLabel: 'Morning Espresso & Pour-Over',
    litAtNight: false,
    crowdSensitive: false,
    vibe: 'Barcelona’s third-wave coffee epicenter — converted industrial lofts roasting single-origin beans steps from Poblenou.',
    tip: 'Only 14 min direct on L4 from La Pau; hit Nomad Frutas Selectas then walk 3 minutes to Espai Joliu.'
  },
  {
    id: 'coffee-born-lab',
    zone: 'B',
    areaType: 'coffee',
    name: 'El Born & Gòtic Espresso Trail',
    lat: 41.3865,
    lng: 2.1795,
    elevation: 5,
    tag: 'Iconic Specialty Coffee Alleyways',
    bestTime: { dayType: 'workweek', hour: 9.0 },
    bestLabel: 'Crisp Morning Espresso Run',
    litAtNight: false,
    crowdSensitive: true,
    vibe: 'Home to Nomad Coffee Lab, 1919 roaster Cafès El Magnífico, Satan’s Coffee Corner, and Hofmann croissants.',
    tip: 'Go before 11:00 AM to enjoy Passatge Sert and Carrer de l’Argenteria before midday foot traffic builds.'
  },
  {
    id: 'coffee-gracia-slowmov',
    zone: 'C',
    areaType: 'coffee',
    name: 'Gràcia Micro-Roasters & Origo',
    lat: 41.4027,
    lng: 2.1579,
    elevation: 11,
    tag: 'Village Micro-Roasters & Sourdough',
    bestTime: { dayType: 'weekend', hour: 10.0 },
    bestLabel: 'Slow Village Coffee Morning',
    litAtNight: false,
    crowdSensitive: false,
    vibe: 'Neighborhood specialty staples like SlowMov, Syra Flagship, and Origo sourdough bakery tucked onto calm Gràcia lanes.',
    tip: 'Grab a pour-over at SlowMov and a cardamom bun at Origo, then sit in Plaça del Diamant.'
  },
  {
    id: 'coffee-sant-antoni',
    zone: 'C',
    areaType: 'coffee',
    name: 'Carrer del Parlament · Coffee Strip',
    lat: 41.3774,
    lng: 2.1628,
    elevation: 5,
    tag: 'Sunlit Café Terraces & Brunch',
    bestTime: { dayType: 'weekend', hour: 10.5 },
    bestLabel: 'Sunny Mid-Morning Café Crawl',
    litAtNight: false,
    crowdSensitive: false,
    vibe: 'Sant Antoni’s pedestrian-friendly café boulevard anchored by Café Cometa, Federal, and Departure Coffee.',
    tip: 'Direct L2 ride from La Pau straight to Sant Antoni station — effortless weekend coffee ritual.'
  },
  {
    id: 'coffee-barceloneta-baluard',
    zone: 'A',
    areaType: 'coffee',
    name: 'Barceloneta Morning Espresso & Baluard',
    lat: 41.3796,
    lng: 2.1895,
    elevation: 2,
    tag: 'Seaside Artisan Bakery & Flat Whites',
    bestTime: { dayType: 'weekend', hour: 8.5 },
    bestLabel: 'Post-Run Beach Coffee',
    litAtNight: false,
    crowdSensitive: true,
    vibe: 'Wood-fired sourdough loaves at Baluard and breezy specialty flat whites steps from the morning sand.',
    tip: 'Pair an empty 8:00 AM Bogatell → Barceloneta run with warm Baluard pastries and espresso.'
  },
  {
    id: 'coffee-glories-threemarks',
    zone: 'C',
    areaType: 'coffee',
    name: 'Three Marks & Fort Pienc Coffee',
    lat: 41.3976,
    lng: 2.1812,
    elevation: 6,
    tag: 'Minimalist Roaster Near L2',
    bestTime: { dayType: 'workweek', hour: 9.0 },
    bestLabel: 'Fastest Specialty Coffee from La Pau',
    litAtNight: false,
    crowdSensitive: false,
    vibe: 'Two-level bright minimalist roastery pouring dialed-in espressos and light-roast filters near Glòries.',
    tip: 'One of the quickest elite specialty coffee stops from La Pau (13 min L2) with great laptop-friendly upstairs light.'
  },
  {
    id: 'coffee-montjuic-miro',
    zone: 'E',
    areaType: 'coffee',
    name: 'Montjuïc Courtyard & Ciutadella Coffee',
    lat: 41.3686,
    lng: 2.1605,
    elevation: 40,
    tag: 'Garden Courtyard Espresso',
    bestTime: { dayType: 'weekend', hour: 11.5 },
    bestLabel: 'Midday Shaded Garden Coffee',
    litAtNight: false,
    crowdSensitive: false,
    vibe: 'Quiet modernist courtyard coffee at Fundació Miró plus Brew Coffee right beside Arc de Triomf & Ciutadella.',
    tip: 'Perfect calm midday caffeine pause while dodging peak downtown crowds.'
  },
  {
    id: 'coffee-sarria-foix',
    zone: 'D',
    areaType: 'coffee',
    name: 'Upper Sarrià & Collserola Trailhead Coffee',
    lat: 41.4048,
    lng: 2.1214,
    elevation: 20,
    tag: 'Pre-Hike Espresso & Historic Pastries',
    bestTime: { dayType: 'weekend', hour: 8.5 },
    bestLabel: 'Pre-Hike Fuel Before Collserola',
    litAtNight: false,
    crowdSensitive: false,
    vibe: 'Old-world Catalan pastry houses (Foix de Sarrià) and Turris bakery fuel right below the FGC funicular to Collserola.',
    tip: 'Grab espresso & croissants here before hopping Peu del Funicular up to Carretera de les Aigües.'
  }
];

// Geographic basemap features (real lat/lng polylines/polygons)
export const GEO_BASEMAP = {
  coastline: [
    [41.300, 2.095],
    [41.325, 2.130],
    [41.344, 2.155],
    [41.351, 2.168],
    [41.358, 2.176],
    [41.366, 2.186],
    [41.371, 2.189],
    [41.375, 2.192],
    [41.383, 2.198],
    [41.388, 2.203],
    [41.395, 2.212],
    [41.403, 2.221],
    [41.412, 2.229],
    [41.422, 2.235],
    [41.434, 2.244],
    [41.460, 2.268],
    [41.490, 2.300]
  ],
  seaPolygon: [
    [41.300, 2.095],
    [41.325, 2.130],
    [41.344, 2.155],
    [41.351, 2.168],
    [41.358, 2.176],
    [41.366, 2.186],
    [41.371, 2.189],
    [41.375, 2.192],
    [41.383, 2.198],
    [41.388, 2.203],
    [41.395, 2.212],
    [41.403, 2.221],
    [41.412, 2.229],
    [41.422, 2.235],
    [41.434, 2.244],
    [41.460, 2.268],
    [41.490, 2.300],
    [41.410, 2.410],
    [41.220, 2.240],
    [41.220, 2.110]
  ],
  // Sculpted Multi-Tier 3D Terrain Relief (deep elevation stack for dramatic 3D topography!)
  terrainTiers: [
    // Collserola Foothills (tier 1)
    {
      name: 'Collserola Base',
      zBottom: 0,
      z: 16,
      kind: 'mountain',
      polygon: [
        [41.390, 2.088], [41.404, 2.102], [41.416, 2.120], [41.425, 2.142],
        [41.433, 2.166], [41.440, 2.190], [41.456, 2.174], [41.448, 2.130],
        [41.432, 2.096], [41.410, 2.076]
      ]
    },
    // Collserola Lower Slope (tier 2)
    {
      name: 'Collserola Lower',
      zBottom: 14,
      z: 34,
      kind: 'mountain',
      polygon: [
        [41.397, 2.090], [41.410, 2.102], [41.421, 2.118], [41.430, 2.138],
        [41.437, 2.162], [41.449, 2.156], [41.443, 2.126], [41.428, 2.098],
        [41.412, 2.084]
      ]
    },
    // Collserola Mid Balcony / Carretera de les Aigües (tier 3)
    {
      name: 'Collserola Mid',
      zBottom: 32,
      z: 54,
      kind: 'mountain',
      polygon: [
        [41.403, 2.093], [41.415, 2.105], [41.426, 2.120], [41.434, 2.140],
        [41.442, 2.146], [41.438, 2.122], [41.424, 2.100], [41.412, 2.088]
      ]
    },
    // Collserola High Ridge (tier 4)
    {
      name: 'Collserola Ridge',
      zBottom: 52,
      z: 74,
      kind: 'ridge',
      polygon: [
        [41.410, 2.098], [41.421, 2.110], [41.430, 2.125], [41.436, 2.139],
        [41.440, 2.131], [41.432, 2.115], [41.420, 2.101]
      ]
    },
    // Tibidabo 512m Summit Crown (tier 5)
    {
      name: 'Tibidabo Peak',
      zBottom: 72,
      z: 92,
      kind: 'peak',
      polygon: [
        [41.417, 2.110], [41.424, 2.114], [41.427, 2.123], [41.422, 2.127], [41.416, 2.119]
      ]
    },
    // Turó de la Rovira / Bunkers Hill (2 tiers)
    {
      name: 'Bunkers Base',
      zBottom: 0,
      z: 24,
      kind: 'hill',
      polygon: [
        [41.413, 2.152], [41.423, 2.155], [41.424, 2.169], [41.415, 2.170], [41.412, 2.160]
      ]
    },
    {
      name: 'Bunkers Crest',
      zBottom: 22,
      z: 46,
      kind: 'ridge',
      polygon: [
        [41.416, 2.157], [41.421, 2.159], [41.421, 2.165], [41.417, 2.166]
      ]
    },
    // Turó de la Creueta del Coll Hill
    {
      name: 'Creueta Hill',
      zBottom: 0,
      z: 36,
      kind: 'hill',
      polygon: [
        [41.417, 2.141], [41.423, 2.142], [41.423, 2.150], [41.417, 2.149]
      ]
    },
    // Montjuïc Headland (3 dramatic coastal tiers!)
    {
      name: 'Montjuïc Base',
      zBottom: 0,
      z: 18,
      kind: 'parkHill',
      polygon: [
        [41.354, 2.145], [41.367, 2.143], [41.373, 2.154], [41.371, 2.169],
        [41.363, 2.175], [41.354, 2.167], [41.352, 2.154]
      ]
    },
    {
      name: 'Montjuïc Mid',
      zBottom: 16,
      z: 38,
      kind: 'parkHill',
      polygon: [
        [41.358, 2.150], [41.367, 2.149], [41.370, 2.160], [41.365, 2.170], [41.357, 2.164]
      ]
    },
    {
      name: 'Montjuïc Summit',
      zBottom: 36,
      z: 56,
      kind: 'parkCrest',
      polygon: [
        [41.360, 2.156], [41.366, 2.156], [41.366, 2.165], [41.361, 2.167], [41.359, 2.161]
      ]
    }
  ],
  arteries: [
    {
      name: 'Avinguda Diagonal',
      major: true,
      trees: true,
      points: [
        [41.3845, 2.1040], [41.3905, 2.1320], [41.3955, 2.1555],
        [41.3995, 2.1725], [41.4035, 2.1870], [41.4075, 2.2055], [41.4115, 2.2210]
      ]
    },
    {
      name: 'Gran Via de les Corts Catalanes',
      major: true,
      trees: true,
      points: [
        [41.3680, 2.1360], [41.3755, 2.1495], [41.3855, 2.1635],
        [41.3935, 2.1745], [41.4035, 2.1870], [41.4135, 2.2015], [41.4220, 2.2145]
      ]
    },
    {
      name: 'Ronda de Dalt',
      major: false,
      points: [
        [41.3850, 2.1020], [41.3980, 2.1110], [41.4090, 2.1260],
        [41.4175, 2.1425], [41.4275, 2.1590], [41.4375, 2.1770], [41.4420, 2.1920]
      ]
    },
    {
      name: 'Ronda Litoral',
      major: false,
      points: [
        [41.3570, 2.1680], [41.3740, 2.1770], [41.3840, 2.1910],
        [41.3960, 2.2040], [41.4080, 2.2175], [41.4200, 2.2275]
      ]
    },
    {
      name: 'Avinguda Meridiana',
      major: true,
      points: [
        [41.3910, 2.1870], [41.4035, 2.1870], [41.4170, 2.1865], [41.4340, 2.1855]
      ]
    },
    {
      name: 'Passeig de Gràcia',
      major: true,
      trees: true,
      points: [
        [41.3870, 2.1700], [41.3965, 2.1590]
      ]
    },
    {
      name: 'Rambla de Catalunya',
      major: false,
      trees: true,
      points: [
        [41.3866, 2.1682], [41.3955, 2.1570]
      ]
    },
    {
      name: 'La Rambla',
      major: true,
      trees: true,
      points: [
        [41.3870, 2.1700], [41.3822, 2.1732], [41.3758, 2.1777]
      ]
    },
    {
      name: 'Via Laietana',
      major: true,
      points: [
        [41.3894, 2.1732], [41.3844, 2.1782], [41.3812, 2.1818]
      ]
    },
    {
      name: 'Passeig de Sant Joan',
      major: true,
      trees: true,
      points: [
        [41.3911, 2.1806], [41.3982, 2.1725], [41.4068, 2.1628]
      ]
    },
    {
      name: 'Rambla de Guipúscoa (La Pau)',
      major: true,
      trees: true,
      points: [
        [41.4085, 2.1895], [41.4165, 2.1982], [41.4234, 2.2051], [41.4295, 2.2125]
      ]
    },
    {
      name: 'Rambla del Poblenou',
      major: true,
      trees: true,
      points: [
        [41.4062, 2.1948], [41.4012, 2.2015], [41.3964, 2.2068]
      ]
    },
    {
      name: 'Av. Reina Maria Cristina',
      major: true,
      points: [
        [41.3750, 2.1492], [41.3714, 2.1516], [41.3687, 2.1536]
      ]
    },
    {
      name: 'Passeig de Lluís Companys',
      major: true,
      trees: true,
      points: [
        [41.3911, 2.1806], [41.3885, 2.1846]
      ]
    },
    {
      name: 'Avinguda del Paral·lel',
      major: true,
      points: [
        [41.3752, 2.1492], [41.3750, 2.1620], [41.3748, 2.1768]
      ]
    },
    {
      name: 'Carrer de Sants',
      major: true,
      points: [
        [41.3752, 2.1492], [41.3754, 2.1370], [41.3756, 2.1235]
      ]
    },
    {
      name: 'Travessera de Dalt / Gràcia',
      major: false,
      points: [
        [41.3965, 2.1345], [41.4025, 2.1475], [41.4085, 2.1595], [41.4135, 2.1745], [41.4185, 2.1870]
      ]
    },
    {
      name: 'Ronda de Sant Antoni & Sant Pere',
      major: false,
      points: [
        [41.3792, 2.1636], [41.3855, 2.1638], [41.3870, 2.1700], [41.3894, 2.1732], [41.3911, 2.1806]
      ]
    },
    {
      name: 'Carrer d’Aragó',
      major: false,
      points: [
        [41.3792, 2.1475], [41.3910, 2.1635], [41.4048, 2.1825], [41.4135, 2.1945]
      ]
    },
    {
      name: 'Carrer de Consell de Cent',
      major: false,
      points: [
        [41.3772, 2.1485], [41.3890, 2.1645], [41.4022, 2.1835]
      ]
    },
    {
      name: 'Carrer de València',
      major: false,
      points: [
        [41.3812, 2.1472], [41.3932, 2.1630], [41.4068, 2.1820], [41.4148, 2.1930]
      ]
    },
    {
      name: 'Carrer de Mallorca',
      major: false,
      points: [
        [41.3832, 2.1468], [41.3952, 2.1628], [41.4036, 2.1744], [41.4112, 2.1852]
      ]
    },
    {
      name: 'Carrer de Provença',
      major: false,
      points: [
        [41.3852, 2.1465], [41.3972, 2.1625], [41.4055, 2.1740], [41.4125, 2.1842]
      ]
    },
    {
      name: 'Carrer de Rosselló',
      major: false,
      points: [
        [41.3872, 2.1462], [41.3992, 2.1622], [41.4075, 2.1738]
      ]
    },
    {
      name: 'Carrer de Balmes',
      major: false,
      points: [
        [41.3858, 2.1640], [41.3948, 2.1545], [41.4055, 2.1435]
      ]
    },
    {
      name: 'Carrer de Muntaner',
      major: false,
      points: [
        [41.3842, 2.1605], [41.3932, 2.1510], [41.4035, 2.1400]
      ]
    },
    {
      name: 'Carrer d’Aribau',
      major: false,
      points: [
        [41.3850, 2.1622], [41.3940, 2.1528], [41.4010, 2.1455]
      ]
    },
    {
      name: 'Carrer de Pau Claris',
      major: false,
      points: [
        [41.3894, 2.1732], [41.3975, 2.1636]
      ]
    },
    {
      name: 'Carrer de Marina',
      major: false,
      points: [
        [41.3880, 2.1965], [41.3965, 2.1845], [41.4036, 2.1744], [41.4105, 2.1655]
      ]
    },
    {
      name: 'Carrer de Cartagena & Bac de Roda',
      major: false,
      points: [
        [41.4150, 2.1710], [41.4090, 2.1795], [41.4035, 2.1870], [41.4150, 2.2015], [41.4060, 2.2120]
      ]
    },
    {
      name: 'Carrer de Pere IV (22@)',
      major: false,
      points: [
        [41.3955, 2.1885], [41.4035, 2.1975], [41.4125, 2.2085], [41.4185, 2.2160]
      ]
    },
    {
      name: 'Carrer de Pujades & Llull',
      major: false,
      points: [
        [41.3910, 2.1885], [41.3985, 2.1980], [41.4065, 2.2080], [41.4125, 2.2165]
      ]
    },
    {
      name: 'Passeig Marítim Promenade',
      major: false,
      trees: true,
      points: [
        [41.3745, 2.1895], [41.3835, 2.1965], [41.3925, 2.2045], [41.4025, 2.2145], [41.4112, 2.2248]
      ]
    },
    {
      name: 'Carretera de les Aigües Trail',
      major: false,
      trail: true,
      points: [
        [41.4025, 2.0990], [41.4095, 2.1065], [41.4160, 2.1155],
        [41.4220, 2.1260], [41.4275, 2.1380], [41.4320, 2.1520]
      ]
    }
  ],
  // Lush Urban Parks & Gardens rendered directly as emerald green zones with paths & canopies
  urbanParks: [
    {
      name: 'Parc de la Ciutadella',
      hasPond: true,
      polygon: [
        [41.3848, 2.1838], [41.3898, 2.1834], [41.3915, 2.1895], [41.3865, 2.1918]
      ]
    },
    {
      name: 'Parc de l’Estació del Nord',
      polygon: [
        [41.3918, 2.1818], [41.3950, 2.1820], [41.3955, 2.1862], [41.3924, 2.1864]
      ]
    },
    {
      name: 'Parc del Clot',
      polygon: [
        [41.4062, 2.1892], [41.4095, 2.1895], [41.4098, 2.1932], [41.4066, 2.1930]
      ]
    },
    {
      name: 'Parc de Sant Martí (La Pau)',
      hasPond: true,
      polygon: [
        [41.4178, 2.1972], [41.4216, 2.1975], [41.4220, 2.2022], [41.4182, 2.2018]
      ]
    },
    {
      name: 'Parc de Diagonal Mar',
      hasPond: true,
      polygon: [
        [41.4075, 2.2105], [41.4125, 2.2100], [41.4140, 2.2180], [41.4085, 2.2190]
      ]
    },
    {
      name: 'Parc del Poblenou',
      polygon: [
        [41.3945, 2.2030], [41.3982, 2.2045], [41.3995, 2.2090], [41.3958, 2.2078]
      ]
    },
    {
      name: 'Parc de Joan Miró',
      polygon: [
        [41.3765, 2.1475], [41.3792, 2.1472], [41.3795, 2.1508], [41.3768, 2.1510]
      ]
    },
    {
      name: 'Parc de l’Espanya Industrial',
      hasPond: true,
      polygon: [
        [41.3762, 2.1400], [41.3790, 2.1402], [41.3792, 2.1436], [41.3765, 2.1435]
      ]
    },
    {
      name: 'Turó Park',
      polygon: [
        [41.3925, 2.1380], [41.3965, 2.1390], [41.3960, 2.1435], [41.3920, 2.1425]
      ]
    },
    {
      name: 'Jardins de Pedralbes',
      polygon: [
        [41.3865, 2.1145], [41.3910, 2.1155], [41.3905, 2.1215], [41.3860, 2.1205]
      ]
    },
    {
      name: 'Parc de les Glòries',
      polygon: [
        [41.4022, 2.1852], [41.4048, 2.1852], [41.4048, 2.1888], [41.4022, 2.1888]
      ]
    }
  ],
  // Accurate Barcelona Harbors, Marinas, Ciutadella Lake & Stone Breakwaters (Espigons)
  harbors: {
    barcelonetaPeninsula: [
      [41.3785, 2.1855], [41.3752, 2.1912], [41.3684, 2.1902], [41.3672, 2.1872], [41.3750, 2.1835]
    ],
    portBarcelonaWharf: [
      [41.3695, 2.1775], [41.3620, 2.1825], [41.3515, 2.1745], [41.3555, 2.1695]
    ],
    portVellPier: [
      [41.3772, 2.1782], [41.3742, 2.1818], [41.3765, 2.1842], [41.3792, 2.1806]
    ],
    portOlimpicMarina: [
      [41.3852, 2.1985], [41.3832, 2.2022], [41.3866, 2.2054], [41.3888, 2.2012]
    ],
    portForumMarina: [
      [41.4092, 2.2248], [41.4074, 2.2298], [41.4126, 2.2328], [41.4142, 2.2275]
    ],
    ciutadellaLake: [
      [41.3878, 2.1862], [41.3890, 2.1865], [41.3892, 2.1880], [41.3880, 2.1882]
    ],
    espigons: [
      [[41.3910, 2.2045], [41.3888, 2.2078]],
      [[41.3955, 2.2102], [41.3932, 2.2135]],
      [[41.4008, 2.2165], [41.3984, 2.2198]],
      [[41.4052, 2.2212], [41.4028, 2.2245]]
    ]
  },
  // Iconic Barcelona Plazas / Intersections
  plazas: [
    { name: 'Pl. Catalunya', lat: 41.3870, lng: 2.1700, r: 6.2 },
    { name: 'Pl. Espanya', lat: 41.3750, lng: 2.1492, r: 6.0 },
    { name: 'Pl. Glòries', lat: 41.4035, lng: 2.1870, r: 6.5 },
    { name: 'Francesc Macià', lat: 41.3925, lng: 2.1445, r: 4.5 },
    { name: 'Pl. Universitat', lat: 41.3855, lng: 2.1638, r: 3.8 },
    { name: 'Pl. Tetuan', lat: 41.3948, lng: 2.1755, r: 4.2 },
    { name: 'Pl. Verdaguer', lat: 41.3994, lng: 2.1675, r: 3.8 },
    { name: 'Pl. Joan Carles I', lat: 41.3968, lng: 2.1592, r: 3.8 }
  ],
  // Real Metro L2 (Purple) & L4 (Yellow) Routes from Home · La Pau
  metroLines: [
    {
      id: 'L2',
      color: '#a855f7',
      points: [
        [41.4234, 2.2051], [41.4165, 2.1965], [41.4098, 2.1872],
        [41.4039, 2.1744], [41.3950, 2.1682], [41.3916, 2.1649],
        [41.3855, 2.1636], [41.3792, 2.1636], [41.3750, 2.1686]
      ]
    },
    {
      id: 'L4',
      color: '#eab308',
      points: [
        [41.4234, 2.2051], [41.4168, 2.2122], [41.4118, 2.2175],
        [41.4042, 2.2016], [41.3945, 2.1912], [41.3885, 2.1924],
        [41.3822, 2.1856], [41.3842, 2.1786], [41.3892, 2.1734],
        [41.3916, 2.1649], [41.3992, 2.1645], [41.4055, 2.1628],
        [41.4116, 2.1656]
      ]
    }
  ],
  besos: [
    [41.445, 2.202], [41.436, 2.212], [41.425, 2.222], [41.416, 2.230]
  ]
};

export const CADENCE_ARCS = {
  weekend: [
    { from: [41.419, 2.124], to: [41.366, 2.158], label: 'AM → Midday', phase: 'morning-to-midday' },
    { from: [41.392, 2.205], to: [41.402, 2.160], label: 'Dodge Noon Crowds', phase: 'morning-to-midday' },
    { from: [41.367, 2.161], to: [41.378, 2.161], label: 'Midday → Evening', phase: 'midday-to-evening' },
    { from: [41.403, 2.158], to: [41.388, 2.172], label: 'Evening Energy', phase: 'evening' }
  ],
  workweek: [
    { from: [41.395, 2.207], to: [41.402, 2.201], label: 'Run → Dinner', phase: 'evening' },
    { from: [41.391, 2.159], to: [41.404, 2.157], label: 'Lit Evening Radius', phase: 'evening' }
  ]
};

export function getDaylightState(seasonId, hour) {
  const s = SEASONS[seasonId] || SEASONS.winter;
  if (hour < s.sunrise - 0.5) {
    return { phase: 'night', label: 'Pre-Dawn Dark', isDark: true, theme: 'night', sunElevation: -0.6 };
  }
  if (hour < s.sunrise + 0.7) {
    return { phase: 'dawn', label: 'Dawn Light', isDark: false, theme: 'dawn', sunElevation: 0.15 };
  }
  if (hour < s.sunset - 1.0) {
    return { phase: 'day', label: 'Full Daylight', isDark: false, theme: 'day', sunElevation: 0.9 };
  }
  if (hour < s.sunset + 0.35) {
    return { phase: 'golden', label: 'Golden Hour / Dusk', isDark: false, theme: 'dusk', sunElevation: 0.1 };
  }
  return { phase: 'night', label: 'After Dark', isDark: true, theme: 'night', sunElevation: -0.8 };
}

export function evaluateZone(zoneId, dayType, seasonId, hour) {
  const season = SEASONS[seasonId] || SEASONS.winter;
  const daylight = getDaylightState(seasonId, hour);
  const isWorkweek = dayType === 'workweek';
  const isWinter = seasonId === 'winter';
  const pastSunset = hour >= season.sunset;
  const approachingSunset = hour >= season.sunset - 0.75 && hour < season.sunset;

  switch (zoneId) {
    case 'A': {
      if (!isWorkweek) {
        if (hour >= 7.0 && hour < 11.5) {
          return { score: 96, status: 'prime', statusLabel: 'Prime · Quiet Miles', crowd: 'Low', light: daylight.label, reason: 'Empty waterfront miles before beach & promenade crowds build — claim the open horizon early.' };
        }
        if (hour >= 11.5 && hour < 17.0) {
          return { score: 36, status: 'crowded', statusLabel: 'Congested · Avoid Peak', crowd: 'Peak', light: daylight.label, reason: 'Peak weekend coast congestion around Barceloneta. Rotate inland to E (gardens) or C (villages).' };
        }
        if (hour >= 17.0 && hour < 21.0) {
          return { score: 72, status: 'good', statusLabel: 'Opening Back Up', crowd: 'Moderate', light: pastSunset ? 'Lit Boardwalk' : daylight.label, reason: 'Daytime crowds thin out; the outer boardwalk (Bogatell–Fòrum) becomes a crisp evening decompression walk.' };
        }
        return { score: 52, status: 'good', statusLabel: 'Quiet Night Strip', crowd: 'Low', light: 'Lit Boardwalk', reason: 'Calm late-night sea air along lit promenade sections; quieter than downtown.' };
      } else {
        if (hour >= 6.5 && hour < 9.5) {
          return { score: 92, status: 'prime', statusLabel: 'Prime · Morning Run', crowd: 'Very Low', light: daylight.label, reason: 'Pre-work horizontal decompression along clear, unhurried boardwalk miles.' };
        }
        if (hour >= 9.5 && hour < 17.5) {
          return { score: 68, status: 'good', statusLabel: 'Active Corridor', crowd: 'Moderate', light: daylight.label, reason: 'Manageable weekday promenade flow; best along Bogatell and Mar Bella.' };
        }
        if (hour >= 17.5 && hour <= 22.0) {
          return { score: 90, status: 'prime', statusLabel: 'Prime · Boardwalk Reset', crowd: 'Low–Mod', light: pastSunset ? 'Well-Lit Outer Strip' : 'Golden Hour', reason: 'Core workweek evening zone: lit outer boardwalk runs and walks with zero hill or transit friction.' };
        }
        return { score: 50, status: 'good', statusLabel: 'Late Quiet Strip', crowd: 'Low', light: 'Lit Promenade', reason: 'Quiet late stretch; stick to lit Bogatell & Barceloneta waterfront.' };
      }
    }

    case 'B': {
      if (!isWorkweek) {
        if (hour >= 7.0 && hour < 11.0) {
          return { score: 58, status: 'good', statusLabel: 'Waking Up', crowd: 'Low', light: daylight.label, reason: 'Quiet architecture & coffee, though open coast (A), ridge (D), and parks (E) offer higher morning value.' };
        }
        if (hour >= 11.0 && hour < 17.5) {
          return { score: 32, status: 'crowded', statusLabel: 'Peak Density · Skip', crowd: 'Very High', light: daylight.label, reason: 'Maximum weekend shopping & visitor congestion. Dodge downtown until evening by rotating into E or C.' };
        }
        return { score: 88, status: 'prime', statusLabel: 'Prime · Urban Energy', crowd: 'Lively', light: 'Fully Lit Urban Core', reason: 'Evening is when downtown earns its density — step into Born or Eixample when you intentionally want urban energy.' };
      } else {
        if (hour >= 18.0 && hour <= 22.5) {
          return { score: 84, status: 'prime', statusLabel: 'Prime · Deliberate Plans', crowd: 'Lively', light: 'Fully Lit Urban Core', reason: 'Built for structured weeknight plans — dining, talks, galleries, and meetings — rather than passive recovery.' };
        }
        if (hour >= 9.0 && hour < 18.0) {
          return { score: 64, status: 'good', statusLabel: 'Commerce & Workday', crowd: 'High', light: daylight.label, reason: 'High-density workday commerce and transit hub; purposeful rather than restorative.' };
        }
        return { score: 56, status: 'good', statusLabel: 'Quiet Streets', crowd: 'Low', light: 'Lit Core', reason: 'Calm before the workday or after late dinner service.' };
      }
    }

    case 'C': {
      if (!isWorkweek) {
        if (hour >= 11.5 && hour < 17.0) {
          return { score: 94, status: 'prime', statusLabel: 'Prime · Village Lunches', crowd: 'Moderate', light: daylight.label, reason: 'Unhurried midday lunches and sunlit neighborhood squares — your smartest refuge from coast & downtown crowds.' };
        }
        if (hour >= 17.0 && hour <= 23.0) {
          return { score: 95, status: 'prime', statusLabel: 'Prime · Plaza Dinners', crowd: 'Warm / Local', light: 'Lit Village Squares', reason: 'Drop back into Gràcia, Sant Antoni, Poblenou, or Poble-sec for relaxed square-side dinners and low friction.' };
        }
        return { score: 74, status: 'good', statusLabel: 'Calm Morning Errands', crowd: 'Low', light: daylight.label, reason: 'Bakery runs and quiet neighborhood coffee before heading up to D or down to A.' };
      } else {
        if (hour >= 17.5 && hour <= 22.5) {
          return { score: 96, status: 'prime', statusLabel: 'Prime · Habit Anchor', crowd: 'Local / Easy', light: 'Lit Pedestrian Pockets', reason: 'Workweek evening backbone: low-decision village dinners, groceries, and repeat local habits.' };
        }
        return { score: 80, status: 'good', statusLabel: 'Steady Local Rhythm', crowd: 'Low–Mod', light: daylight.label, reason: 'Low-friction daily neighborhood life without downtown intensity.' };
      }
    }

    case 'D': {
      if (pastSunset || hour < season.sunrise - 0.3) {
        return {
          score: 8,
          status: 'off-map',
          statusLabel: isWinter ? 'Off Map · Winter Dark' : 'Off Map · Unlit Dark',
          crowd: 'Empty / Closed',
          light: 'Unlit Darkness',
          reason: isWinter
            ? 'Winter darkness (~5:30 PM) & viewpoint closures knock Collserola and unlit trails completely off the usable map.'
            : 'Unlit mountain trails and closed viewpoints — wait for morning daylight.'
        };
      }
      if (isWorkweek) {
        if (hour >= 17.5) {
          return { score: 76, status: 'good', statusLabel: 'Summer Bonus Window', crowd: 'Low–Mod', light: approachingSunset ? 'Golden Hour' : 'Late Daylight', reason: 'Long summer daylight unlocks after-work ridge walks along Carretera de les Aigües before 9:20 PM dusk.' };
        }
        return { score: 62, status: 'good', statusLabel: 'Daylight Available', crowd: 'Very Low', light: daylight.label, reason: 'Open and quiet during workday hours, though transit friction makes it mainly a weekend daytime zone.' };
      } else {
        if (hour >= 7.5 && hour < 11.5) {
          return { score: 98, status: 'prime', statusLabel: 'Prime · Ridge Hikes', crowd: 'Low', light: daylight.label, reason: 'Highest-value weekend morning space: crisp visibility, empty Collserola ridge trails, and sweeping perspective.' };
        }
        if (hour >= 11.5 && hour < season.bunkersClose - 0.5) {
          return { score: 82, status: 'good', statusLabel: 'Open · Beat Closing', crowd: 'Moderate', light: daylight.label, reason: `Strong midday viewpoints above city crowds — time your descent before ${formatHour(season.bunkersClose)} winter/gate closures.` };
        }
        return { score: 48, status: 'perimeter', statusLabel: 'Closing Soon · Descend', crowd: 'Fading', light: 'Dusk Approaching', reason: `Daylight and viewpoint hours closing (~${formatHour(season.sunset)}). Drop down into C (Sarrià/Gràcia) for evening.` };
      }
    }

    case 'E': {
      if (pastSunset || hour < season.sunrise - 0.3) {
        return { score: 38, status: 'perimeter', statusLabel: 'Perimeter Only · Lit Edge', crowd: 'Low', light: 'Lit Perimeters Only', reason: 'Interior hillside gardens dim and lock at dusk — usable radius compresses to lit perimeters (Ciutadella edge, Miramar).' };
      }
      if (!isWorkweek) {
        if (hour >= 7.5 && hour < 11.5) {
          return { score: 92, status: 'prime', statusLabel: 'Prime · Calm Loops', crowd: 'Low', light: daylight.label, reason: 'Peaceful morning loops in Ciutadella, Montjuïc, or Turó Park with minimal transit friction.' };
        }
        if (hour >= 11.5 && hour < season.sunset - 0.3) {
          return { score: 96, status: 'prime', statusLabel: 'Prime · Shaded Buffer', crowd: 'Moderate', light: daylight.label, reason: 'Best weekend midday antidote: Montjuïc & Guinardó hillside gardens absorb you away from coast & downtown crowds.' };
        }
        return { score: 55, status: 'perimeter', statusLabel: 'Dusk · Head Down', crowd: 'Thinning', light: 'Fading Light', reason: 'Golden light fading across gardens — transition smoothly down into Poble-sec or Gràcia (Zone C).' };
      } else {
        if (approachingSunset) {
          return { score: 54, status: 'perimeter', statusLabel: 'Perimeter Transition', crowd: 'Low', light: 'Golden Hour / Dusk', reason: 'Transitioning to lit edges as daylight fades — good quick decompression walk before evening.' };
        }
        return { score: 82, status: 'good', statusLabel: 'Restorative Middle Ground', crowd: 'Low', light: daylight.label, reason: 'More restorative than downtown with far less transit friction than the upper ridge.' };
      }
    }
  }
}

/**
 * Evaluate how each Area Type (parks, dining, shopping, tourist, culture, active)
 * feels right now at the selected time.
 */
export function evaluateAreaType(areaTypeId, dayType, seasonId, hour) {
  const season = SEASONS[seasonId];
  const pastSunset = hour >= season.sunset;
  const isWeekend = dayType === 'weekend';

  switch (areaTypeId) {
    case 'parks':
      if (pastSunset || hour < season.sunrise - 0.3) {
        return { status: 'perimeter', label: 'Lit Perimeters Only', score: 38, note: 'Interior hillside gardens dim after dusk; stick to Ciutadella & Miramar outer edges.' };
      }
      if (isWeekend && hour >= 11.5 && hour < season.sunset - 0.3) {
        return { status: 'prime', label: 'Prime · Shaded Refuge', score: 96, note: 'Best midday escape from coast & downtown crowd waves.' };
      }
      return { status: 'prime', label: 'Open & Restorative', score: 88, note: 'Calm green loops with low transit friction.' };

    case 'dining':
      if ((hour >= 12.5 && hour <= 16.0) || (hour >= 19.0 && hour <= 23.0)) {
        return { status: 'prime', label: 'Prime · Tables Alive', score: 95, note: 'Village plazas (Gràcia, Sant Antoni, Poblenou) and Eixample kitchens are in full rhythm.' };
      }
      return { status: 'good', label: 'Cafés & Bakeries', score: 74, note: 'Easy neighborhood coffee, bakeries, and vermouth prep.' };

    case 'coffee':
      if (hour >= 7.5 && hour < 12.5) {
        return { status: 'prime', label: 'Prime · Morning Roasts', score: 97, note: 'Peak Barcelona specialty coffee window — fresh pours at Nomad, Three Marks, SlowMov & Poblenou roasters.' };
      }
      if (hour >= 12.5 && hour < 17.5) {
        return { status: 'prime', label: 'Afternoon Pour-Over', score: 86, note: 'Relaxed afternoon espresso, filter coffee, and pastries across Poblenou, Gràcia, and Sant Antoni.' };
      }
      if (hour >= 17.5 && hour < 19.5) {
        return { status: 'good', label: 'Last Espresso Window', score: 54, note: 'Most specialty coffee shops close between 18:30 and 19:30 — catch a final cortado soon.' };
      }
      return { status: 'off-map', label: 'Roasters Closed', score: 20, note: 'Third-wave coffee bars close in the evening; shift into village plazas or cocktail/vermut bars.' };

    case 'shopping':
      if (hour < 10.0 || hour >= 21.0) {
        return { status: 'off-map', label: 'Closed Hours', score: 15, note: 'Most Barcelona shops open 10:00–20:30 (many indie shops close Sundays).' };
      }
      if (isWeekend && hour >= 11.5 && hour <= 18.0) {
        return { status: 'crowded', label: 'Peak Foot Traffic', score: 42, note: 'Heavy congestion along Passeig de Gràcia & Portal de l’Àngel; prefer Gràcia indie streets.' };
      }
      return { status: 'prime', label: 'Smooth Browsing', score: 84, note: 'Clean weekday flow along Passeig de Gràcia, Diagonal, and Born boutiques.' };

    case 'tourist':
      if (hour >= 7.0 && hour < 10.0) {
        return { status: 'prime', label: 'Golden Quiet Window', score: 92, note: 'Rare calm window at Sagrada Família, Barceloneta, and Gòtic before tour buses arrive.' };
      }
      if (hour >= 10.5 && hour < 17.5) {
        return { status: 'crowded', label: 'Peak Saturation', score: 26, note: 'Maximum visitor queues & density — skip or pivot into Villages (C) and Parks (E).' };
      }
      return { status: 'good', label: 'Evening Glow', score: 70, note: 'Crowds disperse after dusk; monuments glow cleanly from outside.' };

    case 'culture':
      if (hour >= 10.0 && hour <= 20.0) {
        return { status: 'prime', label: 'Galleries & Museums Open', score: 88, note: 'MNAC, Miró, MACBA, and Born galleries open — great midday indoor or hillside anchor.' };
      }
      if (hour > 20.0 && hour <= 22.5) {
        return { status: 'good', label: 'Concerts & Cinema', score: 76, note: 'Museums closed, but indie cinemas (Verdi), Palau concerts, and Raval venues come alive.' };
      }
      return { status: 'off-map', label: 'Pre-Opening', score: 24, note: 'Most museums open around 10:00 AM.' };

    case 'active':
      if (!isWeekend && hour >= 17.5 && hour <= 21.5) {
        return { status: 'prime', label: 'Boardwalk Prime (A)', score: 90, note: 'Outer boardwalk is well-lit and clear; unlit Collserola trails drop off in winter.' };
      }
      if (hour >= 7.0 && hour < 11.0) {
        return { status: 'prime', label: 'Prime · Trails & Coast', score: 97, note: 'Empty waterfront miles + crisp Carretera de les Aigües ridge running.' };
      }
      if (pastSunset) {
        return { status: 'good', label: 'Lit Coast Only', score: 66, note: 'Stick to Bogatell–Fòrum boardwalk; mountain trails are dark.' };
      }
      return { status: 'good', label: 'Active Daylight', score: 78, note: 'Open ridge trails and outer promenade stretches.' };
  }
}

export function getTimeBrief(dayType, seasonId, hour) {
  const season = SEASONS[seasonId];
  const daylight = getDaylightState(seasonId, hour);
  const isWorkweek = dayType === 'workweek';

  if (isWorkweek) {
    if (hour >= 17.5) {
      if (seasonId === 'winter') {
        return {
          windowTitle: 'Workweek Evening · Compressed Lit Radius',
          headline: 'Live in A (outer boardwalk), C (villages), and B (deliberate plans).',
          detail: `Winter daylight faded around ${formatHour(season.sunset)} — Zone D drops off the usable map and Zone E compresses to lit perimeters.`
        };
      }
      return {
        windowTitle: 'Summer Workweek Evening · Extended Radius',
        headline: hour < season.sunset
          ? 'Late sun keeps D & E alive alongside A boardwalk and C villages.'
          : 'Lit evening radius across A (boardwalk), C (villages), and B (downtown).',
        detail: `Summer sunset holds until ${formatHour(season.sunset)}, briefly keeping ridge trails usable after work.`
      };
    }
    if (hour < 10.0) {
      return {
        windowTitle: 'Workweek Morning · Pre-Work Window',
        headline: 'Quick decompression along A (coast) or E (park loops) before the workday.',
        detail: 'Low crowds across the city; downtown commerce ramps up after 9:30 AM.'
      };
    }
    return {
      windowTitle: 'Workweek Daytime · Work & Errand Hours',
      headline: 'B carries structured workday density; C and E offer quick midday resets.',
      detail: `Usable radius will compress at ${formatHour(season.sunset)} sunset (${season.label}).`
    };
  }

  if (hour >= 7.0 && hour < 11.5) {
    return {
      windowTitle: 'Weekend Morning · Claim Open Space',
      headline: 'D for ridge hikes, A for empty waterfront miles, or E for calm park loops.',
      detail: 'Daylight unlocks vertical space before midday crowd waves hit Barceloneta and Downtown.'
    };
  }
  if (hour >= 11.5 && hour < 17.0) {
    return {
      windowTitle: 'Weekend Midday · Crowd Inversion',
      headline: 'Shift into E (shaded gardens), C (village lunches), or D viewpoints before closing.',
      detail: `Dodge peak congestion in A & B. Note Zone D viewpoints close around ${formatHour(season.bunkersClose)} in ${season.label.toLowerCase()}.`
    };
  }
  return {
    windowTitle: 'Weekend Evening · Drop Back Down',
    headline: 'C for relaxed square-side dinners or B when you want intentional urban energy.',
    detail: daylight.isDark
      ? 'Darkness closes high trails (D) and interior gardens (E); village plazas and downtown carry the night.'
      : 'Late golden hour fading — transition smoothly from hillside buffers into C or B.'
  };
}

export function formatHour(hourFloat) {
  const h = Math.floor(hourFloat) % 24;
  const m = Math.round((hourFloat - Math.floor(hourFloat)) * 60);
  const mm = m === 60 ? '00' : String(m).padStart(2, '0');
  const hh = m === 60 ? (h + 1) % 24 : h;
  return `${String(hh).padStart(2, '0')}:${mm}`;
}

export function formatHour12(hourFloat) {
  const h24 = Math.floor(hourFloat) % 24;
  const m = Math.round((hourFloat - Math.floor(hourFloat)) * 60);
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}
