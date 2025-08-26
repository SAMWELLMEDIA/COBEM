import express from 'express';
import { getDb } from '../db.js';

const router = express.Router();

router.post('/', (req, res) => {
	const { name, email, service, message } = req.body;
	if (!name || !email || !message) {
		return res.status(400).json({ error: 'Missing required fields' });
	}
	const db = getDb();
	db.prepare('INSERT INTO contact_messages (name, email, service, message) VALUES (?, ?, ?, ?)')
		.run(name, email, service || null, message);
	return res.status(201).json({ ok: true });
});

export default router;