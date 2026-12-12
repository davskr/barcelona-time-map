// Real Google Gemini 2.5 Flash (Thinking Mode) Chat Client + Local Reasoning Fallback
// Stores API key strictly in browser localStorage (never committed to repo).

import { SPOTS, ZONES, AREA_TYPES, HOME_LOCATION, SEASONS, formatHour } from './data.js?v=10';
import { getTransitFromLaPau, handlePlanConversation, WEEKDAYS } from './concierge.js?v=10';
import { liveProviders, getNearbyBicingSummary } from './providers.js?v=10';

const STORAGE_KEY = 'bcn_map_gemini_api_key';
const MODEL_ID = 'gemini-2.5-flash';

export function getSavedGeminiKey() {
  try {
    return localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveGeminiKey(key) {
  try {
    const clean = (key || '').trim();
    if (clean) localStorage.setItem(STORAGE_KEY, clean);
    else localStorage.removeItem(STORAGE_KEY);
    return clean;
  } catch {
    return '';
  }
}

export function hasGeminiKey() {
  return getSavedGeminiKey().length > 10;
}

function buildLiveSystemPrompt(context, currentPlan) {
  const wd = WEEKDAYS[context.dayIndex] || WEEKDAYS[0];
  const season = SEASONS[context.season] || SEASONS.winter;
  const w = liveProviders.weather;
  const mar = liveProviders.marine;
  const air = liveProviders.airQuality;
  const homeBicing = getNearbyBicingSummary(HOME_LOCATION.lat, HOME_LOCATION.lng, 550);

  const spotCatalog = SPOTS.map(s => {
    const tr = getTransitFromLaPau(s.id);
    return `${s.id} | ${s.name} | Zone ${s.zone} | ${s.areaType} | ${tr.mins}m ${tr.line} (${tr.route}) | best: ${s.bestLabel}`;
  }).join('\n');

  const weatherSummary = w
    ? `${w.condition}, ${w.temp}°C (feels ${w.feelsLike}°C), wind ${w.windKmh} km/h, rain chance ${w.rainChance}%, today's sunrise ${w.sunrise?.label || '—'}, sunset ${w.sunset?.label || '—'}`
    : `Estimated ${season.label} sunset ~${formatHour(season.sunset)}`;

  const marineSummary = mar?.seaTemp ? `Sea ${mar.seaTemp}°C, waves ${mar.waveM}m` : 'N/A';
  const airSummary = air?.aqi != null ? `EAQI ${air.aqi} (${air.aqiLabel}), UV ${air.uv}` : 'N/A';
  const bicingSummary = homeBicing
    ? `${homeBicing.totalBikes} bikes (${homeBicing.totalEbikes} e-bikes), ${homeBicing.totalSlots} docks within 550m of La Pau`
    : 'N/A';

  return `You are Oriol, a warm, sharp, hyper-local Barcelona concierge built into David's interactive 3D Barcelona Five-Zone Time Map.

USER & HOME CONTEXT:
- Home base: ${HOME_LOCATION.name} (${HOME_LOCATION.metro}, Sant Martí — direct L4 to Coast/Poblenou/Born/Gràcia, direct L2 to Clot/Sagrada/Passeig de Gràcia/Sant Antoni/Paral·lel).
- Active map time: ${wd.full} ${formatHour(context.hour)} (${context.dayType}, ${season.label}).
- Live Barcelona Weather: ${weatherSummary}.
- Live Mediterranean Sea: ${marineSummary}. Live Air: ${airSummary}.
- Live Bicing near La Pau: ${bicingSummary}.
${currentPlan ? `- Current active plan on map: ${currentPlan.title} (${currentPlan.stops.map(s => s.spot.name).join(' -> ')}).` : ''}

FIVE-ZONE CADENCE RULES:
- Zone A (Coastline): Prime early weekend AM & lit workweek evenings (outer boardwalk Bogatell–Fòrum). Avoid Barceloneta at weekend midday.
- Zone B (Downtown): Engineered for deliberate evening plans & urban energy; skip peak weekend midday crowds.
- Zone C (Villages): Repeat local habits, low-decision dinners & midday lunches (Poblenou, El Clot, Gràcia, Sant Antoni, Poble-sec, Sarrià, Sants).
- Zone D (High Ground): Collserola, Tibidabo, Bunkers — strictly daylight; drops off the map after winter sunset (~17:21–17:30) due to unlit trails & gate closures.
- Zone E (Parks): Restorative middle ground; hillside gardens lock at dusk (perimeter only after dark).

CURATED MAP SPOTS CATALOG (use exact IDs in your JSON):
${spotCatalog}

INSTRUCTIONS:
1. Think carefully about daylight, sunset/closing gates, live weather, crowd waves, and real travel time from La Pau.
2. Always recommend 2 to 3 concrete, sequenced spots from the catalog above (matching their exact "id"), OR if the user asks for options by category, group 2-3 distinct spots per destination type!
3. Respond ONLY with a valid JSON object matching this exact schema (no markdown code fences):
{
  "reply": "Warm, concise conversational response (2-4 sentences) referencing the live time, weather, and La Pau transit.",
  "planTitle": "Short punchy title for the route",
  "stops": [
    { "spotId": "exact-id-from-catalog", "timeLabel": "18:15", "note": "Why this stop fits right now & quick local tip." }
  ],
  "followUps": ["Short follow-up prompt 1", "Short follow-up prompt 2", "Short follow-up prompt 3"]
}`;
}

/**
 * Calls real Gemini 2.5 Flash with Thinking enabled, returning { reply, thoughts, plan, followUps, poweredBy }.
 * Falls back cleanly to a transparent local reasoning engine when no API key is configured.
 */
export async function askGeminiConcierge({ userText, chatHistory, context, currentPlan }) {
  const apiKey = getSavedGeminiKey();

  // If no API key yet, run transparent local reasoning with realistic brief thinking feel
  if (!apiKey) {
    await new Promise(r => setTimeout(r, 420));
    const local = handlePlanConversation(userText, context, currentPlan);
    const wd = WEEKDAYS[context.dayIndex] || WEEKDAYS[0];
    const w = liveProviders.weather;
    const s = SEASONS[context.season] || SEASONS.winter;
    const thoughts = [
      `Checked active time: ${wd.full} ${formatHour(context.hour)} (${context.season}, sunset ~${formatHour(s.sunset)}).`,
      w ? `Live Open-Meteo: ${w.condition}, ${w.temp}°C, wind ${w.windKmh} km/h.` : 'Using seasonal daylight profile.',
      `Anchored transit radius from Home · La Pau (L2 Purple / L4 Yellow) and filtered out dark/closed or peak-crowd zones.`,
      `Sequenced ${local.plan.stops.length} stops: ${local.plan.stops.map(st => `${st.spot.name} (${st.transit.mins}m ${st.transit.line})`).join(' → ')}.`
    ].join('\n');

    return {
      reply: local.reply,
      thoughts,
      plan: local.plan,
      followUps: local.followUps,
      poweredBy: 'local'
    };
  }

  // Real Gemini 2.5 Flash call with Thinking enabled!
  const systemInstruction = buildLiveSystemPrompt(context, currentPlan);
  const recentTurns = (chatHistory || []).slice(-6).map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }]
  }));
  recentTurns.push({ role: 'user', parts: [{ text: userText }] });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_ID}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents: recentTurns,
        generationConfig: {
          temperature: 0.7,
          thinkingConfig: {
            includeThoughts: true,
            thinkingBudget: 1024
          }
        }
      })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `Gemini API HTTP ${res.status}`);
    }

    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const thoughtParts = [];
    const answerParts = [];

    for (const p of parts) {
      if (p.thought && p.text) thoughtParts.push(p.text.trim());
      else if (p.text) answerParts.push(p.text);
    }

    const thoughts = thoughtParts.join('\n\n').trim() || null;
    const rawAnswer = answerParts.join('\n').trim();

    // Parse JSON payload (strip accidental markdown fences if present)
    const cleaned = rawAnswer.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    let parsed = null;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) {
        try { parsed = JSON.parse(match[0]); } catch { parsed = null; }
      }
    }

    if (parsed && Array.isArray(parsed.stops) && parsed.stops.length) {
      const resolvedStops = parsed.stops
        .map((st, idx) => {
          const spot = SPOTS.find(s => s.id === st.spotId)
            || SPOTS.find(s => s.name.toLowerCase().includes((st.spotId || '').toLowerCase()));
          if (!spot) return null;
          return {
            step: idx + 1,
            role: idx === 0 ? 'Start' : idx === parsed.stops.length - 1 ? 'Finish' : 'Then',
            hour: Math.min(23.25, context.hour + idx * 1.25),
            timeLabel: st.timeLabel || formatHour(Math.min(23.25, context.hour + idx * 1.25)),
            spot,
            zone: ZONES.find(z => z.id === spot.zone),
            area: AREA_TYPES.find(a => a.id === spot.areaType),
            transit: getTransitFromLaPau(spot.id),
            note: st.note || spot.tip
          };
        })
        .filter(Boolean);

      return {
        reply: parsed.reply || 'Here is your Gemini-planned Barcelona route from La Pau:',
        thoughts,
        plan: resolvedStops.length ? {
          title: parsed.planTitle || 'Gemini Barcelona Route',
          prefs: currentPlan?.prefs || {},
          stops: resolvedStops
        } : currentPlan,
        followUps: Array.isArray(parsed.followUps) && parsed.followUps.length
          ? parsed.followUps.slice(0, 4)
          : ['Make it quieter', 'Closer to La Pau', 'Swap for fresh spots'],
        poweredBy: 'gemini'
      };
    }

    // If Gemini returned plain prose without JSON, display it gracefully
    return {
      reply: rawAnswer || 'I thought through your request — try asking for a 2- or 3-stop route from La Pau!',
      thoughts,
      plan: currentPlan,
      followUps: ['Build a 3-stop evening plan', 'Quieter option near La Pau', 'Swap spots'],
      poweredBy: 'gemini'
    };
  } catch (err) {
    // Graceful fallback if API key is invalid or network fails
    const local = handlePlanConversation(userText, context, currentPlan);
    return {
      reply: `${local.reply}\n\n(Gemini API note: ${err.message} — fell back to instant local planner.)`,
      thoughts: `Gemini API call failed (${err.message}). Computed local time-layered route from La Pau instead.`,
      plan: local.plan,
      followUps: local.followUps,
      poweredBy: 'fallback'
    };
  }
}
