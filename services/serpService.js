// import { pool, upsertFlight, upsertHotel, upsertAttraction } from '../config/db.js';
// import crypto from 'crypto';

// const SERP_API_URL = "https://serpapi.com/search.json";

// // Hash function for cache key
// const generateQueryHash = (params) => {
//     const str = JSON.stringify(params);
//     return crypto.createHash('sha256').update(str).digest('hex');
// };

export const getTravelInfo = async (toolParams) => {
    return { items: [] };
    /*
    const { category, origin, destination, date, query } = toolParams;

    // Unified Cache Key
    const cacheKeyObj = {
        type: 'travel_search_v2', // v2 to invalidate old keys if needed
        category: category || 'general',
        origin: origin || 'any',
        destination: destination || 'any',
        date: date || 'any',
        query: query
    };

    const queryHash = generateQueryHash(cacheKeyObj);

    // 1. Check DB Cache (Raw JSON)
    try {
        const cacheRes = await pool.query(
            "SELECT response_json FROM flight_serp_cache WHERE query_hash = $1",
            [queryHash]
        );

        if (cacheRes.rows.length > 0) {
            console.log("⚡ Cache HIT for travel query:", queryHash);
            return cacheRes.rows[0].response_json;
        }
    } catch (err) {
        console.error("⚠️ Cache Read Error:", err.message);
    }

    // 2. Determine Engine & Construct Query
    console.log("🌐 Cache MISS. Fetching from SERP API...", toolParams);

    const url = new URL(SERP_API_URL);
    url.searchParams.append("api_key", process.env.SERPAPI_API_KEY);
    url.searchParams.append("hl", "en");
    url.searchParams.append("gl", "in");

    // Engine Selection Strategy
    if (category === 'flight') {
        // Use standard Google Search engine which handles natural language query better for "Flights from X to Y"
        // and returns an inline 'flights' snippet or 'transportations' result.
        // The dedicated 'google_flights' engine is too strict (needs IATA codes/IDs).
        url.searchParams.append("engine", "google");
        url.searchParams.append("q", query);
    } else if (category === 'hotel') {
        url.searchParams.append("engine", "google_hotels");
        url.searchParams.append("q", query);
    } else if (category === 'attraction') {
        url.searchParams.append("engine", "google_maps");
        url.searchParams.append("q", query);
        url.searchParams.append("type", "search");
    } else {
        // Fallback
        url.searchParams.append("engine", "google");
        url.searchParams.append("q", query);
    }

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            console.error("❌ SERP API Error:", data.error);
            return { error: "Unable to fetch live travel data." };
        }

        // 3. Normalize & Save Data (Async)
        // We do this BEFORE returning so we return the NORMALIZED structure to the chatbot.
        // The chatbot prefers structured data over raw SERP JSON.

        let normalizedData = { type: category, items: [] };

        if (category === 'flight') {
            // Parsing Logic for Flights
            // Dependent on which engine we actually hit. 
            // If 'google_flights', data structure is complex.
            // If 'google' (standard), we look for 'flights' snippet.
            let flightList = [];
            // Handle standard google search 'flights' snippet
            if (data.flights) {
                flightList = data.flights;
            } else if (data.transportations && data.transportations.results) {
                flightList = data.transportations.results; // Sometimes appears here
            } else if (data.inline_flights) {
                flightList = data.inline_flights;
            }

            // Mocking extraction if logic varies, but attempting best effort map
            normalizedData.items = flightList.map(f => {
                const item = {
                    flight_id: f.flight_token || crypto.randomUUID(), // Fallback ID
                    airline: f.airline || "Unknown Airline",
                    airline_logo: f.airline_logo || "",
                    departure: f.departure_time || "",
                    arrival: f.arrival_time || "",
                    duration: f.duration || "",
                    price: f.price ? (f.price.value || f.price) : "Check Link",
                    currency: f.currency || "INR",
                    deep_link: f.link || ""
                };
                // Async Save
                upsertFlight(item);
                return item;
            });

        } else if (category === 'hotel') {
            const hotelList = data.properties || [];
            normalizedData.items = hotelList.map(h => {
                const item = {
                    hotel_id: h.property_token || crypto.randomUUID(),
                    name: h.name,
                    rating: h.overall_rating,
                    location: typeof h.location === 'object' ? h.location.display_location : h.gps_coordinates, // Simplifying
                    image_url: h.images && h.images[0] ? h.images[0].thumbnail : "",
                    amenities: h.amenities || [],
                    price: h.rate_per_night ? h.rate_per_night.lowest : "N/A",
                    deep_link: h.link || ""
                };
                upsertHotel(item);
                return item;
            });

        } else if (category === 'attraction') {
            // Google Maps 'local_results'
            const places = data.local_results || [];
            normalizedData.items = places.map(p => {
                const item = {
                    attraction_id: p.place_id || crypto.randomUUID(),
                    name: p.title,
                    type: p.type,
                    description: p.description || "",
                    location: p.address || "",
                    image_url: p.thumbnail,
                    rating: p.rating,
                    price: p.price || "Free" // Assumption/Parse
                };
                upsertAttraction(item);
                return item;
            });
        }

        // 4. Store Raw Response in Cache (for redundancy/debugging)
        pool.query(
            "INSERT INTO flight_serp_cache (query_hash, response_json) VALUES ($1, $2)",
            [queryHash, normalizedData] // We cache the NORMALIZED data for easier reuse
        ).catch(err => console.error("Cache Write Error:", err.message));

        console.log(`✅ Processed ${normalizedData.items.length} ${category} items.`);
        return normalizedData;

    } catch (error) {
        console.error("❌ Fetch Error:", error.message);
        return { error: "Network error while accessing travel data." };
    }
    */
};

