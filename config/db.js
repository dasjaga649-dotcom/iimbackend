import pkg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure env vars are loaded
dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config({ path: path.join(__dirname, '../../.env') });

// const { Pool } = pkg;

// const pool = new Pool({
//   user: process.env.DB_USER,
//   host: process.env.DB_HOST,
//   database: process.env.DB_NAME,
//   password: process.env.DB_PASSWORD,
//   port: 5433,
// });

// Mock pool to prevent errors if imported
const pool = {
  query: async () => { console.log("DB is disabled for deployment."); return { rows: [] }; },
  connect: async () => ({ query: async () => { }, release: () => { } })
};

// Initialize DB Tables
const initDb = async () => {
  console.log("⚠️ Database connection skipped for deployment override.");
  /*
const clients = await pool.connect();
try {
  await clients.query('BEGIN');

  // 1. Existing Cache Table
  // 1. Existing Cache Table
  // await clients.query(`
  //         CREATE TABLE IF NOT EXISTS flight_serp_cache (
  //             id SERIAL PRIMARY KEY,
  //             query_hash TEXT UNIQUE NOT NULL,
  //             response_json JSONB NOT NULL,
  //             created_at TIMESTAMP DEFAULT NOW()
  //         );
  //     `);

  // // 2. Flights Table
  // await clients.query(`
  //         CREATE TABLE IF NOT EXISTS flights (
  //             id SERIAL PRIMARY KEY,
  //             flight_id TEXT UNIQUE, -- specific ID from SERP if available, or generated hash
  //             airline TEXT,
  //             airline_logo TEXT,
  //             departure TEXT,
  //             arrival TEXT,
  //             duration TEXT,
  //             price TEXT,
  //             currency TEXT,
  //             deep_link TEXT,
  //             created_at TIMESTAMP DEFAULT NOW()
  //         );
  //     `);

  // // 3. Hotels Table
  // await clients.query(`
  //         CREATE TABLE IF NOT EXISTS hotels (
  //             id SERIAL PRIMARY KEY,
  //             hotel_id TEXT UNIQUE,
  //             name TEXT,
  //             rating TEXT,
  //             location TEXT,
  //             image_url TEXT,
  //             amenities JSONB, -- Array of strings
  //             price TEXT,
  //             deep_link TEXT,
  //             created_at TIMESTAMP DEFAULT NOW()
  //         );
  //     `);

  // // 4. Attractions Table
  // await clients.query(`
  //         CREATE TABLE IF NOT EXISTS attractions (
  //             id SERIAL PRIMARY KEY,
  //             attraction_id TEXT UNIQUE,
  //             name TEXT,
  //             type TEXT,
  //             description TEXT,
  //             location TEXT,
  //             image_url TEXT,
  //             rating TEXT,
  //             price TEXT,
  //             created_at TIMESTAMP DEFAULT NOW()
  //         );
  //     `);

  await clients.query('COMMIT');
  console.log("✅ Travel Database Tables initialized (Flights, Hotels, Attractions, Cache).");
} catch (err) {
  await clients.query('ROLLBACK');
  console.error("❌ Error initializing DB tables:", err);
} finally {
  clients.release();
}
*/
};

// --- Upsert Helpers (Async & Non-Blocking) ---

// const upsertFlight = async (flight) => {
//   const query = `
//         INSERT INTO flights (flight_id, airline, airline_logo, departure, arrival, duration, price, currency, deep_link)
//         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
//         ON CONFLICT (flight_id) DO NOTHING;
//     `;
//   const values = [
//     flight.flight_id,
//     flight.airline,
//     flight.airline_logo,
//     flight.departure,
//     flight.arrival,
//     flight.duration,
//     flight.price,
//     flight.currency,
//     flight.deep_link
//   ];
//   try {
//     await pool.query(query, values);
//   } catch (err) {
//     console.error("⚠️ Error saving flight:", err.message);
//   }
// };

// const upsertHotel = async (hotel) => {
//   const query = `
//         INSERT INTO hotels (hotel_id, name, rating, location, image_url, amenities, price, deep_link)
//         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
//         ON CONFLICT (hotel_id) DO NOTHING;
//     `;
//   const values = [
//     hotel.hotel_id,
//     hotel.name,
//     hotel.rating,
//     hotel.location,
//     hotel.image_url,
//     JSON.stringify(hotel.amenities || []),
//     hotel.price,
//     hotel.deep_link
//   ];
//   try {
//     await pool.query(query, values);
//   } catch (err) {
//     console.error("⚠️ Error saving hotel:", err.message);
//   }
// };

// const upsertAttraction = async (attraction) => {
//   const query = `
//         INSERT INTO attractions (attraction_id, name, type, description, location, image_url, rating, price)
//         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
//         ON CONFLICT (attraction_id) DO NOTHING;
//     `;
//   const values = [
//     attraction.attraction_id,
//     attraction.name,
//     attraction.type,
//     attraction.description,
//     attraction.location,
//     attraction.image_url,
//     attraction.rating,
//     attraction.price
//   ];
//   try {
//     await pool.query(query, values);
//   } catch (err) {
//     console.error("⚠️ Error saving attraction:", err.message);
//   }
// };

// export { pool, initDb, upsertFlight, upsertHotel, upsertAttraction };
export { pool, initDb };
