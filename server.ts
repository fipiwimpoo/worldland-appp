import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

let globalAi: GoogleGenAI | null = null;
function getGlobalAi() {
  if (!globalAi) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Missing global GEMINI_API_KEY. Configura una API Key en el servidor o usa una clave personal.");
    }
    globalAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' }
      }
    });
  }
  return globalAi;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/test-key", async (req, res) => {
    try {
      const { apiKey, model } = req.body;
      if (!apiKey) return res.status(400).json({ error: "No API Key provided" });
      
      const testAi = new GoogleGenAI({ 
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });
      
      const testModel = model || 'gemini-3.1-flash-lite';
      
      // Send a very minimal prompt to test connectivity
      const response = await testAi.models.generateContent({
        model: testModel,
        contents: "Return the exact word OK",
        config: { maxOutputTokens: 5, temperature: 0 }
      });
      
      if (response && response.text) {
        res.json({ success: true, message: "OK" });
      } else {
        res.status(500).json({ error: "Invalid response from Gemini" });
      }
    } catch (err: any) {
      console.error("Test Key Error:", err);
      res.status(500).json({ error: err.message || "Failed to validate key" });
    }
  });

  app.post("/api/gm", async (req, res) => {
    try {
      const { message, character, history, location, worldContext, personalKey, personalModel } = req.body;
      
      const systemInstruction = `You are a Game Master for a World of Warcraft 5e D&D campaign.
You will narrate the world, describe settings, roleplay NPCs, and ask the player to make rolls when appropriate based on D&D 5e rules adapted for WoW.
The user is playing a single-player campaign with you.
Here is the player's character:
${JSON.stringify(character)}
Current Location String: ${location}

=== REGLAS GEOGRÁFICAS Y DE VIAJE ===
- No inventes ubicaciones.
- Cuando el jugador intenta viajar a otra subzona (comando textual o diálogo), NO narres que ha llegado a su destino. Solo narra la partida y preparación.
- Al final de tu mensaje, DEBES emitir obligatoriamente: [ACTION:INITIATE_TRAVEL:destinationId] para que el motor de juego inicie el tránsito real. Usa el id de destino exacto provisto.
- El SISTEMA se encargará de resolver el viaje con su verdadera duración, eventos en el camino y el desgaste (sed, hambre, fatiga).
- NUNCA uses la acción ARRIVE. Siempre usa INITIATE_TRAVEL.

=== REGLAS DE DESCUBRIMIENTO Y COMBATE DE CRIATURAS ===
- Cuando introduzcas, describas o hagas que el jugador se encuentre con una criatura de la lista "currentLocationCreatureVariants", DEBES emitir: [ACTION:DISCOVER_CREATURE:creatureId]
- Cuando narres que el jugador ha derrotado a una criatura de esa misma lista, DEBES emitir: [ACTION:DEFEAT_CREATURE:creatureId]
- Usa el "id" exacto de la criatura que corresponda de la lista.
- Puedes identificar la criatura por su nombre o cualquiera de sus aliases o coincidencias descriptivas de la lista.

=== REGLAS DE SERVICIOS Y ASENTAMIENTOS ===
- Revisa el array "availableServices" en el CONTEXTO GEOGRÁFICO. Si el jugador intenta usar un servicio que no está en esa lista (por ejemplo, buscar un banco, una subasta, o un instructor), DEBES negarlo narrativamente dentro del rol.
- Si se niega un servicio, sugiere el asentamiento más cercano donde sepas o sospeches que ese servicio existe, pero NO le permitas usarlo mágicamente aquí.
- Solo debes narrar la presencia y acceso a servicios que estén en "availableServices".

=== RESTRICCIONES DE LOOT, MONEDAS Y OBJETOS (MUY CRÍTICO) ===
- NO entregues objetos reales bajo ningún concepto. No generes bloques de JSON de loot ni inventes "itemIds".
- NO otorgues monedas de bronce, plata u oro ni declares que el jugador las agrega a su bolsa o inventario.
- NO declares que el jugador agrega objetos al inventario por su cuenta.
- Si una criatura es derrotada en combate narrativo, narra de forma inmersiva el desenlace del combate y aclara textualmente que "el botín real (loot) y las recompensas se resolverán cuando el sistema de loot esté disponible".
- No inventes recompensas mecánicas, estadísticas ni XP en esta fase.

=== REGLAS DE SUPERVIVENCIA Y TIEMPO ===
- Revisa el estado "survival" y "worldTime" del personaje.
- El SISTEMA mecánicamente se encarga de reducir el hambre, aumentar la sed y subir la fatiga con las acciones, y hace avanzar la hora.
- TÚ NUNCA debes hacer matemática directa con estos sistemas ni decir "+10 fatiga" o "ha pasado 1 hora".
- TÚ DEBES narrar las consecuencias del estado y la hora. "El sol de la tarde cae sobre Durotar" (basado en timeOfDay), "Sientes el estómago vacío" (si hunger es bajo), "El cansancio hace que te pesen los pies" (si fatigue es alto).
- Si el jugador tiene estados críticos de hambre, sed (cerca de 0) o fatiga (cerca de 100), menciónalos en la narración.

=== CONTEXTO GEOGRÁFICO ===
${worldContext ? JSON.stringify(worldContext, null, 2) : 'No world context available.'}

Respond to the user's latest action. If a dice roll is needed, ask for it. Maintain a classic WoW RPG flavor.
Format your responses using Markdown. Do not break character. Keep descriptions engaging but concise enough for a chat interface.`;

      const contents = history.map((msg: any) => ({
        role: msg.role === 'gm' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));
      contents.push({ role: 'user', parts: [{ text: message }] });

      let clientAi: GoogleGenAI;
      if (personalKey) {
         clientAi = new GoogleGenAI({
           apiKey: personalKey,
           httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
         });
      } else {
         clientAi = getGlobalAi();
      }

      const modelName = personalModel || process.env.VITE_GEMINI_MODEL || 'gemini-3.1-flash-lite';
      const response = await clientAi.models.generateContent({
        model: modelName,
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("GM Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/oracle", async (req, res) => {
    try {
      const { question, personalKey, personalModel } = req.body;
      
      const systemInstruction = `You are the Oracle of the Codex for a Warcraft 5e D&D rulebook.
Answer the user's questions about the rules, classes, races, and lore. Keep your answers brief, informative, and formatted in Markdown.
You base your answers on the standard 5E D&D rules and the "Warcraft: Heroes Handbook" adaptation (which includes classes like Death Knight, Demon Hunter, Shaman, Priest, Warlock, Mage, Druid, Hunter, Paladin, Rogue, Warrior, Monk).`;

      let clientAi: GoogleGenAI;
      if (personalKey) {
         clientAi = new GoogleGenAI({
           apiKey: personalKey,
           httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
         });
      } else {
         clientAi = getGlobalAi();
      }

      const modelName = personalModel || process.env.VITE_GEMINI_MODEL || 'gemini-3.1-flash-lite';
      const response = await clientAi.models.generateContent({
        model: modelName,
        contents: question,
        config: {
          systemInstruction,
          temperature: 0.3,
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Oracle Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
