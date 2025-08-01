import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from "@shared/schema";

// Create or open the SQLite database file
const sqlite = new Database('./local.sqlite');

export const db = drizzle(sqlite, { schema });