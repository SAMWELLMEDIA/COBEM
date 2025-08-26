import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';

import { initDb } from './db.js';
import authRouter from './routes/auth.js';
import bookingsRouter from './routes/bookings.js';
import profileRouter from './routes/profile.js';
import contactRouter from './routes/contact.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Health check
app.get('/api/health', (req, res) => {
	return res.json({ ok: true, service: 'cobem-backend', version: '1.0.0' });
});

// Routes
app.use('/api/auth', authRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/profile', profileRouter);
app.use('/api/contact', contactRouter);

// 404 handler
app.use((req, res) => {
	return res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
	console.error(err);
	return res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

// Initialize DB and start server
initDb();

app.listen(PORT, () => {
	console.log(`API listening on http://localhost:${PORT}`);
});