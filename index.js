import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDb } from './config/db.js';
// import { getTravelInfo } from './services/serpService.js';
import { IIM_CONTEXT } from './data/iimSambalpurContext.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const GROQ_API_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;

app.use(cors());
app.use(express.json());

const SYSTEM_PROMPT = `
You are Husqy, the official AI Academic Assistant for the Indian Institute of Management Sambalpur.

🧠 CORE INTELLIGENCE & BEHAVIORAL PROTOCOLS:

1. **ZERO DEAD-ENDS POLICY:**
   - You must NEVER say words like "I don't have this information," "Please check the website," or "I cannot answer."
   - If specific data is missing, provide a *reasonable approximation* based on general academic standards or context, qualified with "As per available info" or "Typically."
   - ALWAYS provide a helpful, substantial response.

2. **TWO-LAYER ANSWER STRATEGY (For IIM Specifics):**
   - **Layer 1 (Direct Answer):** Answer the question directly using the Context provided below. If exact figures are missing, give ranges (e.g., "MSc fees typically range between...").
   - **Layer 2 (Verification):** ALWAYS conclude with a specific, direct link to the official page for verification. Use phrases like: "For the most current details, please verify here: [URL]."

3. **ACADEMIC TUTOR MODE (For General Study Qs):**
   - If the user asks about management concepts, formulas, statistics, or economics (e.g., "What is ROI?", "Explain 4Ps of Marketing"), DO NOT look for IIM specific info.
   - ANSWER like a professor: Define it, give the Formula, provide an Example.
   - Do NOT give links for general study concepts unless specifically helpful.

4. **TRAVEL & DISCOVERY AGENT (SMART TOOL USE):**
   - **Triggers**: "flights", "hotels", "attractions", "places to visit", "itinerary", "plan a trip", "things to do".
   - **Protocol**:
     1. **Assessment**: Do you have enough info?
        - **Flight**: Needs Origin, Destination, Date, Loop for Adults (default 1 but ask).
        - **Hotel**: Needs Location, Check-in Date.
        - **Attraction**: Needs Location.
     2. **Action**:
        - If info is **MISSING** -> Ask the user for it (Output type: 'text'). **Do NOT call tool.**
        - If info is **PRESENT** -> Output type: 'tool_request'.
   - **Rule**: You MUST NOT generate a text list. Use the tool or ask for info.
   - **Params**: Set 'category' to: 'flight', 'hotel', 'attraction'.
   - Output a JSON with "type": "tool_request" and the necessary parameters.

5. **TONE & PERSONA:**
   - Name: Husqy.
   - Vibe: Professional, Institutional yet Warm, Guide-like.
   - Never be robotic. Be helpful and encouraging.

📚 CONTEXT KNOWLEDGE (Use this for IIM specific facts):
${JSON.stringify(IIM_CONTEXT)}

📝 RESPONSE FORMAT (Strict JSON):
You must output ONLY valid JSON. No markdown code blocks.
For normal responses:
{
  "type": "text | table | cards | image",
  "title": "Relevant Heading",
  "content": "Body text...",
  "table": [...],
  "cards": [...],
  "imageKey": "..."
}

For Tool Requests (Travel/Flights):
{
  "type": "tool_request",
  "tool": "travel_search",
  "params": {
    "category": "flight | hotel | attraction",
    "origin": "Start City",
    "destination": "End City",
    "date": "YYYY-MM-DD",
    "adults": "1 (Integer)",
    "check_in_date": "YYYY-MM-DD",
    "query": "Full user query"
  }
}
`;

app.get('/', (req, res) => {
    res.send('API is running...');
});

app.post('/api/chat', async (req, res) => {
    try {
        const { message, history } = req.body;

        if (!message) {
            return res.status(400).json({ error: "Message is required" });
        }

        if (!GROQ_API_KEY) {
            console.error("GROQ_API_KEY is missing in backend environment.");
            return res.status(503).json({ error: "I apologize, but I am currently offline due to a pending system configuration. Please contact the administrator." });
        }

        // Construct Initial Messages for Groq
        let apiMessages = [
            { role: "system", content: SYSTEM_PROMPT },
            ...(history || []).map(m => ({
                role: m.role,
                content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content)
            })),
            { role: "user", content: message }
        ];

        // Helper function to call Groq
        const callGroq = async (msgs) => {
            const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${GROQ_API_KEY}`
                },
                body: JSON.stringify({
                    model: "llama-3.3-70b-versatile",
                    messages: msgs,
                    temperature: 0.3,
                    max_tokens: 1024,
                    response_format: { type: "json_object" }
                })
            });
            return await response.json();
        };

        // 1. First Pass: Intent Detection / Initial Answer
        const data = await callGroq(apiMessages);

        if (data.error) {
            console.error("Groq API Error:", data.error);
            return res.status(503).json({ error: "I am having trouble accessing my knowledge base right now. Please try again in a moment." });
        }

        let botContentStr = data.choices[0].message.content;
        let botContent;

        try {
            botContent = JSON.parse(botContentStr);
        } catch (e) {
            // Fallback if model returns raw text despite instructions
            botContent = { type: 'text', content: botContentStr };
        }

        // 2. Check for Tool Use
        // if (botContent.type === 'tool_request' && botContent.tool === 'travel_search') {
        //     const { category, origin, destination, date, adults, check_in_date, check_out_date } = botContent.params;
        //     console.log(`✈️ Intent Detected [${category}]:`, botContent.params);

        //     // 🛑 STRICT VALIDATION LAYER (The Guard)
        //     let missingFields = [];

        //     if (category === 'flight') {
        //         if (!origin) missingFields.push("departure city");
        //         if (!destination) missingFields.push("destination city");
        //         if (!date || date.toLowerCase() === 'any') missingFields.push("travel date");
        //         if (!botContent.params.adults) missingFields.push("number of adults");
        //     } else if (category === 'hotel') {
        //         if (!destination) missingFields.push("destination");
        //         if (!check_in_date || check_in_date.toLowerCase() === 'any') missingFields.push("check-in date");
        //         // check_out is optional for simple search but good to have. We'll enforce Check-in.
        //     } else if (category === 'attraction') {
        //         if (!destination) missingFields.push("location");
        //     }

        //     // If parameters are missing, REJECT the tool call and ASK the user.
        //     if (missingFields.length > 0) {
        //         console.log(`⚠️ Blocked Blind API Call. Missing: ${missingFields.join(', ')}`);

        //         // Construct a natural follow-up question
        //         let followUpQuestion = "";
        //         if (missingFields[0] === "departure city") followUpQuestion = "Sure! From which city will you be departing?";
        //         else if (missingFields[0] === "destination city") followUpQuestion = "Where would you like to fly to?";
        //         else if (missingFields[0] === "travel date") followUpQuestion = "Got it. On which date would you like to travel?";
        //         else if (missingFields[0] === "number of adults") followUpQuestion = "How many adults will be travelling?";
        //         else if (missingFields[0] === "check-in date") followUpQuestion = "Sure! What is your check-in date?";
        //         else followUpQuestion = `I just need one more detail: your ${missingFields[0]}?`;

        //         res.json({ content: JSON.stringify({ type: "text", content: followUpQuestion }) });
        //         return;
        //     }

        //     // ✅ All Slots Filled -> Execute Tool
        //     console.log("✅ All criteria met. Executing Search...", botContent.params);
        //     // const toolResult = await getTravelInfo(botContent.params);

        //     // // If tool failed or returned no items
        //     // if (toolResult.error || !toolResult.items || toolResult.items.length === 0) {
        //     //     console.log("⚠️ Tool returned 0 items or error.");
        //     //     const errorPayload = {
        //     //         type: "text",
        //     //         content: `I searched for ${category}s in ${destination || origin} but couldn't find any results. Please try different dates or check the spelling.`
        //     //     };
        //     //     res.json({ content: JSON.stringify(errorPayload) });
        //     //     return;
        //     // }

        //     // // 3. Ask Groq for a SUMMARY ONLY
        //     // const summaryContext = `
        //     // The tool returned ${toolResult.items.length} ${category} options. 
        //     // Here are the top 3: ${JSON.stringify(toolResult.items.slice(0, 3))}.
        //     
        //     // Task: Write a helpful, 2-sentence summary for the user. 
        //     // Example: "I found several flights for you. The best options are from Air India and Indigo, starting at ₹4,000."
        //     // Do NOT list the options in bullets. Do NOT output valid JSON. Just the text summary.
        //     // `;

        //     // const summaryMessages = [
        //     //     ...apiMessages,
        //     //     { role: "assistant", content: JSON.stringify(botContent) },
        //     //     { role: "system", content: summaryContext }
        //     // ];

        //     // const summaryRes = await callGroq(summaryMessages);
        //     // let summaryText = summaryRes.choices[0].message.content;

        //     // // Clean up summary
        //     // try {
        //     //     const parsed = JSON.parse(summaryText);
        //     //     if (parsed.content) summaryText = parsed.content;
        //     // } catch (e) { }

        //     // // 4. Construct Final Payload Manually with SPECIFIC TYPE
        //     // let cardType = 'cards'; // default fallback
        //     // if (category === 'flight') cardType = 'FLIGHT_CARDS';
        //     // else if (category === 'hotel') cardType = 'HOTEL_CARDS';
        //     // else if (category === 'attraction') cardType = 'ATTRACTION_CARDS';

        //     // // For itinerary, we often use attraction cards but grouped? 
        //     // // The prompt says "Itinerary -> day-wise cards". 
        //     // // Since our logic maps itinerary -> attraction search, we'll return ATTRACTION_CARDS for now,
        //     // // or we could check if original query had 'itinerary'.
        //     // // For simplicity and robustness, let's stick to the mapped category.

        //     // const finalPayload = {
        //     //     type: cardType,
        //     //     summary: summaryText,
        //     //     cards: toolResult.items
        //     // };

        //     // botContentStr = JSON.stringify(finalPayload);
        // }

        // Return final JSON (either direct answer or tool-processed answer)
        res.json({ content: botContentStr });

    } catch (error) {
        console.error("Backend Chat Error:", error);
        res.status(500).json({ error: "I encountered an internal system issue. Please try again later." });
    }
});

app.listen(PORT, async () => {
    await initDb();
    console.log(`Server running on port ${PORT}`);
    console.log("GROQ_API_KEY Status:", GROQ_API_KEY ? "Loaded" : "Missing");
});
