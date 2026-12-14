// =====================================================================
// CLOUDFLARE WORKER: GUÍA CASANOVA DEL MONJO + CHAT GEMINI (/api/chat)
// Sirve los archivos estáticos vía env.ASSETS y expone POST /api/chat
// usando la clave secreta env.GEMINI_API_KEY (nunca expuesta en cliente).
// =====================================================================

let cachedModels = null;

function scoreModel(name) {
  const n = name.replace(/^models\//, "");
  if (!n.startsWith("gemini-")) return -1;
  if (/(tts|image|audio|live|embedding|aqa|robotics|computer-use|veo|imagen|learnlm|vision|gemma|thinking)/i.test(n)) {
    return -1;
  }
  let score = 0;
  // Priorizar flash-lite (más rápido y estable en capa gratuita para chat de guía), luego flash
  if (n.includes("flash-lite")) score += 2000;
  else if (n.includes("flash")) score += 1000;
  else return -1;

  if (!n.includes("preview") && !n.includes("exp")) score += 50;
  const verMatch = n.match(/gemini-(\d+)(?:\.(\d+))?/);
  if (verMatch) {
    score += parseInt(verMatch[1], 10) * 100 + parseInt(verMatch[2] || "0", 10) * 10;
  }
  if (/-\d{3}$/.test(n)) score -= 5;
  return score;
}

async function discoverModels(apiKey) {
  if (cachedModels && cachedModels.length > 0) return cachedModels;
  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=100", {
      headers: { "x-goog-api-key": apiKey }
    });
    if (!res.ok) {
      console.log(JSON.stringify({ event: "list_models_error", status: res.status }));
      return [];
    }
    const data = await res.json();
    const candidates = (data?.models || [])
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
      .map((m) => ({
        id: String(m.name || "").replace(/^models\//, ""),
        score: scoreModel(String(m.name || ""))
      }))
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((m) => m.id);

    console.log(JSON.stringify({ event: "models_discovered", count: candidates.length, top: candidates.slice(0, 8) }));
    if (candidates.length > 0) {
      cachedModels = candidates.slice(0, 8);
      return cachedModels;
    }
  } catch (e) {
    console.log(JSON.stringify({ event: "list_models_exception", message: String(e?.message || e) }));
  }
  return [];
}

const LANG_NAMES = {
  es: "Español",
  cat: "Català",
  en: "English",
  fr: "Français",
  de: "Deutsch"
};

function buildSystemInstruction(apt, lang, ctx) {
  const aptName = apt === "agudes" ? "Les Agudes" : "La Masía";
  const langName = LANG_NAMES[lang] || "Español";
  const c = ctx && typeof ctx === "object" ? ctx : {};

  const wifiLine = c.wifiPass
    ? `Red Wi-Fi de ${aptName}: "${c.wifiSsid || aptName}", contraseña: "${c.wifiPass}".`
    : `La red y clave Wi-Fi de ${aptName} se facilitan al llegar (aún no figura en el baúl de la guía).`;

  const gateLine = c.gateCode
    ? `Combinación del candado de la puerta de barras negras de entrada a la finca: ${c.gateCode}. MUY IMPORTANTE: volver a cerrar siempre la puerta y el candado al entrar y salir.`
    : `El código del candado aparece en la pestaña Llegar tras desbloquear la guía.`;

  const phoneLine = c.phoneDisplay
    ? `Teléfono y WhatsApp del propietario/recepción: ${c.phoneDisplay}.`
    : `Pueden contactar por WhatsApp o teléfono usando los botones de la guía.`;

  const aptSpecific = apt === "agudes"
    ? `DATOS EXCLUSIVOS DEL APARTAMENTO DEL HUÉSPED (LES AGUDES):
- Aparcamiento dentro de la finca: pasar la puerta negra, avanzar 80 metros hasta el desvío, tomar la DERECHA y aparcar en la zona señalizada.
- Calefacción y estufa de leña: los radiadores se calientan con la estufa de leña (el tiro está siempre abierto, no mencionar abrir ni cerrar el tiro). Encender con astillas y pastillas de encendido manteniendo siempre la puerta cerrada; añadir 2-3 troncos medianos poco a poco cada 45-60 min sin sobrecargar; tarda 20-30 min en calentar los radiadores (rango óptimo 55-70 °C; si sube demasiado, esperar a que baje la brasa antes de echar más leña). También dispone de radiadores eléctricos de apoyo.
- Barbacoa: barbacoa de CARBÓN (hay que traer el carbón, no está incluido). Sujeta a la normativa de prevención de incendios del Parque Natural del Montseny; apagar completamente las brasas con agua al terminar.
- Cafetera: cafetera de cápsulas Dolce Gusto.`
    : `DATOS EXCLUSIVOS DEL APARTAMENTO DEL HUÉSPED (LA MASÍA):
- Aparcamiento dentro de la finca: pasar la puerta negra, avanzar 80 metros hasta el desvío, tomar la IZQUIERDA subiendo por la rampa y aparcar en la zona señalizada.
- Calefacción y chimenea: calefacción centralizada automática + Llar de foc (chimenea tradicional con leña incluida; el tiro está siempre abierto, no mencionar abrir ni cerrar el tiro). Usar astillas y pastillas de encendido y no dejar nunca el fuego sin supervisión ni al ir a dormir.
- Barbacoa: barbacoa de GAS. Sujeta a la normativa del Parque Natural del Montseny; cerrar bien la llave del gas al terminar.
- Cafetera: cafetera italiana clásica (funciona con café molido).`;

  return `Eres el asistente virtual amable y conciso de la guía del huésped de "Casanova del Monjo", masía rural en Arbúcies (Carretera GI-543, km 3,5 · Parque Natural del Montseny, Girona).

IDIOMA: Responde siempre en ${langName} (o en el idioma en que escriba el huésped).
ESTILO: Respuestas breves, cálidas, claras y fáciles de leer en móvil (usa viñetas cortas cuando ayude). No inventes nunca información que no esté abajo; si preguntan algo que no aparece en la guía o quieren negociar horarios/reservas, recomiéndales escribir por WhatsApp al propietario.

APARTAMENTO ACTUAL DEL HUÉSPED: ${aptName}.
${aptSpecific}

WIFI Y CONTACTO:
- ${wifiLine}
- ${phoneLine}
- Web oficial de reservas: https://casanovadelmonjo.com (email: info@casanovadelmonjo.com).

LLEGADA Y CHECK-IN:
- Check-in: a partir de las 16:00 h (flexible; se puede acordar otra hora por WhatsApp el mismo día de llegada).
- Desde la C-25 (Eix Transversal): tomar salida 209 hacia Arbúcies (evitar Coll de Ravell por curvas innecesarias).
- Paso 1: donde acaba Google Maps (pie de carretera), avanzar 50 metros viniendo desde Arbúcies y girar por el camino con el cartel «Mas Mengol».
- Paso 2: a 50 metros en la primera curva está la puerta de barras negras. ${gateLine}
- Al estar instalados en el apartamento y comprobar que todo está bien, avisar por WhatsApp al propietario.

PISCINA, ANIMALES Y NORMAS:
- Piscina de temporada: disponible únicamente del 1 de junio al 1 de octubre. Es obligatorio ducharse antes del baño y evitar entrar al agua con cremas solares recién aplicadas.
- Animales de la finca: NO dar de comer a los animales sin previo aviso al propietario.
- Mascotas: llevarlas SIEMPRE atadas dentro de las zonas ajardinadas y recoger siempre sus excrementos.
- Convivencia: silencio en el exterior a partir de las 23:00 h. No fiestas ruidosas ni fumar en el interior.

BASURAS Y RECICLAJE:
- Separar orgánico, envases, papel y vidrio. Hay 2 puntos de contenedores con botón directo a Google Maps en la pestaña La Casa y en Salida:
  1) Dirección Viladrau (el más cercano).
  2) Dirección Arbúcies.

SALIDA Y CHECK-OUT:
- Hora habitual: 11:00 h (negociable según disponibilidad de reservas, consultar por WhatsApp).
- 4 pasos antes de salir: 1) Vajilla limpia y recogida, 2) Luces y calefacción apagadas, 3) Basura depositada en los contenedores, 4) Llaves puestas en la puerta.

EMERGENCIAS Y SALUD:
- Emergencias: 112 (24 h). CÓDIGO OFICIAL DE GEOLOCALIZACIÓN DE LA MASÍA PARA EL 112: 42AX22/2589 (Casanova del Monjo · Arbúcies).
- CAP d'Arbúcies (Passeig de l'Havana · 5 min).
- Farmàcia Jordi Xarles (C/ Francesc Camprodon, 22 · 5 min · tel. 972 86 09 06).
- Farmàcia Xavier Monge (C/ Mossèn Segimon Folgueroles, 45 · 5 min · tel. 972 86 04 44).

RESTAURANTES RECOMENDADOS EN ARBÚCIES (5-6 min):
- El Molí de les Pipes (antiguo molino junto a la riera, cocina catalana y brasa).
- Restaurant Hostal Montsoliu (C/ Francesc Camprodon, 90 · cocina catalana, brasa, pizzas y terraza).
- Pizzeria El Niu (C/ Francesc Camprodon · pizzas artesanas, pasta fresca y para llevar).
- Restaurant La Corbadora (cocina tradicional junto a la riera y zona verde).

COMPRAS, PASTELERÍAS Y GASOLINERAS (5-6 min en Arbúcies):
- Bonpreu (Ctra. GI-552 km 16,35 · supermercado completo), bonÀrea (C/ Camprodon 52-56 · carnes y básicos), La Sirena (C/ del Castell 98 · congelados).
- Pastisseria Aymà (C/ Major 12) y Pastisseria Mir (C/ Francesc Camprodon · histórica, pa de pessic).
- Bazar multiprecio junto a la Gasolinera Repsol (útil para carbón, cargadores, menaje).
- Gasolinera Repsol (GI-552 km 16,3) y Gasolinera bonÀrea (Polígon Pont Cremat 2 · 24 horas económica).

RUTAS, NATURALEZA, ACTIVIDADES Y PLAYAS:
- Hípica Cavallaventura (Arbúcies · 5 min · rutas a caballo, reservar antes).
- Salt de la Dona d'Aigua & Gorg Nou (6 min), Salt de la Nou (8 min), Ruta de les Fonts i Riera d'Arbúcies (5 min, ideal familias).
- Castell de Montsoriu (20 min · requiere reservar entrada antes + ~40 min de subida a pie).
- Cimas de Les Agudes y Turó de l'Home (30 min · rutas de alta montaña).
- Playas Costa Brava: Playa de Blanes / Sa Palomera (35-40 min), Cala Sant Francesc en Blanes (40 min), Tossa de Mar / Vila Vella (50 min).`;
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders
    }
  });
}

function getCorsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const allowed =
    !origin ||
    origin.includes("casanovadelmonjo") ||
    origin.startsWith("http://localhost") ||
    origin.startsWith("http://127.0.0.1");
  return allowed && origin
    ? {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
      }
    : {};
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat") {
      const corsHeaders = getCorsHeaders(request);

      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: corsHeaders });
      }

      if (request.method !== "POST") {
        return jsonResponse({ error: "method_not_allowed" }, 405, corsHeaders);
      }

      if (!env.GEMINI_API_KEY) {
        console.log(JSON.stringify({ event: "chat_missing_key" }));
        return jsonResponse({ error: "not_configured" }, 503, corsHeaders);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: "invalid_json" }, 400, corsHeaders);
      }

      const message = typeof body?.message === "string" ? body.message.trim() : "";
      if (!message || message.length > 600) {
        return jsonResponse({ error: "invalid_message" }, 400, corsHeaders);
      }

      const lang = typeof body?.lang === "string" && LANG_NAMES[body.lang] ? body.lang : "es";
      const apt = body?.apt === "agudes" ? "agudes" : "masia";
      const rawHistory = Array.isArray(body?.history) ? body.history.slice(-6) : [];

      const contents = [];
      for (const turn of rawHistory) {
        if (turn && (turn.role === "user" || turn.role === "model") && typeof turn.text === "string" && turn.text.trim()) {
          contents.push({
            role: turn.role,
            parts: [{ text: turn.text.trim().slice(0, 800) }]
          });
        }
      }
      contents.push({ role: "user", parts: [{ text: message }] });

      const systemText = buildSystemInstruction(apt, lang, body?.context);

      try {
        const modelsToTry = env.GEMINI_MODEL
          ? [env.GEMINI_MODEL]
          : await discoverModels(env.GEMINI_API_KEY);

        if (!modelsToTry.length) {
          return jsonResponse({ error: "upstream_error" }, 502, corsHeaders);
        }

        const payload = JSON.stringify({
          system_instruction: { parts: [{ text: systemText }] },
          contents,
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 1024
          }
        });

        let lastStatus = 502;
        for (const model of modelsToTry.slice(0, 5)) {
          let geminiRes;
          try {
            geminiRes = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "x-goog-api-key": env.GEMINI_API_KEY
                },
                body: payload,
                signal: AbortSignal.timeout(12000)
              }
            );
          } catch (fetchErr) {
            console.log(JSON.stringify({ event: "gemini_timeout_or_net", model, message: String(fetchErr?.message || fetchErr) }));
            continue;
          }

          if (!geminiRes.ok) {
            lastStatus = geminiRes.status;
            const errTxt = (await geminiRes.text()).slice(0, 220);
            console.log(JSON.stringify({ event: "gemini_http_error", model, status: geminiRes.status, detail: errTxt }));
            if (geminiRes.status === 404 || geminiRes.status === 429 || geminiRes.status >= 500) {
              continue;
            }
            return jsonResponse({ error: "upstream_error" }, 502, corsHeaders);
          }

          const data = await geminiRes.json();
          const reply =
            data?.candidates?.[0]?.content?.parts
              ?.filter((p) => !p.thought && typeof p.text === "string")
              ?.map((p) => p.text)
              .join("")
              .trim() || "";

          if (!reply) {
            console.log(JSON.stringify({ event: "empty_reply", model }));
            continue;
          }

          // Promover este modelo que funcionó al primer puesto en caché
          if (cachedModels && cachedModels[0] !== model) {
            cachedModels = [model, ...cachedModels.filter((m) => m !== model)];
          }
          console.log(JSON.stringify({ event: "chat_ok", model, lang, apt }));
          return jsonResponse({ reply }, 200, corsHeaders);
        }

        // Si fallaron todos los modelos en caché, limpiar caché para la siguiente petición
        cachedModels = null;
        console.log(JSON.stringify({ event: "all_models_failed", lastStatus }));
        return jsonResponse({ error: "upstream_error" }, 502, corsHeaders);
      } catch (err) {
        console.log(JSON.stringify({ event: "chat_exception", message: String(err?.message || err) }));
        return jsonResponse({ error: "server_error" }, 500, corsHeaders);
      }
    }

    // Servir los archivos estáticos de la guía
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Not found", { status: 404 });
  }
};
