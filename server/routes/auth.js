import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from '../db.js';

const router = express.Router();

function generateToken(user) {
	const payload = { id: user.id, username: user.username, email: user.email };
	return jwt.sign(payload, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
}

router.post('/signup', (req, res) => {
	const { fullname, username, email, password } = req.body;
	if (!fullname || !username || !email || !password) {
		return res.status(400).json({ error: 'Missing required fields' });
	}

	const db = getDb();
	const existing = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
	if (existing) {
		return res.status(409).json({ error: 'Username or email already exists' });
	}

	const passwordHash = bcrypt.hashSync(password, 10);
	const info = db.prepare(`INSERT INTO users (fullname, username, email, password_hash) VALUES (?, ?, ?, ?)`)
		.run(fullname, username, email, passwordHash);
	const user = db.prepare('SELECT id, fullname, username, email FROM users WHERE id = ?').get(info.lastInsertRowid);

	const token = generateToken(user);
	return res.status(201).json({ user, token });
});

router.post('/login', (req, res) => {
	const { username, password } = req.body;
	if (!username || !password) {
		return res.status(400).json({ error: 'Missing credentials' });
	}
	const db = getDb();
	const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
	if (!user) return res.status(401).json({ error: 'Invalid credentials' });
	const ok = bcrypt.compareSync(password, user.password_hash);
	if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

	const { password_hash, ...publicUser } = user;
	const token = generateToken(publicUser);
	return res.json({ user: { id: publicUser.id, fullname: publicUser.fullname, username: publicUser.username, email: publicUser.email }, token });
});

export default router;