import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';

let db;

export function getDb() {
	if (!db) {
		throw new Error('Database not initialized');
	}
	return db;
}

export function initDb() {
	if (db) return db;
	db = new Database(process.env.DB_PATH || 'cobem.db');
	// Enable WAL for concurrency
	db.pragma('journal_mode = WAL');

	// Create tables
	db.exec(`
		CREATE TABLE IF NOT EXISTS users (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			fullname TEXT NOT NULL,
			username TEXT NOT NULL UNIQUE,
			email TEXT NOT NULL UNIQUE,
			password_hash TEXT NOT NULL,
			phone TEXT,
			hostel TEXT,
			profile_image TEXT,
			created_at TEXT DEFAULT (datetime('now'))
		);

		CREATE TABLE IF NOT EXISTS bookings (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			user_id INTEGER,
			service TEXT NOT NULL,
			details TEXT,
			date TEXT NOT NULL,
			amount TEXT NOT NULL,
			status TEXT NOT NULL DEFAULT 'Pending',
			meta JSON,
			created_at TEXT DEFAULT (datetime('now')),
			FOREIGN KEY(user_id) REFERENCES users(id)
		);

		CREATE TABLE IF NOT EXISTS contact_messages (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			name TEXT NOT NULL,
			email TEXT NOT NULL,
			service TEXT,
			message TEXT NOT NULL,
			created_at TEXT DEFAULT (datetime('now'))
		);
	`);

	// Seed an initial user if no users exist (optional)
	const count = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
	if (count === 0) {
		const passwordHash = bcrypt.hashSync('123456', 10);
		db.prepare(`INSERT INTO users(fullname, username, email, password_hash) VALUES (?, ?, ?, ?)`)
			.run('Demo User', 'demo', 'demo@example.com', passwordHash);
	}

	return db;
}