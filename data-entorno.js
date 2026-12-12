// =====================================================================
// BAÚL CIFRADO DE DATOS PRIVADOS (Candado, Wi-Fi, Acceso y Contacto)
// Para cambiar la contraseña o añadir los Wi-Fi, abre "generador-clave.html"
// en tu ordenador y pega aquí el bloque generado.
// =====================================================================
const ENCRYPTED_VAULT = {"v":1,"iter":12000,"salt":"GM4KJ47HXgUAVA8vaAkc0Q==","nonce":"HO48k/b2WpEtMt8yCu07QQ==","mac":"1JtEA+E4vJzmVLgwZqV8inHI1Om5qfzxxgjSyNBrKko=","data":"U7lzu48iLMl/pFlCiGPwPFXJ7JRvq/4m9agNBjyKv7uS0OcibOf22Gg4no6KMteqk89NWXYG1Ex0SGivx4YpYyDyKm269vjJEvQVgFraFHAYx/mz0YtWbhoeKnQVmrzhwPZb0d4EzrjToGHJVkzY4tpx+3VP1zF0A9CceUEkC/tyICHzNr4TtKIIgWONuYERSPmULKt9YqqmbkKdXG3dh1LZTpaMSw6paKFcmuBnqs1KTBDD2Q6wqT+2OBrFbmrYdEkU+xjf2P/4roiRLcGZ/vih/K5BFwpbTylQYL54C7t/kyCLaHdLI8QYygou9Gl1fyOI2dZtiAurI04lKzR9VwC2mf2G6NR5zBOgtGZiNQJ+GdAB+Xk0mhUdqfQnzxhclG7QVzc3e+q6BRSwU9AXSuNnzyOX6tIVE7JO1iS4R09tG3fZV0n8haLtrjR2OtJVqpX9HerCVyj7x3s5o7d6RkDuyyFAoI118VoXp4T/0rW3/CmmvTtrqx8xW4DaK6+Y2l07g+jdk+J7+cyZDyYBDptYpppSdla/PXoI16EVhgqbH/CV8/ulVKd4ZgNLU0tqyekSdyhGNTajLhNdM0cafHx8N4waZ62JhDqBD9SjuA2Jx3eLWNq632sqATvDV8cQ/dVdlu94+fJof75Sv0lsgQN7tdNu6Im+fcl1yXb68A3QmE8aaCpXrNuF1ujm8hD5TGM5eEoH"};

// Datos públicos de los apartamentos (sin claves ni información privada)
const APARTMENTS_PUBLIC = {
  masia: {
    id: "masia",
    name: "La Masía",
    coffeeImg: "cafetera-italiana-apartamento-la-masia-casanova-del-monjo.png"
  },
  agudes: {
    id: "agudes",
    name: "Les Agudes",
    coffeeImg: "cafetera-dolce-gusto-apartamento-les-agudes-casanova-del-monjo.png"
  }
};

// =====================================================================
// CATEGORÍAS DE EXPLORA LA ZONA
// =====================================================================
const ZONE_CATEGORIES = [
  { id: "all", icon: "compass" },
  { id: "gastronomia", icon: "utensils" },
  { id: "compras", icon: "shopping-bag" },
  { id: "rutas_naturaleza", icon: "mountain-snow" },
  { id: "playas", icon: "waves" },
  { id: "salud", icon: "heart-pulse" }
];

// =====================================================================
// LUGARES Y SERVICIOS VERIFICADOS (ARBÚCIES · MONTSENY)
// =====================================================================
const PLACES = [
  // --- SALUD Y EMERGENCIAS ---
  {
    id: "emergencias_112",
    categoria: "salud",
    tipo: "emergencia",
    phone: "112",
    emergencyCode: "42AX22/2589",
    nombre: {
      es: "Emergencias 112",
      cat: "Emergències 112",
      en: "Emergency 112",
      fr: "Urgences 112",
      de: "Notruf 112"
    },
    tiempo: {
      es: "24 h · Gratuito",
      cat: "24 h · Gratuït",
      en: "24/7 · Free",
      fr: "24h/24 · Gratuit",
      de: "24/7 · Kostenlos"
    },
    pueblo: {
      es: "Policía · Ambulancia · Bomberos",
      cat: "Policia · Ambulància · Bombers",
      en: "Police · Ambulance · Fire",
      fr: "Police · Ambulance · Pompiers",
      de: "Polizei · Krankenwagen · Feuerwehr"
    },
    descripcion: {
      es: "En caso de emergencia, llama al 112 e indica este código oficial de geolocalización de la masía (Casanova del Monjo · Arbúcies):",
      cat: "En cas d'emergència, truca al 112 i indica aquest codi oficial de geolocalització de la masia (Casanova del Monjo · Arbúcies):",
      en: "In an emergency, call 112 and give this official farmhouse geolocation code (Casanova del Monjo · Arbúcies):",
      fr: "En cas d'urgence, appelez le 112 et indiquez ce code officiel de géolocalisation du mas (Casanova del Monjo · Arbúcies) :",
      de: "Im Notfall 112 anrufen und diesen offiziellen Geolokalisierungscode des Hauses angeben (Casanova del Monjo · Arbúcies):"
    }
  },
  {
    id: "cap_arbucies",
    categoria: "salud",
    tipo: "cap",
    nombre: {
      es: "CAP d'Arbúcies (Centro de Salud)",
      cat: "CAP d'Arbúcies (Centre d'Atenció Primària)",
      en: "CAP d'Arbúcies (Medical Center)",
      fr: "CAP d'Arbúcies (Centre de Santé)",
      de: "CAP d'Arbúcies (Gesundheitszentrum)"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies · Passeig de l'Havana",
      cat: "Arbúcies · Passeig de l'Havana",
      en: "Arbúcies · Passeig de l'Havana",
      fr: "Arbúcies · Passeig de l'Havana",
      de: "Arbúcies · Passeig de l'Havana"
    },
    descripcion: {
      es: "Atención médica primaria y urgencias locales en el núcleo de Arbúcies.",
      cat: "Atenció mèdica primària i urgències locals al nucli d'Arbúcies.",
      en: "Primary healthcare and local medical assistance in Arbúcies.",
      fr: "Soins médicaux primaires et urgences locales au village d'Arbúcies.",
      de: "Medizinische Grundversorgung und lokale Notfälle in Arbúcies."
    },
    maps: "https://www.google.com/maps/search/CAP+Arb%C3%BAcies"
  },
  {
    id: "farmacia_camprodon",
    categoria: "salud",
    tipo: "farmacia",
    phone: "+34972860906",
    nombre: {
      es: "Farmàcia Jordi Xarles (C/ Camprodon)",
      cat: "Farmàcia Jordi Xarles (C/ Camprodon)",
      en: "Farmàcia Jordi Xarles (C/ Camprodon)",
      fr: "Pharmacie Jordi Xarles (C/ Camprodon)",
      de: "Apotheke Jordi Xarles (C/ Camprodon)"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies · C/ Francesc Camprodon, 22",
      cat: "Arbúcies · C/ Francesc Camprodon, 22",
      en: "Arbúcies · C/ Francesc Camprodon, 22",
      fr: "Arbúcies · C/ Francesc Camprodon, 22",
      de: "Arbúcies · C/ Francesc Camprodon, 22"
    },
    descripcion: {
      es: "Farmacia céntrica con atención farmacéutica y primeros auxilios.",
      cat: "Farmàcia cèntrica amb atenció farmacèutica i primers auxilis.",
      en: "Central pharmacy in town for medicines and first aid.",
      fr: "Pharmacie centrale pour médicaments et premiers secours.",
      de: "Zentrale Apotheke für Medikamente und Erste Hilfe."
    },
    maps: "https://www.google.com/maps/search/Farm%C3%A0cia+Xarles+Carrer+Francesc+Camprodon+22+Arb%C3%BAcies"
  },
  {
    id: "farmacia_folgueroles",
    categoria: "salud",
    tipo: "farmacia",
    phone: "+34972860444",
    nombre: {
      es: "Farmàcia Xavier Monge (C/ Folgueroles)",
      cat: "Farmàcia Xavier Monge (C/ Folgueroles)",
      en: "Farmàcia Xavier Monge (C/ Folgueroles)",
      fr: "Pharmacie Xavier Monge (C/ Folgueroles)",
      de: "Apotheke Xavier Monge (C/ Folgueroles)"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies · C/ Mossèn Segimon Folgueroles, 45",
      cat: "Arbúcies · C/ Mossèn Segimon Folgueroles, 45",
      en: "Arbúcies · C/ Mossèn Segimon Folgueroles, 45",
      fr: "Arbúcies · C/ Mossèn Segimon Folgueroles, 45",
      de: "Arbúcies · C/ Mossèn Segimon Folgueroles, 45"
    },
    descripcion: {
      es: "Segunda farmacia del municipio, con horario amplio habitual.",
      cat: "Segona farmàcia del municipi, amb horari ampli habitual.",
      en: "Second pharmacy in Arbúcies with convenient opening hours.",
      fr: "Deuxième pharmacie du village avec de larges horaires.",
      de: "Zweite Apotheke in Arbúcies mit großzügigen Öffnungszeiten."
    },
    maps: "https://www.google.com/maps/search/Farm%C3%A0cia+Xavier+Monge+Arb%C3%BAcies"
  },

  // --- RESTAURANTES ---
  {
    id: "moli_pipes",
    categoria: "gastronomia",
    tipo: "restaurante",
    nombre: {
      es: "El Molí de les Pipes",
      cat: "El Molí de les Pipes",
      en: "El Molí de les Pipes",
      fr: "El Molí de les Pipes",
      de: "El Molí de les Pipes"
    },
    tiempo: { es: "6 min", cat: "6 min", en: "6 min", fr: "6 min", de: "6 Min." },
    pueblo: {
      es: "Arbúcies · Junto a la riera",
      cat: "Arbúcies · Al costat de la riera",
      en: "Arbúcies · By the river",
      fr: "Arbúcies · Au bord de la rivière",
      de: "Arbúcies · Am Flussufer"
    },
    descripcion: {
      es: "Antiguo molino histórico rodeado de naturaleza. Cocina tradicional catalana y carnes a la brasa.",
      cat: "Antic molí històric envoltat de natura. Cuina tradicional catalana i carns a la brasa.",
      en: "Historic stone mill surrounded by nature. Traditional Catalan cuisine and grilled meats.",
      fr: "Ancien moulin historique en pleine nature. Cuisine catalane traditionnelle et grillades.",
      de: "Historische Mühle mitten in der Natur. Traditionelle katalanische Küche und Grillgerichte."
    },
    maps: "https://www.google.com/maps/search/Restaurant+El+Mol%C3%AD+de+les+Pipes+Arb%C3%BAcies"
  },
  {
    id: "hostal_montsoliu",
    categoria: "gastronomia",
    tipo: "restaurante",
    nombre: {
      es: "Restaurant Hostal Montsoliu",
      cat: "Restaurant Hostal Montsoliu",
      en: "Restaurant Hostal Montsoliu",
      fr: "Restaurant Hostal Montsoliu",
      de: "Restaurant Hostal Montsoliu"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies · C/ Francesc Camprodon, 90",
      cat: "Arbúcies · C/ Francesc Camprodon, 90",
      en: "Arbúcies · C/ Francesc Camprodon, 90",
      fr: "Arbúcies · C/ Francesc Camprodon, 90",
      de: "Arbúcies · C/ Francesc Camprodon, 90"
    },
    descripcion: {
      es: "Ambiente rústico y familiar con terraza. Cocina catalana, brasa y pizzas caseras.",
      cat: "Ambient rústic i familiar amb terrassa. Cuina catalana, brasa i pizzes casolanes.",
      en: "Rustic family-friendly spot with terrace. Catalan dishes, grilled meats and homemade pizzas.",
      fr: "Cadre rustique et familial avec terrasse. Cuisine catalane, grillades et pizzas maison.",
      de: "Rustikales, familienfreundliches Restaurant mit Terrasse. Katalanische Küche, Grill und Pizza."
    },
    maps: "https://www.google.com/maps/search/Hostal+Montsoliu+Arb%C3%BAcies"
  },
  {
    id: "pizzeria_el_niu",
    categoria: "gastronomia",
    tipo: "restaurante",
    nombre: {
      es: "Pizzeria El Niu",
      cat: "Pizzeria El Niu",
      en: "Pizzeria El Niu",
      fr: "Pizzeria El Niu",
      de: "Pizzeria El Niu"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies · C/ Francesc Camprodon",
      cat: "Arbúcies · C/ Francesc Camprodon",
      en: "Arbúcies · C/ Francesc Camprodon",
      fr: "Arbúcies · C/ Francesc Camprodon",
      de: "Arbúcies · C/ Francesc Camprodon"
    },
    descripcion: {
      es: "Pizzas artesanas, pasta fresca de elaboración propia y opción para llevar a la casa.",
      cat: "Pizzes artesanes, pasta fresca d'elaboració pròpia i opció per emportar a la casa.",
      en: "Artisanal pizzas, fresh homemade pasta and takeaway option to enjoy back at the house.",
      fr: "Pizzas artisanales, pâtes fraîches maison et plats à emporter pour manger au gîte.",
      de: "Hausgemachte Pizza, frische Pasta und auch zum Mitnehmen ins Ferienhaus."
    },
    maps: "https://www.google.com/maps/search/Pizzeria+El+Niu+Arb%C3%BAcies"
  },
  {
    id: "la_corbadora",
    categoria: "gastronomia",
    tipo: "restaurante",
    nombre: {
      es: "Restaurant La Corbadora",
      cat: "Restaurant La Corbadora",
      en: "Restaurant La Corbadora",
      fr: "Restaurant La Corbadora",
      de: "Restaurant La Corbadora"
    },
    tiempo: { es: "6 min", cat: "6 min", en: "6 min", fr: "6 min", de: "6 Min." },
    pueblo: {
      es: "Arbúcies · Junto al Parc de la Corbadora",
      cat: "Arbúcies · Al costat del Parc de la Corbadora",
      en: "Arbúcies · Next to Parc de la Corbadora",
      fr: "Arbúcies · Près du Parc de la Corbadora",
      de: "Arbúcies · Am Parc de la Corbadora"
    },
    descripcion: {
      es: "Cocina tradicional de proximidad junto a la riera y zona verde ideal para pasear.",
      cat: "Cuina tradicional de proximitat al costat de la riera i zona verda ideal per passejar.",
      en: "Traditional local cuisine next to the river and green picnic park.",
      fr: "Cuisine traditionnelle locale près de la rivière et du parc verdoyant.",
      de: "Traditionelle regionale Küche direkt am Fluss und am grünen Park."
    },
    maps: "https://www.google.com/maps/search/Restaurant+La+Corbadora+Arb%C3%BAcies"
  },

  // --- SUPERMERCADOS Y PASTELERÍAS ---
  {
    id: "bonpreu",
    categoria: "compras",
    tipo: "supermercado",
    nombre: {
      es: "Supermercado Bonpreu",
      cat: "Supermercat Bonpreu",
      en: "Bonpreu Supermarket",
      fr: "Supermarché Bonpreu",
      de: "Supermarkt Bonpreu"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies · Ctra. GI-552, km 16,35",
      cat: "Arbúcies · Ctra. GI-552, km 16,35",
      en: "Arbúcies · Ctra. GI-552, km 16.35",
      fr: "Arbúcies · Ctra. GI-552, km 16,35",
      de: "Arbúcies · Ctra. GI-552, km 16,35"
    },
    descripcion: {
      es: "Supermercado amplio y completo con fruta, verdura, carnicería, charcutería y pescadería.",
      cat: "Supermercat ampli i complet amb fruita, verdura, carnisseria, xarcuteria i peixateria.",
      en: "Full-size supermarket with fresh produce, butcher, deli and fish counter.",
      fr: "Grand supermarché complet avec fruits, légumes, boucherie, charcuterie et poissonnerie.",
      de: "Großer Supermarkt mit frischem Obst, Gemüse, Metzgerei, Feinkost und Fischtheke."
    },
    maps: "https://www.google.com/maps/search/Bonpreu+Arb%C3%BAcies"
  },
  {
    id: "bonarea",
    categoria: "compras",
    tipo: "supermercado",
    nombre: {
      es: "bonÀrea",
      cat: "bonÀrea",
      en: "bonÀrea",
      fr: "bonÀrea",
      de: "bonÀrea"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies · C/ Camprodon, 52-56",
      cat: "Arbúcies · C/ Camprodon, 52-56",
      en: "Arbúcies · C/ Camprodon, 52-56",
      fr: "Arbúcies · C/ Camprodon, 52-56",
      de: "Arbúcies · C/ Camprodon, 52-56"
    },
    descripcion: {
      es: "Ideal para carnes para barbacoa, embutidos, quesos y básicos a muy buen precio.",
      cat: "Ideal per a carns per a barbacoa, embotits, formatges i bàsics a molt bon preu.",
      en: "Great for BBQ meats, local cold cuts, cheese and everyday essentials.",
      fr: "Idéal pour les viandes à barbecue, charcuteries, fromages et produits du quotidien.",
      de: "Ideal für Grillfleisch, Wurstwaren, Käse und Dinge des täglichen Bedarfs."
    },
    maps: "https://www.google.com/maps/search/bonArea+Arb%C3%BAcies"
  },
  {
    id: "la_sirena",
    categoria: "compras",
    tipo: "supermercado",
    nombre: {
      es: "La Sirena (Congelados)",
      cat: "La Sirena (Congelats)",
      en: "La Sirena (Frozen Foods)",
      fr: "La Sirena (Surgelés)",
      de: "La Sirena (Tiefkühlkost)"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies · C/ del Castell, 98",
      cat: "Arbúcies · C/ del Castell, 98",
      en: "Arbúcies · C/ del Castell, 98",
      fr: "Arbúcies · C/ del Castell, 98",
      de: "Arbúcies · C/ del Castell, 98"
    },
    descripcion: {
      es: "Tienda especializada en congelados de calidad: pescado, marisco, verduras y platos preparados.",
      cat: "Botiga especialitzada en congelats de qualitat: peix, marisc, verdures i plats preparats.",
      en: "Specialty frozen food store: seafood, fish, vegetables and ready-to-cook meals.",
      fr: "Magasin spécialisé en surgelés de qualité : poissons, fruits de mer, légumes et plats cuisinés.",
      de: "Fachgeschäft für hochwertige Tiefkühlkost: Fisch, Meeresfrüchte, Gemüse und Fertiggerichte."
    },
    maps: "https://www.google.com/maps/search/La+Sirena+Arb%C3%BAcies"
  },
  {
    id: "pastisseria_ayma",
    categoria: "compras",
    tipo: "panaderia",
    nombre: {
      es: "Pastisseria Aymà",
      cat: "Pastisseria Aymà",
      en: "Pastisseria Aymà (Bakery)",
      fr: "Pâtisserie Aymà",
      de: "Konditorei Aymà"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies · C/ Major, 12",
      cat: "Arbúcies · C/ Major, 12",
      en: "Arbúcies · C/ Major, 12",
      fr: "Arbúcies · C/ Major, 12",
      de: "Arbúcies · C/ Major, 12"
    },
    descripcion: {
      es: "Pastelería tradicional del pueblo con cocas, tartas, bollería y opciones saladas.",
      cat: "Pastisseria tradicional del poble amb coques, pastissos, brioixeria i opcions salades.",
      en: "Traditional village bakery with Catalan cocas, cakes, pastries and savory bites.",
      fr: "Pâtisserie traditionnelle du village : cocas, gâteaux, viennoiseries et encas salés.",
      de: "Traditionelle Dorfbäckerei mit katalanischem Gebäck, Kuchen und herzhaften Snacks."
    },
    maps: "https://www.google.com/maps/search/Pastisseria+Aym%C3%A0+Arb%C3%BAcies"
  },
  {
    id: "pastisseria_mir",
    categoria: "compras",
    tipo: "panaderia",
    nombre: {
      es: "Pastisseria Mir",
      cat: "Pastisseria Mir",
      en: "Pastisseria Mir (Historic Bakery)",
      fr: "Pâtisserie Mir",
      de: "Konditorei Mir"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies · C/ Francesc Camprodon",
      cat: "Arbúcies · C/ Francesc Camprodon",
      en: "Arbúcies · C/ Francesc Camprodon",
      fr: "Arbúcies · C/ Francesc Camprodon",
      de: "Arbúcies · C/ Francesc Camprodon"
    },
    descripcion: {
      es: "Pastelería histórica familiar famosa por su pa de pessic (bizcocho) y dulces artesanos.",
      cat: "Pastisseria històrica familiar famosa pel seu pa de pessic i dolços artesans.",
      en: "Historic family bakery famous for its traditional sponge cake (pa de pessic) and artisan sweets.",
      fr: "Pâtisserie familiale historique célèbre pour son pa de pessic et ses douceurs artisanales.",
      de: "Historische Familienkonditorei, berühmt für ihren Biskuit (Pa de Pessic) und feines Gebäck."
    },
    maps: "https://www.google.com/maps/search/Pastisseria+Mir+Arb%C3%BAcies"
  },
  {
    id: "bazar_repsol",
    categoria: "compras",
    tipo: "bazar",
    nombre: {
      es: "Bazar (junto a Gasolinera Repsol)",
      cat: "Basar (al costat de la Benzinera Repsol)",
      en: "Bazaar / Variety Store (next to Repsol)",
      fr: "Bazar (à côté de la station Repsol)",
      de: "Basar / Gemischtwaren (neben Repsol)"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies · Junto a la Gasolinera Repsol",
      cat: "Arbúcies · Al costat de la Benzinera Repsol",
      en: "Arbúcies · Next to Repsol Gas Station",
      fr: "Arbúcies · À côté de la station Repsol",
      de: "Arbúcies · Neben der Repsol-Tankstelle"
    },
    descripcion: {
      es: "Bazar amplio justo al lado de la Repsol, muy práctico para cualquier imprevisto, útiles de barbacoa, cargadores o menaje.",
      cat: "Basar ampli just al costat de la Repsol, molt pràctic per a qualsevol imprevist, estris de barbacoa, carregadors o parament.",
      en: "Large variety store right next to Repsol—handy for BBQ supplies, chargers, beach gear or any last-minute essentials.",
      fr: "Grand bazar juste à côté de Repsol, très pratique pour tout imprévu, accessoires barbecue ou chargeurs.",
      de: "Großer Basar direkt neben Repsol – praktisch für Grillzubehör, Ladegeräte oder kleine Besorgungen."
    },
    maps: "https://www.google.com/maps/search/Bazar+Repsol+Arb%C3%BAcies"
  },
  {
    id: "gasolinera_repsol",
    categoria: "compras",
    tipo: "gasolinera",
    nombre: {
      es: "Gasolinera Repsol",
      cat: "Benzinera Repsol",
      en: "Repsol Gas Station",
      fr: "Station-service Repsol",
      de: "Repsol Tankstelle"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies · Ctra. GI-552, km 16,3",
      cat: "Arbúcies · Ctra. GI-552, km 16,3",
      en: "Arbúcies · Ctra. GI-552, km 16.3",
      fr: "Arbúcies · Ctra. GI-552, km 16,3",
      de: "Arbúcies · Ctra. GI-552, km 16,3"
    },
    descripcion: {
      es: "Estación de servicio Repsol con tienda, carburante y servicios junto a la entrada del pueblo.",
      cat: "Estació de servei Repsol amb botiga, carburant i serveis a l'entrada del poble.",
      en: "Repsol service station with convenience shop and fuel right at the town entrance.",
      fr: "Station-service Repsol avec boutique et carburant à l'entrée du village.",
      de: "Repsol-Tankstelle mit Shop und Service direkt am Ortseingang."
    },
    maps: "https://www.google.com/maps/search/Gasolinera+Repsol+Arb%C3%BAcies"
  },
  {
    id: "gasolinera_bonarea",
    categoria: "compras",
    tipo: "gasolinera",
    badge: {
      es: "24 h",
      cat: "24 h",
      en: "24/7",
      fr: "24h/24",
      de: "24/7"
    },
    nombre: {
      es: "Gasolinera bonÀrea",
      cat: "Benzinera bonÀrea",
      en: "bonÀrea Gas Station",
      fr: "Station-service bonÀrea",
      de: "bonÀrea Tankstelle"
    },
    tiempo: { es: "6 min", cat: "6 min", en: "6 min", fr: "6 min", de: "6 Min." },
    pueblo: {
      es: "Arbúcies · Polígon Pont Cremat, 2",
      cat: "Arbúcies · Polígon Pont Cremat, 2",
      en: "Arbúcies · Polígon Pont Cremat, 2",
      fr: "Arbúcies · Polígon Pont Cremat, 2",
      de: "Arbúcies · Polígon Pont Cremat, 2"
    },
    descripcion: {
      es: "Gasolinera autoservicio abierta 24 horas con precios muy económicos.",
      cat: "Benzinera d'autoservei oberta 24 hores amb preus molt econòmics.",
      en: "24/7 self-service gas station with very competitive fuel prices.",
      fr: "Station libre-service ouverte 24h/24 avec des tarifs très avantageux.",
      de: "24/7-Selbstbedienungstankstelle mit sehr günstigen Kraftstoffpreisen."
    },
    maps: "https://www.google.com/maps/search/Gasolinera+bonArea+Arb%C3%BAcies"
  },

  // --- RUTAS, NATURALEZA Y ACTIVIDADES ---
  {
    id: "cavallaventura",
    categoria: "rutas_naturaleza",
    tipo: "hipica",
    badge: {
      es: "Reservar antes",
      cat: "Reservar abans",
      en: "Book ahead",
      fr: "Réserver avant",
      de: "Vorab buchen"
    },
    nombre: {
      es: "Hípica Cavallaventura",
      cat: "Hípica Cavallaventura",
      en: "Cavallaventura Horse Riding",
      fr: "Centre Équestre Cavallaventura",
      de: "Reitzentrum Cavallaventura"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies · C/ Torrent del Minyó",
      cat: "Arbúcies · C/ Torrent del Minyó",
      en: "Arbúcies · C/ Torrent del Minyó",
      fr: "Arbúcies · C/ Torrent del Minyó",
      de: "Arbúcies · C/ Torrent del Minyó"
    },
    descripcion: {
      es: "Rutas guiadas a caballo y experiencias ecuestres por el Parque Natural del Montseny.",
      cat: "Rutes guiades a cavall i experiències eqüestres pel Parc Natural del Montseny.",
      en: "Guided horseback rides and equestrian experiences in the Montseny Natural Park.",
      fr: "Balades guidées à cheval et expériences équestres dans le Parc Naturel du Montseny.",
      de: "Geführte Ausritte und Reiterlebnisse im Naturpark Montseny."
    },
    maps: "https://www.google.com/maps/search/Cavallaventura+Arb%C3%BAcies"
  },
  {
    id: "salt_dona_aigua",
    categoria: "rutas_naturaleza",
    tipo: "gorg",
    nombre: {
      es: "Salt de la Dona d'Aigua & Gorg Nou",
      cat: "Salt de la Dona d'Aigua i Gorg Nou",
      en: "Salt de la Dona d'Aigua & Gorg Nou",
      fr: "Cascade Dona d'Aigua & Gorg Nou",
      de: "Wasserfall Dona d'Aigua & Gorg Nou"
    },
    tiempo: { es: "6 min", cat: "6 min", en: "6 min", fr: "6 min", de: "6 Min." },
    pueblo: {
      es: "Riera d'Arbúcies",
      cat: "Riera d'Arbúcies",
      en: "Riera d'Arbúcies",
      fr: "Riera d'Arbúcies",
      de: "Riera d'Arbúcies"
    },
    descripcion: {
      es: "El salto de agua más emblemático del valle, rodeado de bosque y pozas naturales.",
      cat: "El salt d'aigua més emblemàtic de la vall, envoltat de bosc i gorgs naturals.",
      en: "The valley's most iconic waterfall, surrounded by forest and natural river pools.",
      fr: "La cascade la plus emblématique de la vallée, entourée de forêt et de bassins naturels.",
      de: "Der bekannteste Wasserfall des Tals, umgeben von Wald und natürlichen Flussbecken."
    },
    maps: "https://www.google.com/maps/search/Salt+de+la+Dona+d'Aigua+Arb%C3%BAcies"
  },
  {
    id: "salt_la_nou",
    categoria: "rutas_naturaleza",
    tipo: "gorg",
    nombre: {
      es: "Salt de la Nou y pozas de la Riera",
      cat: "Salt de la Nou i gorgs de la Riera",
      en: "Salt de la Nou Waterfall",
      fr: "Cascade Salt de la Nou",
      de: "Wasserfall Salt de la Nou"
    },
    tiempo: { es: "8 min", cat: "8 min", en: "8 min", fr: "8 min", de: "8 Min." },
    pueblo: {
      es: "Valle de Arbúcies",
      cat: "Vall d'Arbúcies",
      en: "Arbúcies Valley",
      fr: "Vallée d'Arbúcies",
      de: "Tal von Arbúcies"
    },
    descripcion: {
      es: "Salto natural escondido en el bosque con agua fresca del Montseny, ideal para un paseo corto.",
      cat: "Salt natural amagat al bosc amb aigua fresca del Montseny, ideal per a una passejada curta.",
      en: "Hidden forest waterfall with crisp Montseny spring water, ideal for a short walk.",
      fr: "Cascade cachée en forêt aux eaux fraîches du Montseny, idéale pour une courte balade.",
      de: "Versteckter Waldwasserfall mit frischem Montseny-Wasser, ideal für einen kurzen Spaziergang."
    },
    maps: "https://www.google.com/maps/search/Salt+de+la+Nou+Arb%C3%BAcies"
  },
  {
    id: "ruta_fonts",
    categoria: "rutas_naturaleza",
    tipo: "paseo",
    badge: {
      es: "Ideal familias",
      cat: "Ideal famílies",
      en: "Family-friendly",
      fr: "Idéal familles",
      de: "Familienfreundlich"
    },
    nombre: {
      es: "Ruta de les Fonts i Riera d'Arbúcies",
      cat: "Ruta de les Fonts i Riera d'Arbúcies",
      en: "Fonts & Riera d'Arbúcies Trail",
      fr: "Sentier des Fontaines et de la Riera",
      de: "Quellen- und Flussweg Arbúcies"
    },
    tiempo: { es: "5 min", cat: "5 min", en: "5 min", fr: "5 min", de: "5 Min." },
    pueblo: {
      es: "Arbúcies",
      cat: "Arbúcies",
      en: "Arbúcies",
      fr: "Arbúcies",
      de: "Arbúcies"
    },
    descripcion: {
      es: "Paseo llano y sombreado bordeando el río entre esclusas, puentes y fuentes naturales.",
      cat: "Passeig pla i ombrejat vorejant la riera entre rescloses, ponts i fonts naturals.",
      en: "Flat, shady riverside walk passing bridges, small dams and natural springs.",
      fr: "Promenade plate et ombragée le long de la rivière, entre ponts et sources naturelles.",
      de: "Flacher, schattiger Spazierweg am Fluss entlang mit Brücken und Naturquellen."
    },
    maps: "https://www.google.com/maps/search/Passeig+de+la+Riera+Arb%C3%BAcies"
  },
  {
    id: "castell_montsoriu",
    categoria: "rutas_naturaleza",
    tipo: "castillo",
    badge: {
      es: "Reservar entrada",
      cat: "Reservar entrada",
      en: "Book tickets",
      fr: "Réserver billet",
      de: "Tickets buchen"
    },
    nombre: {
      es: "Castell de Montsoriu",
      cat: "Castell de Montsoriu",
      en: "Montsoriu Castle",
      fr: "Château de Montsoriu",
      de: "Burg Montsoriu"
    },
    tiempo: { es: "20 min", cat: "20 min", en: "20 min", fr: "20 min", de: "20 Min." },
    pueblo: {
      es: "Montseny · La Selva",
      cat: "Montseny · La Selva",
      en: "Montseny · La Selva",
      fr: "Montseny · La Selva",
      de: "Montseny · La Selva"
    },
    descripcion: {
      es: "La gran fortaleza gótica de Cataluña con vistas increíbles. Requiere reserva previa y unos 40 min de subida a pie.",
      cat: "La gran fortalesa gòtica de Catalunya amb vistes espectaculars. Cal reserva prèvia i uns 40 min de pujada a peu.",
      en: "Catalonia's greatest Gothic castle with panoramic views. Advance booking required + ~40 min uphill walk.",
      fr: "La plus grande forteresse gothique de Catalogne. Réservation préalable requise + ~40 min de marche en montée.",
      de: "Kataloniens bedeutendste gotische Burg mit Panorama. Vorherige Buchung nötig + ca. 40 Min. Aufstieg."
    },
    maps: "https://www.google.com/maps/search/Castell+de+Montsoriu"
  },
  {
    id: "les_agudes_turo",
    categoria: "rutas_naturaleza",
    tipo: "cumbre",
    nombre: {
      es: "Cimas de Les Agudes y Turó de l'Home",
      cat: "Cims de Les Agudes i Turó de l'Home",
      en: "Les Agudes & Turó de l'Home Peaks",
      fr: "Sommets Les Agudes & Turó de l'Home",
      de: "Gipfel Les Agudes & Turó de l'Home"
    },
    tiempo: { es: "30 min", cat: "30 min", en: "30 min", fr: "30 min", de: "30 Min." },
    pueblo: {
      es: "Macizo del Montseny",
      cat: "Massís del Montseny",
      en: "Montseny Massif",
      fr: "Massif du Montseny",
      de: "Montseny-Massiv"
    },
    descripcion: {
      es: "Rutas de alta montaña (1.700 m) con vistas hasta el mar. Llevar calzado de montaña y madrugar los fines de semana.",
      cat: "Rutes d'alta muntanya (1.700 m) amb vistes fins al mar. Calçat adequat i matinar els caps de setmana.",
      en: "Mountain hikes (1,700 m) with views to the sea. Wear hiking shoes and arrive early on weekends.",
      fr: "Randonnées en montagne (1 700 m) avec vue jusqu'à la mer. Chaussures de marche conseillées.",
      de: "Bergwanderungen (1.700 m) mit Meerblick. Wanderschuhe tragen und am Wochenende früh starten."
    },
    maps: "https://www.google.com/maps/search/Les+Agudes+Montseny"
  },

  // --- PLAYAS ---
  {
    id: "platja_blanes",
    categoria: "playas",
    tipo: "playa",
    nombre: {
      es: "Playa de Blanes (Sa Palomera)",
      cat: "Platja de Blanes (Sa Palomera)",
      en: "Blanes Beach (Sa Palomera)",
      fr: "Plage de Blanes (Sa Palomera)",
      de: "Strand von Blanes (Sa Palomera)"
    },
    tiempo: { es: "35-40 min", cat: "35-40 min", en: "35-40 min", fr: "35-40 min", de: "35-40 Min." },
    pueblo: {
      es: "Blanes · Inicio de la Costa Brava",
      cat: "Blanes · Inici de la Costa Brava",
      en: "Blanes · Gateway to Costa Brava",
      fr: "Blanes · Porte de la Costa Brava",
      de: "Blanes · Tor zur Costa Brava"
    },
    descripcion: {
      es: "Amplia playa de arena dorada junto a la roca de Sa Palomera, con paseo marítimo, servicios y restaurantes.",
      cat: "Àmplia platja de sorra daurada al costat de la roca de Sa Palomera, amb passeig marítim, serveis i restaurants.",
      en: "Wide golden-sand beach by the iconic Sa Palomera rock, with promenade, full facilities and restaurants.",
      fr: "Grande plage de sable doré près du rocher de Sa Palomera, avec promenade, services et restaurants.",
      de: "Breiter goldener Sandstrand am Felsen Sa Palomera mit Promenade, Services und Restaurants."
    },
    maps: "https://www.google.com/maps/search/Platja+de+Blanes+Sa+Palomera"
  },
  {
    id: "cala_sant_francesc",
    categoria: "playas",
    tipo: "playa",
    nombre: {
      es: "Cala Sant Francesc · Blanes",
      cat: "Cala Sant Francesc · Blanes",
      en: "Cala Sant Francesc · Blanes",
      fr: "Cala Sant Francesc · Blanes",
      de: "Cala Sant Francesc · Blanes"
    },
    tiempo: { es: "40 min", cat: "40 min", en: "40 min", fr: "40 min", de: "40 Min." },
    pueblo: {
      es: "Blanes · Costa Brava Sur",
      cat: "Blanes · Costa Brava Sud",
      en: "Blanes · Southern Costa Brava",
      fr: "Blanes · Sud de la Costa Brava",
      de: "Blanes · Südliche Costa Brava"
    },
    descripcion: {
      es: "Cala de aguas cristalinas rodeada de pinos, perfecta para una escapada tranquila junto al mar.",
      cat: "Cala d'aigües cristal·lines envoltada de pins, perfecta per a una escapada tranquil·la vora el mar.",
      en: "Crystal-clear pine-framed cove, ideal for a peaceful coastal day trip.",
      fr: "Crique aux eaux cristallines bordée de pins, idéale pour une escapade paisible.",
      de: "Kristallklare, von Pinien gesäumte Bucht – perfekt für einen ruhigen Strandausflug."
    },
    maps: "https://www.google.com/maps/search/Cala+Bona+Sant+Francesc+Blanes"
  },
  {
    id: "tossa_de_mar",
    categoria: "playas",
    tipo: "playa",
    badge: {
      es: "Imprescindible",
      cat: "Imprescindible",
      en: "Must-see",
      fr: "Incontournable",
      de: "Sehenswert"
    },
    nombre: {
      es: "Tossa de Mar (Vila Vella y Playas)",
      cat: "Tossa de Mar (Vila Vella i Platges)",
      en: "Tossa de Mar (Old Town & Beaches)",
      fr: "Tossa de Mar (Vila Vella et Plages)",
      de: "Tossa de Mar (Altstadt & Strände)"
    },
    tiempo: { es: "50 min", cat: "50 min", en: "50 min", fr: "50 min", de: "50 Min." },
    pueblo: {
      es: "Tossa de Mar · Costa Brava",
      cat: "Tossa de Mar · Costa Brava",
      en: "Tossa de Mar · Costa Brava",
      fr: "Tossa de Mar · Costa Brava",
      de: "Tossa de Mar · Costa Brava"
    },
    descripcion: {
      es: "Uno de los pueblos costeros más bonitos de la Costa Brava, con su recinto medieval amurallado frente al mar y calas turquesa.",
      cat: "Un dels pobles costaners més bonics de la Costa Brava, amb el recinte medieval emmurallat davant del mar i cales turquesa.",
      en: "One of the prettiest towns on the Costa Brava, featuring a medieval walled old town right by turquoise coves.",
      fr: "L'un des plus beaux villages de la Costa Brava, avec sa cité médiévale fortifiée face aux criques turquoise.",
      de: "Einer der schönsten Orte der Costa Brava mit mittelalterlicher Altstadt direkt an türkisblauen Buchten."
    },
    maps: "https://www.google.com/maps/search/Tossa+de+Mar+Vila+Vella"
  }
];
