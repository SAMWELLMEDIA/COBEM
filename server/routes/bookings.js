import express from 'express';
import jwt from 'jsonwebtoken';
import { getDb } from '../db.js';

const router = express.Router();

function auth(req, res, next) {
	const header = req.headers.authorization || '';
	const token = header.startsWith('Bearer ') ? header.slice(7) : null;
	if (!token) return res.status(401).json({ error: 'Unauthorized' });
	try {
		const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
		req.user = payload;
		return next();
	} catch (e) {
		return res.status(401).json({ error: 'Invalid token' });
	}
}

// Create booking
router.post('/', auth, (req, res) => {
	const { service, details, date, amount, status, meta } = req.body;
	if (!service || !date || !amount) {
		return res.status(400).json({ error: 'Missing required fields' });
	}
	const db = getDb();
	const info = db.prepare(`
		INSERT INTO bookings (user_id, service, details, date, amount, status, meta)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`).run(req.user.id, service, details || '', date, amount, status || 'Pending', meta ? JSON.stringify(meta) : null);
	const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(info.lastInsertRowid);
	return res.status(201).json({ booking });
});

// List bookings for current user
router.get('/', auth, (req, res) => {
	const db = getDb();
	const rows = db.prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
	return res.json({ bookings: rows });
});

export default router;