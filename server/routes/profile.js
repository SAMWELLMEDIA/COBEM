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

router.get('/', auth, (req, res) => {
	const db = getDb();
	const user = db.prepare('SELECT id, fullname, username, email, phone, hostel, profile_image FROM users WHERE id = ?').get(req.user.id);
	return res.json({ user });
});

router.put('/', auth, (req, res) => {
	const { fullname, phone, email, hostel, profile_image } = req.body;
	const db = getDb();
	// Update only provided fields
	const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
	if (!existing) return res.status(404).json({ error: 'User not found' });
	const nextUser = {
		fullname: fullname ?? existing.fullname,
		email: email ?? existing.email,
		phone: phone ?? existing.phone,
		hostel: hostel ?? existing.hostel,
		profile_image: profile_image ?? existing.profile_image
	};
	db.prepare('UPDATE users SET fullname = ?, email = ?, phone = ?, hostel = ?, profile_image = ? WHERE id = ?')
		.run(nextUser.fullname, nextUser.email, nextUser.phone, nextUser.hostel, nextUser.profile_image, req.user.id);
	const user = db.prepare('SELECT id, fullname, username, email, phone, hostel, profile_image FROM users WHERE id = ?').get(req.user.id);
	return res.json({ user });
});

export default router;