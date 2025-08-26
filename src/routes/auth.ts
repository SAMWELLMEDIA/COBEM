import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { config } from '../config';

const prisma = new PrismaClient();
const router = Router();

const signupSchema = z.object({
	email: z.string().email(),
	password: z.string().min(6),
	fullName: z.string().min(1),
	role: z.enum(['ADMIN', 'DISPATCHER', 'DRIVER', 'CUSTOMER']).optional().default('CUSTOMER'),
});

router.post('/signup', async (req, res) => {
	const parsed = signupSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
	const { email, password, fullName, role } = parsed.data;
	const existing = await prisma.user.findUnique({ where: { email } });
	if (existing) return res.status(409).json({ error: 'Email already exists' });
	const passwordHash = await bcrypt.hash(password, 10);
	const user = await prisma.user.create({ data: { email, passwordHash, fullName, role } });
	const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, config.jwtSecret, { expiresIn: '7d' });
	res.status(201).json({ token, user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role } });
});

const loginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(6),
});

router.post('/login', async (req, res) => {
	const parsed = loginSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
	const { email, password } = parsed.data;
	const user = await prisma.user.findUnique({ where: { email } });
	if (!user) return res.status(401).json({ error: 'Invalid credentials' });
	const ok = await bcrypt.compare(password, user.passwordHash);
	if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
	const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, config.jwtSecret, { expiresIn: '7d' });
	res.json({ token, user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role } });
});

export default router;