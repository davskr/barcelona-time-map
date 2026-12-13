// Vetted Real-World Barcelona Top Spots (Google Maps Linked)
// Organized by Zone (A–E) and Activity Category (Restaurants, Drinking, Culture, Shopping, Tourist, Coffee, Parks)

export const VETTED_CATEGORIES = [
  { id: 'all', label: 'All Vetted', emoji: '⭐', color: '#f59e0b' },
  { id: 'restaurants', label: 'Restaurants', emoji: '🍽️', color: '#f97316' },
  { id: 'drinking', label: 'Drinking', emoji: '🍸', color: '#a855f7' },
  { id: 'culture', label: 'Culture', emoji: '🎭', color: '#8b5cf6' },
  { id: 'shopping', label: 'Shopping', emoji: '🛍️', color: '#ec4899' },
  { id: 'tourist', label: 'Tourist', emoji: '🏛️', color: '#ef4444' },
  { id: 'coffee', label: 'Coffee', emoji: '☕', color: '#d97706' },
  { id: 'parks', label: 'Parks', emoji: '🌿', color: '#10b981' }
];

// Maps zone activity filter ids ('dining', 'coffee', 'culture', etc.) to vetted categories
export const ACTIVITY_TO_VETTED = {
  dining: ['restaurants', 'drinking'],
  coffee: ['coffee'],
  culture: ['culture'],
  shopping: ['shopping'],
  tourist: ['tourist'],
  parks: ['parks'],
  active: ['parks', 'coffee', 'restaurants']
};

export const VETTED_SPOTS = [
  // ================= ZONE A — COASTLINE (Barceloneta, Port Vell, Port Olímpic, Bogatell, Fòrum) =================
  {
    id: 'v-cova-fumada',
    name: 'La Cova Fumada',
    barri: 'Barceloneta',
    zone: 'A',
    category: 'restaurants',
    price: '€',
    bestWindow: 'Morning / Lunch',
    lat: 41.3792,
    lng: 2.1892,
    mapsQuery: 'La Cova Fumada, Carrer del Baluard 56, Barcelona',
    why: 'Birthplace of the Barceloneta bomba — unmarked 1944 family tapas counter with legendary chickpeas & grilled sardines.'
  },
  {
    id: 'v-can-majo',
    name: 'Can Majó',
    barri: 'Barceloneta',
    zone: 'A',
    category: 'restaurants',
    price: '€€€',
    bestWindow: 'Lunch / Dinner',
    lat: 41.3774,
    lng: 2.1904,
    mapsQuery: 'Can Majo Restaurant, Carrer de l Almirall Aixada 23, Barcelona',
    why: 'Benchmark Barceloneta seafood house since 1968 — famous for soupy lobster rice (arròs caldós) steps from the beach.'
  },
  {
    id: 'v-xiringuito-escriba',
    name: 'Xiringuito Escribà',
    barri: 'Bogatell',
    zone: 'A',
    category: 'restaurants',
    price: '€€€',
    bestWindow: 'Sunny Lunch',
    lat: 41.3948,
    lng: 2.2073,
    mapsQuery: 'Xiringuito Escriba, Av. del Litoral 62, Barcelona',
    why: 'Iconic seafront paella & fideuà right on Bogatell beach — far calmer than Barceloneta and quick from La Pau on L4.'
  },
  {
    id: 'v-bar-jaica',
    name: 'Bar Jai-Ca',
    barri: 'Barceloneta',
    zone: 'A',
    category: 'restaurants',
    price: '€€',
    bestWindow: 'Evening Tapas',
    lat: 41.3788,
    lng: 2.1898,
    mapsQuery: 'Bar Jai-Ca, Carrer de Ginebra 13, Barcelona',
    why: 'Classic bustling local seafood tapas bar — crisp pescadito frito, razor clams, and cold cañas.'
  },
  {
    id: 'v-vaso-de-oro',
    name: 'El Vaso de Oro',
    barri: 'Barceloneta',
    zone: 'A',
    category: 'drinking',
    price: '€€',
    bestWindow: 'Evening / Late',
    lat: 41.3812,
    lng: 2.1886,
    mapsQuery: 'El Vaso de Oro, Carrer de Balboa 6, Barcelona',
    why: 'Cult narrow brass-and-wood bar pouring house-brewed Fort beer alongside seared solomillo con foie.'
  },
  {
    id: 'v-noxe-w',
    name: 'NOXE · W Barcelona (26th Floor)',
    barri: 'Barceloneta Pier',
    zone: 'A',
    category: 'drinking',
    price: '€€€',
    bestWindow: 'Sunset / Night',
    lat: 41.3684,
    lng: 2.1902,
    mapsQuery: 'NOXE W Barcelona, Placa de la Rosa dels Vents 1, Barcelona',
    why: '26th-floor cocktail lounge inside the Hotel W sail with sweeping panoramic views down the coastline.'
  },
  {
    id: 'v-bambu-beach',
    name: 'Bambú Beach Bar',
    barri: 'Llevant / Mar Bella',
    zone: 'A',
    category: 'drinking',
    price: '€€',
    bestWindow: 'Golden Hour',
    lat: 41.4024,
    lng: 2.2156,
    mapsQuery: 'Bambu Beach Bar, Platja de Llevant, Barcelona',
    why: 'Laid-back toes-in-the-sand chiringuito near Mar Bella & Diagonal Mar for relaxed sunset drinks.'
  },
  {
    id: 'v-mhc',
    name: 'Museu d’Història de Catalunya',
    barri: 'Port Vell',
    zone: 'A',
    category: 'culture',
    price: '€',
    bestWindow: 'Late Morning',
    lat: 41.3808,
    lng: 2.1858,
    mapsQuery: 'Museu d Historia de Catalunya, Palau de Mar, Barcelona',
    why: '19th-century brick Palau de Mar housing Catalan history plus a killer rooftop terrace overlooking Port Vell yachts.'
  },
  {
    id: 'v-museu-maritim',
    name: 'Museu Marítim · Reials Drassanes',
    barri: 'Port Vell / Drassanes',
    zone: 'A',
    category: 'culture',
    price: '€',
    bestWindow: 'Midday',
    lat: 41.3752,
    lng: 2.1763,
    mapsQuery: 'Museu Maritim de Barcelona, Av. de les Drassanes, Barcelona',
    why: 'Vast 14th-century Gothic royal shipyards with a full-scale galley ship and serene sunlit cloister garden cafe.'
  },
  {
    id: 'v-maremagnum',
    name: 'Maremagnum Waterfront Pier',
    barri: 'Port Vell',
    zone: 'A',
    category: 'shopping',
    price: '€€',
    bestWindow: 'Sunday Afternoon',
    lat: 41.3746,
    lng: 2.1828,
    mapsQuery: 'Maremagnum, Moll d Espanya 5, Barcelona',
    why: 'Barcelona’s only shopping complex open on Sundays, reached across the wooden Rambla de Mar swing bridge.'
  },
  {
    id: 'v-teleferic-port',
    name: 'Telefèric del Port (Aeri)',
    barri: 'Barceloneta',
    zone: 'A',
    category: 'tourist',
    price: '€€',
    bestWindow: 'Clear Morning',
    lat: 41.3728,
    lng: 2.1886,
    mapsQuery: 'Teleferic del Port, Torre Sant Sebastia, Barcelona',
    why: 'Vintage 1931 aerial cable car gliding high across Port Vell from Torre Sant Sebastià straight to Montjuïc.'
  },
  {
    id: 'v-peix-gehry',
    name: 'Peix Olímpic (Frank Gehry)',
    barri: 'Port Olímpic',
    zone: 'A',
    category: 'tourist',
    price: 'Free',
    bestWindow: 'Golden Hour',
    lat: 41.3863,
    lng: 2.1967,
    mapsQuery: 'Peix Olimpic Frank Gehry, Passeig Maritim de la Barceloneta, Barcelona',
    why: 'Shimmering golden bronze fish sculpture glowing in late afternoon sun right beneath Hotel Arts.'
  },
  {
    id: 'v-baluard-barceloneta',
    name: 'Baluard Barceloneta (Bakery & Coffee)',
    barri: 'Barceloneta',
    zone: 'A',
    category: 'coffee',
    price: '€',
    bestWindow: 'Early Morning',
    lat: 41.3796,
    lng: 2.1895,
    mapsQuery: 'Baluard Barceloneta, Carrer del Baluard 38, Barcelona',
    why: 'Anna Bellsolà’s legendary wood-fired sourdough bakery & brisk morning espresso counter two blocks from the sand.'
  },
  {
    id: 'v-surf-house-coffee',
    name: 'Brew & Beach Espresso · Barceloneta',
    barri: 'Barceloneta Seafront',
    zone: 'A',
    category: 'coffee',
    price: '€',
    bestWindow: 'Post-Run Morning',
    lat: 41.3782,
    lng: 2.1920,
    mapsQuery: 'Surf House Barcelona, Carrer de l Almirall Aixada 22, Barcelona',
    why: 'Breezy oceanfront terrace right on Sant Miquel beach for post-run flat whites, iced matcha, and breakfast bowls.'
  },

  // ================= ZONE B — DOWNTOWN (Eixample, El Born, Barri Gòtic, El Raval) =================
  {
    id: 'v-bar-canete',
    name: 'Bar Cañete',
    barri: 'El Raval',
    zone: 'B',
    category: 'restaurants',
    price: '€€€',
    bestWindow: 'Evening Dinner',
    lat: 41.3792,
    lng: 2.1731,
    mapsQuery: 'Bar Canete, Carrer de la Unio 17, Barcelona',
    why: 'Gold-standard theatrical Catalan tapas counter — book the marble bar for razor clams, canelones & oxtail.'
  },
  {
    id: 'v-el-xampanyet',
    name: 'El Xampanyet',
    barri: 'El Born',
    zone: 'B',
    category: 'restaurants',
    price: '€€',
    bestWindow: 'Evening / Aperitif',
    lat: 41.3845,
    lng: 2.1816,
    mapsQuery: 'El Xampanyet, Carrer de Montcada 22, Barcelona',
    why: 'Historic 1929 blue-tiled cava & tapas institution steps from the Picasso Museum — house sparkling wine & anchovies.'
  },
  {
    id: 'v-gresca',
    name: 'Gresca Bar',
    barri: 'Eixample',
    zone: 'B',
    category: 'restaurants',
    price: '€€€',
    bestWindow: 'Evening Dinner',
    lat: 41.3911,
    lng: 2.1604,
    mapsQuery: 'Gresca, Carrer de Provenca 230, Barcelona',
    why: 'Rafa Peña’s acclaimed Michelin Bib Gourmand modern bistronomy & natural wine bar — unforgettable bikini de lomo.'
  },
  {
    id: 'v-cerveceria-catalana',
    name: 'Cervecería Catalana',
    barri: 'Eixample',
    zone: 'B',
    category: 'restaurants',
    price: '€€',
    bestWindow: 'Late Lunch / Dinner',
    lat: 41.3924,
    lng: 2.1608,
    mapsQuery: 'Cerveceria Catalana, Carrer de Mallorca 236, Barcelona',
    why: 'Crowd-pleasing Eixample classic with endless montaditos, crisp artichoke chips, and lively bar energy.'
  },
  {
    id: 'v-cal-pep',
    name: 'Cal Pep',
    barri: 'El Born',
    zone: 'B',
    category: 'restaurants',
    price: '€€€',
    bestWindow: 'Dinner Counter',
    lat: 41.3839,
    lng: 2.1832,
    mapsQuery: 'Cal Pep, Placa de les Olles 8, Barcelona',
    why: 'Legendary chef’s-counter seafood tapas where you just ask Pep’s team to cook whatever came off the boats.'
  },
  {
    id: 'v-disfrutar',
    name: 'Disfrutar (3★ Michelin)',
    barri: 'Eixample Esquerra',
    zone: 'B',
    category: 'restaurants',
    price: '€€€',
    bestWindow: 'Special Occasion',
    lat: 41.3878,
    lng: 2.1533,
    mapsQuery: 'Disfrutar, Carrer de Villarroel 163, Barcelona',
    why: 'Crowned World’s Best Restaurant by former elBulli chefs — surreal Mediterranean tasting menus (reserve months ahead).'
  },
  {
    id: 'v-paradiso',
    name: 'Paradiso',
    barri: 'El Born',
    zone: 'B',
    category: 'drinking',
    price: '€€€',
    bestWindow: 'Evening / Late',
    lat: 41.3836,
    lng: 2.1836,
    mapsQuery: 'Paradiso, Carrer de Rera Palau 4, Barcelona',
    why: 'Former World’s #1 Bar hidden behind a pastrami shop fridge door — sculptural wooden ceiling & theatrical cocktails.'
  },
  {
    id: 'v-sips',
    name: 'Sips · Drinkery House',
    barri: 'Eixample Esquerra',
    zone: 'B',
    category: 'drinking',
    price: '€€€',
    bestWindow: 'Evening Cocktails',
    lat: 41.3886,
    lng: 2.1558,
    mapsQuery: 'Sips Drinkery House, Carrer de Muntaner 108, Barcelona',
    why: 'World’s Best Bar winner by Simone Caporale & Marc Álvarez — precision haute-mixology without pretentiousness.'
  },
  {
    id: 'v-dr-stravinsky',
    name: 'Dr. Stravinsky',
    barri: 'El Born',
    zone: 'B',
    category: 'drinking',
    price: '€€',
    bestWindow: 'Evening / Night',
    lat: 41.3852,
    lng: 2.1811,
    mapsQuery: 'Dr. Stravinsky, Carrer dels Mirallers 5, Barcelona',
    why: 'Apothecary-style craft cocktail lab in El Born making its own tinctures, distillates, and fermented infusions.'
  },
  {
    id: 'v-vinya-senyor',
    name: 'La Vinya del Senyor',
    barri: 'El Born',
    zone: 'B',
    category: 'drinking',
    price: '€€',
    bestWindow: 'Aperitif / Dusk',
    lat: 41.3839,
    lng: 2.1819,
    mapsQuery: 'La Vinya del Senyor, Placa de Santa Maria 5, Barcelona',
    why: 'Sunlit outdoor wine terrace directly facing Santa Maria del Mar basilica with a deep Catalan & Spanish cellar.'
  },
  {
    id: 'v-boadas',
    name: 'Boadas Cocktails',
    barri: 'Ciutat Vella',
    zone: 'B',
    category: 'drinking',
    price: '€€',
    bestWindow: 'Evening Classic',
    lat: 41.3851,
    lng: 2.1704,
    mapsQuery: 'Boadas Cocktails, Carrer dels Tallers 1, Barcelona',
    why: 'Barcelona’s oldest cocktail bar (1933) — tuxedoed bartenders throwing classic dry martinis & daiquiris.'
  },
  {
    id: 'v-palau-musica',
    name: 'Palau de la Música Catalana',
    barri: 'Sant Pere / Born',
    zone: 'B',
    category: 'culture',
    price: '€€',
    bestWindow: 'Evening Concert',
    lat: 41.3876,
    lng: 2.1753,
    mapsQuery: 'Palau de la Musica Catalana, Carrer del Palau de la Musica 4, Barcelona',
    why: 'UNESCO Modernisme jewel by Domènech i Montaner — breathtaking stained-glass skylight and acoustic concert hall.'
  },
  {
    id: 'v-picasso',
    name: 'Museu Picasso Barcelona',
    barri: 'El Born',
    zone: 'B',
    category: 'culture',
    price: '€€',
    bestWindow: 'Morning / Late PM',
    lat: 41.3852,
    lng: 2.1809,
    mapsQuery: 'Museu Picasso, Carrer de Montcada 15, Barcelona',
    why: 'Five connected medieval stone palaces holding 4,000+ works from Picasso’s formative Barcelona years.'
  },
  {
    id: 'v-macba',
    name: 'MACBA & CCCB',
    barri: 'El Raval',
    zone: 'B',
    category: 'culture',
    price: '€€',
    bestWindow: 'Afternoon',
    lat: 41.3832,
    lng: 2.1669,
    mapsQuery: 'MACBA Museu d Art Contemporani de Barcelona, Placa dels Angels 1',
    why: 'Richard Meier’s gleaming white contemporary art museum & neighboring CCCB exhibitions facing the iconic skater plaza.'
  },
  {
    id: 'v-moco',
    name: 'Moco Museum Barcelona',
    barri: 'El Born',
    zone: 'B',
    category: 'culture',
    price: '€€',
    bestWindow: 'Late Afternoon',
    lat: 41.3849,
    lng: 2.1812,
    mapsQuery: 'Moco Museum Barcelona, Carrer de Montcada 25, Barcelona',
    why: 'Playful modern, street & digital art (Banksy, Kusama, Basquiat) inside a 16th-century Gothic palace.'
  },
  {
    id: 'v-santa-eulalia',
    name: 'Santa Eulalia',
    barri: 'Passeig de Gràcia',
    zone: 'B',
    category: 'shopping',
    price: '€€€',
    bestWindow: 'Weekday PM',
    lat: 41.3936,
    lng: 2.1627,
    mapsQuery: 'Santa Eulalia, Passeig de Gracia 93, Barcelona',
    why: 'Barcelona’s historic 1843 luxury fashion house & tailoring boutique with a hidden courtyard champagne bistro.'
  },
  {
    id: 'v-manual-alpargatera',
    name: 'La Manual Alpargatera',
    barri: 'Barri Gòtic',
    zone: 'B',
    category: 'shopping',
    price: '€€',
    bestWindow: 'Morning / Midday',
    lat: 41.3812,
    lng: 2.1768,
    mapsQuery: 'La Manual Alpargatera, Carrer d Avinyo 7, Barcelona',
    why: 'Artisan espadrille workshop hand-stitching Catalan rope-soled footwear since 1940 (Dalí & Pope John Paul II wore them).'
  },
  {
    id: 'v-born-boutiques',
    name: 'Carrer de l’Argenteria & Born Design',
    barri: 'El Born',
    zone: 'B',
    category: 'shopping',
    price: '€€',
    bestWindow: 'Late Afternoon',
    lat: 41.3842,
    lng: 2.1803,
    mapsQuery: 'Carrer de l Argenteria, El Born, Barcelona',
    why: 'Pedestrian street packed with independent Catalan leather makers, ceramics, perfumes, and concept stores.'
  },
  {
    id: 'v-sagrada-familia',
    name: 'Basílica de la Sagrada Família',
    barri: 'Eixample',
    zone: 'B',
    category: 'tourist',
    price: '€€',
    bestWindow: '9:00 AM or Golden Hr',
    lat: 41.4036,
    lng: 2.1744,
    mapsQuery: 'Sagrada Familia, Carrer de Mallorca 401, Barcelona',
    why: 'Gaudí’s transcendent forest-column basilica — book timed tickets for morning blue/green or sunset red/gold light.'
  },
  {
    id: 'v-casa-batllo',
    name: 'Casa Batlló',
    barri: 'Passeig de Gràcia',
    zone: 'B',
    category: 'tourist',
    price: '€€',
    bestWindow: 'Early Morning',
    lat: 41.3917,
    lng: 2.1649,
    mapsQuery: 'Casa Batllo, Passeig de Gracia 43, Barcelona',
    why: 'Gaudí’s marine-inspired modernist townhouse with iridescent dragon-scale roof and glowing blue atrium.'
  },
  {
    id: 'v-la-pedrera',
    name: 'La Pedrera · Casa Milà',
    barri: 'Passeig de Gràcia',
    zone: 'B',
    category: 'tourist',
    price: '€€',
    bestWindow: 'Evening Night Show',
    lat: 41.3954,
    lng: 2.1619,
    mapsQuery: 'Casa Mila La Pedrera, Passeig de Gracia 92, Barcelona',
    why: 'Sculpted undulating limestone facade crowned with surreal warrior chimneys and Eixample rooftop views.'
  },
  {
    id: 'v-nomad-coffee',
    name: 'Nomad Coffee Lab & Shop',
    barri: 'El Born',
    zone: 'B',
    category: 'coffee',
    price: '€',
    bestWindow: 'Morning',
    lat: 41.3886,
    lng: 2.1795,
    mapsQuery: 'Nomad Coffee Lab & Shop, Passatge Sert 12, Barcelona',
    why: 'Pioneering Barcelona specialty coffee roaster tucked down a peaceful modernist alleyway off Urquinaona.'
  },
  {
    id: 'v-satans-coffee',
    name: 'Satan’s Coffee Corner',
    barri: 'Barri Gòtic',
    zone: 'B',
    category: 'coffee',
    price: '€€',
    bestWindow: 'Morning / Midday',
    lat: 41.3827,
    lng: 2.1753,
    mapsQuery: 'Satan s Coffee Corner, Carrer de l Arc de Sant Ramon del Call 11, Barcelona',
    why: 'Cult Gòtic espresso bar pairing Right Side specialty beans with bold Japanese-inspired morning plates.'
  },
  {
    id: 'v-el-magnifico',
    name: 'Cafès El Magnífico',
    barri: 'El Born',
    zone: 'B',
    category: 'coffee',
    price: '€',
    bestWindow: 'Morning / Afternoon',
    lat: 41.3842,
    lng: 2.1806,
    mapsQuery: 'Cafes El Magnifico, Carrer de l Argenteria 64, Barcelona',
    why: 'Barcelona’s beloved 1919 family specialty roaster — grab a standing espresso or whole single-origin beans.'
  },
  {
    id: 'v-morrow-coffee',
    name: 'Morrow Coffee',
    barri: 'Eixample Esquerra',
    zone: 'B',
    category: 'coffee',
    price: '€',
    bestWindow: 'Morning / Afternoon',
    lat: 41.3770,
    lng: 2.1526,
    mapsQuery: 'Morrow Coffee, Av. Gran Via de les Corts Catalanes 403, Barcelona',
    why: 'Serene minimalist house-roaster near Rocafort & Pl. Espanya known for precision V60 pour-overs and silky flat whites.'
  },
  {
    id: 'v-hofmann-pastisseria',
    name: 'Pastisseria Hofmann (Croissants & Coffee)',
    barri: 'El Born',
    zone: 'B',
    category: 'coffee',
    price: '€',
    bestWindow: 'Morning',
    lat: 41.3849,
    lng: 2.1822,
    mapsQuery: 'Pastisseria Hofmann, Carrer dels Flassaders 44, Barcelona',
    why: 'Famous Michelin-pedigree bakery serving Barcelona’s most iconic mascarpone croissants alongside morning espresso.'
  },

  // ================= ZONE C — VILLAGES (Gràcia, Sant Antoni, Poblenou, Poble-sec, Sarrià, El Clot) =================
  {
    id: 'v-quimet-quimet',
    name: 'Quimet & Quimet',
    barri: 'Poble-sec',
    zone: 'C',
    category: 'restaurants',
    price: '€€',
    bestWindow: 'Midday / Early Eve',
    lat: 41.3735,
    lng: 2.1661,
    mapsQuery: 'Quimet & Quimet, Carrer del Poeta Cabanyes 25, Barcelona',
    why: 'Fourth-generation standing-room conservas & montadito temple — salmon with yogurt & truffle honey is iconic.'
  },
  {
    id: 'v-la-pubilla',
    name: 'La Pubilla',
    barri: 'Gràcia',
    zone: 'C',
    category: 'restaurants',
    price: '€€',
    bestWindow: 'Weekday Lunch',
    lat: 41.4003,
    lng: 2.1538,
    mapsQuery: 'La Pubilla, Placa de la Llibertat 23, Barcelona',
    why: 'Beloved Gràcia neighborhood bistro across from Mercat de la Llibertat serving one of Barcelona’s best Catalan lunches.'
  },
  {
    id: 'v-pepa-tomate',
    name: 'La Pepita / Pepa Tomate',
    barri: 'Gràcia',
    zone: 'C',
    category: 'restaurants',
    price: '€€',
    bestWindow: 'Evening Dinner',
    lat: 41.3991,
    lng: 2.1610,
    mapsQuery: 'La Pepita, Carrer de Corsega 343, Barcelona',
    why: 'Inventive gourmet pepito sandwiches, creative tapas, and buzzing local village atmosphere.'
  },
  {
    id: 'v-bar-tomas',
    name: 'Bar Tomás de Sarrià',
    barri: 'Sarrià',
    zone: 'C',
    category: 'restaurants',
    price: '€',
    bestWindow: 'Midday / Afternoon',
    lat: 41.3997,
    lng: 2.1219,
    mapsQuery: 'Bar Tomas de Sarria, Carrer Major de Sarria 49, Barcelona',
    why: 'Unpretentious old-village classic widely voted home to Barcelona’s greatest patatas bravas.'
  },
  {
    id: 'v-el-tio-che',
    name: 'El Tio Ché',
    barri: 'Poblenou',
    zone: 'C',
    category: 'restaurants',
    price: '€',
    bestWindow: 'Afternoon Stroll',
    lat: 41.4005,
    lng: 2.2023,
    mapsQuery: 'El Tio Che, Rambla del Poblenou 44, Barcelona',
    why: 'Poblenou’s beloved 1912 Valencian horchata, artisan gelato & turrón corner — just 13 min from La Pau.'
  },
  {
    id: 'v-bar-calders',
    name: 'Bar Calders',
    barri: 'Sant Antoni',
    zone: 'C',
    category: 'drinking',
    price: '€',
    bestWindow: 'Weekend Vermut',
    lat: 41.3775,
    lng: 2.1636,
    mapsQuery: 'Bar Calders, Carrer del Parlament 25, Barcelona',
    why: 'Quintessential sunlit Sant Antoni vermut terrace with crisp tapas and easygoing neighborhood buzz.'
  },
  {
    id: 'v-fabrica-moritz',
    name: 'Fàbrica Moritz Barcelona',
    barri: 'Sant Antoni',
    zone: 'C',
    category: 'drinking',
    price: '€€',
    bestWindow: 'Evening / Late',
    lat: 41.3831,
    lng: 2.1634,
    mapsQuery: 'Fabrica Moritz Barcelona, Ronda de Sant Antoni 41, Barcelona',
    why: 'Jean Nouvel-restored 1856 microbrewery pouring fresh unpasteurized tank beer with late-night Catalan plates.'
  },
  {
    id: 'v-sol-soler',
    name: 'Sol Soler · Plaça del Sol',
    barri: 'Gràcia',
    zone: 'C',
    category: 'drinking',
    price: '€',
    bestWindow: 'Evening Plaza',
    lat: 41.4021,
    lng: 2.1567,
    mapsQuery: 'Sol Soler, Placa del Sol 21, Barcelona',
    why: 'Warm Gràcia plaza mainstay for relaxed evening vermouth, Estrella beer, and generous tapas plates.'
  },
  {
    id: 'v-garage-beer',
    name: 'Garage Beer Co',
    barri: 'Sant Antoni / Eixample',
    zone: 'C',
    category: 'drinking',
    price: '€€',
    bestWindow: 'Evening Craft Beer',
    lat: 41.3863,
    lng: 2.1597,
    mapsQuery: 'Garage Beer Co, Carrer del Consell de Cent 261, Barcelona',
    why: 'Barcelona’s premier independent craft brewery taproom with rotating hazy IPAs and sours brewed in Sant Andreu.'
  },
  {
    id: 'v-dhub',
    name: 'Disseny Hub Barcelona (DHub)',
    barri: 'Glòries / Poblenou',
    zone: 'C',
    category: 'culture',
    price: '€',
    bestWindow: 'Afternoon',
    lat: 41.4023,
    lng: 2.1879,
    mapsQuery: 'Disseny Hub Barcelona, Placa de les Glories Catalanes 37',
    why: 'Striking cantilevered design museum showcasing Catalan graphic, product, fashion & architectural design (12m from La Pau).'
  },
  {
    id: 'v-cines-verdi',
    name: 'Cines Verdi (VOSE)',
    barri: 'Gràcia',
    zone: 'C',
    category: 'culture',
    price: '€',
    bestWindow: 'Weeknight Evening',
    lat: 41.4043,
    lng: 2.1568,
    mapsQuery: 'Cines Verdi, Carrer de Verdi 32, Barcelona',
    why: 'Cherished 1926 neighborhood art-house cinema screening original-language indie & international films.'
  },
  {
    id: 'v-can-framis',
    name: 'Museu Can Framis',
    barri: 'Poblenou 22@',
    zone: 'C',
    category: 'culture',
    price: '€',
    bestWindow: 'Calm Midday',
    lat: 41.4030,
    lng: 2.1948,
    mapsQuery: 'Museu Can Framis, Carrer de Roc Boronat 116, Barcelona',
    why: 'Atmospheric 18th-century woolen factory transformed into a serene contemporary Catalan painting museum near La Pau.'
  },
  {
    id: 'v-encants',
    name: 'Mercat dels Encants',
    barri: 'Glòries',
    zone: 'C',
    category: 'shopping',
    price: '€',
    bestWindow: 'Mon/Wed/Fri/Sat AM',
    lat: 41.4013,
    lng: 2.1862,
    mapsQuery: 'Mercat dels Encants, Carrer de los Castillejos 158, Barcelona',
    why: 'Europe’s oldest flea market under a soaring golden mirrored canopy — vintage furniture, vinyl, antiques & street food.'
  },
  {
    id: 'v-mercat-sant-antoni',
    name: 'Mercat de Sant Antoni',
    barri: 'Sant Antoni',
    zone: 'C',
    category: 'shopping',
    price: '€',
    bestWindow: 'Morning / Sun Books',
    lat: 41.3789,
    lng: 2.1617,
    mapsQuery: 'Mercat de Sant Antoni, Carrer del Comte d Urgell 1, Barcelona',
    why: 'Restored 1882 iron-cross market hall for fresh produce, local clothes, and Barcelona’s iconic Sunday vintage book fair.'
  },
  {
    id: 'v-verdi-shops',
    name: 'Carrer de Verdi & Astúries Boutiques',
    barri: 'Gràcia',
    zone: 'C',
    category: 'shopping',
    price: '€€',
    bestWindow: 'Afternoon',
    lat: 41.4034,
    lng: 2.1566,
    mapsQuery: 'Carrer de Verdi, Vila de Gracia, Barcelona',
    why: 'Gràcia’s creative pedestrian spine lined with local designers, indie bookstores, ceramics, and zero chain-store crowds.'
  },
  {
    id: 'v-casa-vicens',
    name: 'Casa Vicens Gaudí',
    barri: 'Gràcia',
    zone: 'C',
    category: 'tourist',
    price: '€€',
    bestWindow: 'Morning',
    lat: 41.4035,
    lng: 2.1507,
    mapsQuery: 'Casa Vicens Gaudi, Carrer de les Carolines 20, Barcelona',
    why: 'Gaudí’s colorful first residential masterpiece — far more peaceful than Passeig de Gràcia landmarks.'
  },
  {
    id: 'v-sant-pau',
    name: 'Recinte Modernista de Sant Pau',
    barri: 'Guinardó / Sagrada',
    zone: 'C',
    category: 'tourist',
    price: '€€',
    bestWindow: 'Morning / Midday',
    lat: 41.4117,
    lng: 2.1744,
    mapsQuery: 'Recinte Modernista de Sant Pau, Carrer de Sant Antoni Maria Claret 167, Barcelona',
    why: 'World’s largest Art Nouveau complex — sunlit garden pavilions, mosaic domes, and underground tunnels without huge queues.'
  },
  {
    id: 'v-three-marks',
    name: 'Three Marks Coffee',
    barri: 'Fort Pienc / Glòries',
    zone: 'C',
    category: 'coffee',
    price: '€',
    bestWindow: 'Morning',
    lat: 41.3976,
    lng: 2.1812,
    mapsQuery: 'Three Marks Coffee, Carrer d Ausias Marc 151, Barcelona',
    why: 'Two-story minimalist specialty coffee roaster near Glòries & Monumental (13 min from La Pau on L2).'
  },
  {
    id: 'v-slowmov',
    name: 'SlowMov Coffee Roasters',
    barri: 'Gràcia',
    zone: 'C',
    category: 'coffee',
    price: '€',
    bestWindow: 'Morning',
    lat: 41.4027,
    lng: 2.1579,
    mapsQuery: 'SlowMov, Carrer de Luis Antunez 18, Barcelona',
    why: 'Beloved Gràcia micro-roastery serving precision pour-overs and silky flat whites on a quiet side street.'
  },
  {
    id: 'v-nomad-frutas',
    name: 'Nomad Frutas Selectas (Roasters’ Home)',
    barri: 'Poblenou',
    zone: 'C',
    category: 'coffee',
    price: '€',
    bestWindow: 'Morning / Midday',
    lat: 41.3983,
    lng: 2.1959,
    mapsQuery: 'Nomad Frutas Selectas, Carrer de Pujades 95, Barcelona',
    why: 'Nomad’s flagship industrial roastery & tasting bar in Poblenou — 14 min direct on L4 from La Pau.'
  },
  {
    id: 'v-espai-joliu',
    name: 'Espai Joliu',
    barri: 'Poblenou',
    zone: 'C',
    category: 'coffee',
    price: '€€',
    bestWindow: 'Morning / Afternoon',
    lat: 41.3991,
    lng: 2.1973,
    mapsQuery: 'Espai Joliu, Carrer de Badajoz 95, Barcelona',
    why: 'Plant-filled industrial loft combining specialty Nomad coffee, independent magazines, ceramics, and homemade cakes.'
  },
  {
    id: 'v-hidden-coffee',
    name: 'Hidden Coffee Roasters',
    barri: 'Les Corts',
    zone: 'C',
    category: 'coffee',
    price: '€',
    bestWindow: 'Morning / Midday',
    lat: 41.3894,
    lng: 2.1342,
    mapsQuery: 'Hidden Coffee Roasters, Carrer de Constanca, Les Corts, Barcelona',
    why: 'One of Spain’s most acclaimed specialty roasters — clean scandi-style espresso bar steps from L’Illa Diagonal.'
  },
  {
    id: 'v-syra-gracia',
    name: 'Syra Coffee (Gràcia Flagship)',
    barri: 'Gràcia',
    zone: 'C',
    category: 'coffee',
    price: '€',
    bestWindow: 'Morning Walk',
    lat: 41.4020,
    lng: 2.1597,
    mapsQuery: 'Syra Coffee, Carrer de Siracusa 13, Barcelona',
    why: 'The tiny original 2015 storefront that launched Barcelona’s favorite grab-and-go specialty espresso & banana bread.'
  },
  {
    id: 'v-cafe-cometa',
    name: 'Café Cometa',
    barri: 'Sant Antoni',
    zone: 'C',
    category: 'coffee',
    price: '€',
    bestWindow: 'Morning / Afternoon',
    lat: 41.3774,
    lng: 2.1628,
    mapsQuery: 'Cafe Cometa, Carrer del Parlament 20, Barcelona',
    why: 'Sunlit Sant Antoni neighborhood staple serving smooth specialty lattes, cold brew, and carrot cake on Parlament.'
  },
  {
    id: 'v-origo-bakery',
    name: 'Origo Bakery (Sourdough & Coffee)',
    barri: 'Gràcia',
    zone: 'C',
    category: 'coffee',
    price: '€',
    bestWindow: 'Morning',
    lat: 41.4034,
    lng: 2.1583,
    mapsQuery: 'Origo Bakery, Carrer de Milà i Fontanals 9, Barcelona',
    why: 'Cult Scandinavian-Catalan bakery famed for cardamom buns, country loaves, and dialed-in specialty espresso.'
  },

  // ================= ZONE D — HIGH GROUND (Collserola, Tibidabo, Bunkers) =================
  {
    id: 'v-mirablau',
    name: 'Mirablau · Panoramic Bar & Restaurant',
    barri: 'Tibidabo Slope',
    zone: 'D',
    category: 'drinking',
    price: '€€',
    bestWindow: 'Sunset / Dusk',
    lat: 41.4163,
    lng: 2.1322,
    mapsQuery: 'Mirablau, Placa del Doctor Andreu, Barcelona',
    why: 'Iconic glass-walled hillside cocktail terrace perched halfway up Tibidabo overlooking the entire illuminated city.'
  },
  {
    id: 'v-la-venta',
    name: 'Restaurant La Venta',
    barri: 'Tibidabo Foothills',
    zone: 'D',
    category: 'restaurants',
    price: '€€€',
    bestWindow: 'Weekend Lunch',
    lat: 41.4161,
    lng: 2.1319,
    mapsQuery: 'Restaurant La Venta, Placa del Doctor Andreu, Barcelona',
    why: 'Century-old modernist conservatory & garden terrace serving refined Catalan classics right beside the Tibidabo funicular.'
  },
  {
    id: 'v-cosmocaixa',
    name: 'CosmoCaixa Science Museum',
    barri: 'Collserola Foothills',
    zone: 'D',
    category: 'culture',
    price: '€',
    bestWindow: 'Weekend Midday',
    lat: 41.4130,
    lng: 2.1312,
    mapsQuery: 'CosmoCaixa, Carrer d Isaac Newton 26, Barcelona',
    why: 'Europe’s finest interactive science museum with a real flooded Amazon rainforest inside a modernist brick hall.'
  },
  {
    id: 'v-bunkers',
    name: 'MUHBA Turó de la Rovira (Bunkers)',
    barri: 'El Carmel',
    zone: 'D',
    category: 'tourist',
    price: 'Free',
    bestWindow: 'Morning / Pre-Close',
    lat: 41.4191,
    lng: 2.1617,
    mapsQuery: 'Bunkers del Carmel MUHBA Turo de la Rovira, Barcelona',
    why: 'Unmatched 360° panoramic hillcrest overlooking Eixample, Sagrada Família, and the sea (closes ~17:30 winter / 19:30 summer).'
  },
  {
    id: 'v-tibidabo-temple',
    name: 'Temple Expiatori del Sagrat Cor',
    barri: 'Tibidabo Summit',
    zone: 'D',
    category: 'tourist',
    price: 'Free',
    bestWindow: 'Weekend Morning',
    lat: 41.4225,
    lng: 2.1188,
    mapsQuery: 'Temple Expiatori del Sagrat Cor, Tibidabo, Barcelona',
    why: 'Soaring 512m summit Neo-Gothic basilica with panoramic terraces above the clouds & vintage Tibidabo Ferris wheel.'
  },
  {
    id: 'v-carretera-aigues',
    name: 'Carretera de les Aigües Ridge Trail',
    barri: 'Collserola',
    zone: 'D',
    category: 'parks',
    price: 'Free',
    bestWindow: 'Weekend Morning',
    lat: 41.4125,
    lng: 2.1095,
    mapsQuery: 'Carretera de les Aigues, Collserola, Barcelona',
    why: 'Flat 9km dirt balcony trail tracing the mountainside with non-stop Mediterranean & skyline views.'
  },
  {
    id: 'v-foix-sarria',
    name: 'Foix de Sarrià (Historic Pastries & Coffee)',
    barri: 'Upper Sarrià',
    zone: 'D',
    category: 'coffee',
    price: '€€',
    bestWindow: 'Weekend Pre-Hike',
    lat: 41.4004,
    lng: 2.1214,
    mapsQuery: 'Foix de Sarria, Placa de Sarria 12, Barcelona',
    why: 'Iconic 1886 modernist patisserie & espresso bar at the gateway to Collserola hikes — legendary xuixos & croissants.'
  },

  // ================= ZONE E — PARKS (Montjuïc, Ciutadella, Park Güell Buffer, Horta) =================
  {
    id: 'v-martinez',
    name: 'Terraza Martínez',
    barri: 'Montjuïc Miramar',
    zone: 'E',
    category: 'restaurants',
    price: '€€€',
    bestWindow: 'Weekend Lunch',
    lat: 41.3698,
    lng: 2.1714,
    mapsQuery: 'Martinez Barcelona, Carretera de Miramar 38, Barcelona',
    why: 'Sun-drenched Montjuïc hillside institution for wood-fired paella, vermut, and sweeping port views.'
  },
  {
    id: 'v-salts-montjuic',
    name: 'Salts Terrassa · Montjuïc',
    barri: 'Montjuïc Olympic Pool',
    zone: 'E',
    category: 'drinking',
    price: '€',
    bestWindow: 'Sunny Afternoon',
    lat: 41.3690,
    lng: 2.1652,
    mapsQuery: 'Salts Terrassa Bar Montjuic, Av. de Miramar 31, Barcelona',
    why: 'Casual open-air terrace behind the iconic 1992 Olympic diving pool with postcard views across all of Barcelona.'
  },
  {
    id: 'v-caseta-migdia',
    name: 'La Caseta del Migdia',
    barri: 'Montjuïc Pine Grove',
    zone: 'E',
    category: 'drinking',
    price: '€',
    bestWindow: 'Golden Hour (Seasonal)',
    lat: 41.3621,
    lng: 2.1612,
    mapsQuery: 'La Caseta del Migdia, Mirador del Migdia, Barcelona',
    why: 'Bohemian pine-shaded hillside kiosk with cold beers, grilled sardines, and golden sunset vistas over the sea.'
  },
  {
    id: 'v-mnac',
    name: 'MNAC · Museu Nacional d’Art',
    barri: 'Montjuïc',
    zone: 'E',
    category: 'culture',
    price: '€€',
    bestWindow: 'Weekend Midday',
    lat: 41.3687,
    lng: 2.1536,
    mapsQuery: 'Museu Nacional d Art de Catalunya MNAC, Palau Nacional, Barcelona',
    why: 'World’s greatest collection of Romanesque frescoes + Catalan Modernisme inside the grand Montjuïc palace.'
  },
  {
    id: 'v-miro',
    name: 'Fundació Joan Miró',
    barri: 'Montjuïc',
    zone: 'E',
    category: 'culture',
    price: '€€',
    bestWindow: 'Midday',
    lat: 41.3686,
    lng: 2.1599,
    mapsQuery: 'Fundacio Joan Miro, Parc de Montjuic, Barcelona',
    why: 'Josep Lluís Sert’s luminous white modernist museum & rooftop sculpture terrace immersed in Montjuïc pines.'
  },
  {
    id: 'v-mies-pavilion',
    name: 'Mies van der Rohe Pavilion',
    barri: 'Montjuïc Foot',
    zone: 'E',
    category: 'culture',
    price: '€',
    bestWindow: 'Late Morning',
    lat: 41.3706,
    lng: 2.1500,
    mapsQuery: 'Mies van der Rohe Pavilion, Av. de Francesc Ferrer i Guardia 7, Barcelona',
    why: 'Iconic 1929 travertine, onyx & reflecting-pool modernist pavilion — serene architectural perfection.'
  },
  {
    id: 'v-castell-montjuic',
    name: 'Castell de Montjuïc',
    barri: 'Montjuïc Summit',
    zone: 'E',
    category: 'tourist',
    price: '€',
    bestWindow: 'Clear Morning',
    lat: 41.3636,
    lng: 2.1656,
    mapsQuery: 'Castell de Montjuic, Carretera de Montjuic 66, Barcelona',
    why: '17th-century star fortress with 360° rampart walks over the Mediterranean harbor and city grid.'
  },
  {
    id: 'v-costa-llobera',
    name: 'Jardins de Mossèn Costa i Llobera',
    barri: 'Montjuïc Cliff',
    zone: 'E',
    category: 'parks',
    price: 'Free',
    bestWindow: 'Midday Refuge',
    lat: 41.3687,
    lng: 2.1723,
    mapsQuery: 'Jardins de Mossen Costa i Llobera, Carretera de Miramar, Barcelona',
    why: 'Sun-warmed cliffside botanical garden of 800+ cacti & palms overlooking the harbor — quiet even on busy weekends.'
  },
  {
    id: 'v-laberint-horta',
    name: 'Parc del Laberint d’Horta',
    barri: 'Horta',
    zone: 'E',
    category: 'parks',
    price: '€',
    bestWindow: 'Weekend Midday',
    lat: 41.4391,
    lng: 2.1462,
    mapsQuery: 'Parc del Laberint d Horta, Passeig dels Castanyers 1, Barcelona',
    why: 'Barcelona’s oldest 1791 neoclassical estate garden with a real sculpted cypress hedge maze.'
  },
  {
    id: 'v-ciutadella',
    name: 'Parc de la Ciutadella & Cascada',
    barri: 'Ciutadella',
    zone: 'E',
    category: 'parks',
    price: 'Free',
    bestWindow: 'Morning / Dusk Edge',
    lat: 41.3881,
    lng: 2.1860,
    mapsQuery: 'Parc de la Ciutadella, Passeig de Picasso 21, Barcelona',
    why: 'Grand 19th-century ornamental fountain, boating lake & palm lawns — direct 17 min ride on L4 from La Pau.'
  },
  {
    id: 'v-brew-coffee',
    name: 'Brew Coffee (Arc de Triomf / Ciutadella)',
    barri: 'Ciutadella Edge',
    zone: 'E',
    category: 'coffee',
    price: '€',
    bestWindow: 'Morning / Midday',
    lat: 41.3941,
    lng: 2.1773,
    mapsQuery: 'Brew Coffee, Carrer de Roger de Flor 102, Barcelona',
    why: 'Warm neighborhood specialty coffee bar minutes from Arc de Triomf & Parc de la Ciutadella — ideal pre-park flat white.'
  },
  {
    id: 'v-miro-cafe',
    name: 'Fundació Miró Courtyard Café',
    barri: 'Montjuïc',
    zone: 'E',
    category: 'coffee',
    price: '€€',
    bestWindow: 'Midday Refuge',
    lat: 41.3686,
    lng: 2.1599,
    mapsQuery: 'Fundacio Joan Miro Cafe, Parc de Montjuic, Barcelona',
    why: 'Tranquil white modernist courtyard espresso & lunch pause shaded by Montjuïc olive trees.'
  }
];

function distMeters(lat1, lng1, lat2, lng2) {
  const dLat = (lat2 - lat1) * 111320;
  const dLng = (lng2 - lng1) * 111320 * Math.cos((lat1 * Math.PI) / 180);
  return Math.hypot(dLat, dLng);
}

export function getVettedForZone(zoneId, activityFilter = null, vettedCatFilter = 'all') {
  let list = VETTED_SPOTS.filter(v => v.zone === zoneId);
  if (vettedCatFilter && vettedCatFilter !== 'all') {
    list = list.filter(v => v.category === vettedCatFilter);
  } else if (activityFilter && ACTIVITY_TO_VETTED[activityFilter]) {
    const allowed = new Set(ACTIVITY_TO_VETTED[activityFilter]);
    list = list.filter(v => allowed.has(v.category));
  }
  return list;
}

export function getVettedNearSpot(spot, limit = 4) {
  if (!spot) return [];
  const scored = VETTED_SPOTS
    .map(v => ({ venue: v, dist: Math.round(distMeters(spot.lat, spot.lng, v.lat, v.lng)) }))
    .filter(x => x.dist <= 1100 || x.venue.zone === spot.zone)
    .sort((a, b) => {
      const aClose = a.dist <= 950 ? 0 : 1;
      const bClose = b.dist <= 950 ? 0 : 1;
      if (aClose !== bClose) return aClose - bClose;
      return a.dist - b.dist;
    });
  return scored.slice(0, limit);
}

export function buildVettedGoogleMapsUrl(venue) {
  const q = encodeURIComponent(venue.mapsQuery || `${venue.name}, ${venue.barri}, Barcelona`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

const LA_PAU = { lat: 41.4234, lng: 2.2051 };

export function estimateVenueTransitFromLaPau(venue) {
  const m = distMeters(LA_PAU.lat, LA_PAU.lng, venue.lat, venue.lng);
  const km = m / 1000;
  let line = 'L2 / L4';
  if (venue.zone === 'A' || venue.barri.includes('Poblenou') || venue.barri.includes('Born') || venue.barri.includes('Barceloneta') || venue.barri.includes('Ciutadella')) {
    line = 'L4';
  } else if (venue.zone === 'D' || venue.barri.includes('Sarrià')) {
    line = 'L2→FGC';
  } else if (venue.barri.includes('Sant Antoni') || venue.barri.includes('Eixample') || venue.barri.includes('Montjuïc') || venue.barri.includes('Poble-sec') || venue.barri.includes('Glòries') || venue.barri.includes('Fort Pienc')) {
    line = 'L2';
  }
  const mins = Math.max(9, Math.min(48, Math.round(7 + km * 4.1 + (venue.zone === 'D' ? 9 : 0))));
  return { mins, line };
}

export function evaluateVettedSpotNow(venue, { hour, dayType, season, weather } = {}) {
  const isRaining = Boolean(weather?.isRaining);
  const isWeekend = dayType === 'weekend';
  const sunsetH = season === 'summer' ? 21.3 : 17.5;
  const pastSunset = hour >= sunsetH;
  const isIndoor = ['culture', 'shopping', 'coffee', 'restaurants', 'drinking'].includes(venue.category) && !venue.name.toLowerCase().includes('beach') && !venue.name.toLowerCase().includes('terrace') && !venue.name.toLowerCase().includes('terrassa');

  let score = 62;
  let status = 'good';
  let badge = null;

  switch (venue.category) {
    case 'coffee':
      if (hour >= 7.5 && hour < 12.5) { score = 96; status = 'prime'; badge = '✨ Prime Now'; }
      else if (hour >= 12.5 && hour < 17.5) { score = 84; status = 'prime'; badge = '☕ Open Now'; }
      else if (hour >= 17.5 && hour < 19.2) { score = 50; status = 'good'; badge = 'Closing Soon'; }
      else { score = 20; status = 'later'; badge = 'Opens AM'; }
      break;
    case 'drinking':
      if (hour >= 18.0 || hour < 2.0) { score = 97; status = 'prime'; badge = hour >= 21.5 || hour < 2.0 ? '🌙 Hot Tonight' : '✨ Prime Now'; }
      else if (hour >= 12.0 && hour < 15.0 && (venue.bestWindow.toLowerCase().includes('vermut') || venue.bestWindow.toLowerCase().includes('sunny') || venue.bestWindow.toLowerCase().includes('afternoon'))) {
        score = 88; status = 'prime'; badge = '✨ Vermut Hour';
      } else if (hour >= 15.0 && hour < 18.0) { score = 74; status = 'good'; badge = 'Golden Hour Soon'; }
      else { score = 28; status = 'later'; badge = 'Best Evening'; }
      break;
    case 'restaurants':
      if (hour >= 12.5 && hour <= 15.8) { score = 94; status = 'prime'; badge = '✨ Lunch Prime'; }
      else if (hour >= 19.2 && hour <= 23.2) { score = 96; status = 'prime'; badge = '✨ Dinner Prime'; }
      else if (hour >= 9.0 && hour < 12.5 && venue.bestWindow.toLowerCase().includes('morning')) { score = 90; status = 'prime'; badge = '✨ Morning Pick'; }
      else if (hour > 23.2 || hour < 8.5) { score = 34; status = 'later'; badge = 'Kitchen Closed'; }
      else { score = 66; status = 'good'; badge = 'Tapas / Aperitif'; }
      break;
    case 'culture':
      if (hour >= 10.0 && hour < 19.5) { score = 90; status = 'prime'; badge = '✨ Open Now'; }
      else if (hour >= 19.5 && hour <= 22.5 && (venue.id === 'v-palau-musica' || venue.id === 'v-cines-verdi')) { score = 95; status = 'prime'; badge = '✨ Evening Show'; }
      else { score = 26; status = 'later'; badge = 'Opens 10:00'; }
      break;
    case 'shopping':
      if (hour >= 10.0 && hour < 20.5) {
        score = isWeekend && venue.zone === 'B' && hour >= 12 && hour <= 17 ? 58 : 88;
        status = score >= 80 ? 'prime' : 'good';
        badge = score >= 80 ? '✨ Open Now' : 'Busy Midday';
      } else { score = 18; status = 'later'; badge = 'Shops Closed'; }
      break;
    case 'tourist':
      if (hour >= 7.5 && hour < 10.5) { score = 95; status = 'prime'; badge = '✨ Quiet Window'; }
      else if (pastSunset && (venue.zone === 'D' || venue.zone === 'E')) { score = 15; status = 'later'; badge = 'Dark / Closed'; }
      else if (hour >= 10.5 && hour < 17.0 && venue.zone === 'B') { score = 54; status = 'good'; badge = 'Peak Crowds'; }
      else if (pastSunset && venue.zone === 'B') { score = 78; status = 'good'; badge = '✨ Lit Facades'; }
      else { score = 84; status = 'prime'; badge = '✨ Great Light'; }
      break;
    case 'parks':
      if (pastSunset) { score = 22; status = 'later'; badge = 'Daylight Best'; }
      else if (isWeekend && hour >= 11.5 && hour < sunsetH - 0.5) { score = 96; status = 'prime'; badge = '✨ Crowd Refuge'; }
      else if (hour >= 7.5 && hour < 11.5) { score = 94; status = 'prime'; badge = '✨ Fresh Morning'; }
      else { score = 82; status = 'prime'; badge = '✨ Open Now'; }
      break;
  }

  if (isRaining && isIndoor && score > 45) {
    score = Math.min(100, score + 10);
    if (status === 'prime') badge = '☔ Indoor Prime';
  } else if (isRaining && !isIndoor) {
    score = Math.max(12, score - 25);
  }

  return { score, status, badge };
}

export function buildUserRouteGoogleMapsUrl(venues) {
  if (!venues || !venues.length) return `https://www.google.com/maps/@41.3945,2.1635,13z`;
  const last = venues[venues.length - 1];
  const waypoints = venues.slice(0, -1).map(v => `${v.lat},${v.lng}`).join('|');
  const wpParam = waypoints ? `&waypoints=${encodeURIComponent(waypoints)}` : '';
  return `https://www.google.com/maps/dir/?api=1&origin=${LA_PAU.lat},${LA_PAU.lng}&destination=${last.lat},${last.lng}${wpParam}&travelmode=transit`;
}

