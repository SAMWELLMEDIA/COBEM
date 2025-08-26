import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticateJwt, requireRoles } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();

const customerSchema = z.object({
	company: z.string().optional(),
	phone: z.string().optional(),
	address: z.string().optional(),
});

router.use(authenticateJwt);

router.get('/', requireRoles('ADMIN', 'DISPATCHER'), async (_req, res) => {
	const customers = await prisma.customer.findMany({ include: { user: true } });
	res.json(customers);
});

router.post('/', requireRoles('ADMIN', 'DISPATCHER'), async (req, res) => {
	const parsed = customerSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
	const { company, phone, address } = parsed.data;
	const userId = req.user!.id;
	const customer = await prisma.customer.create({ data: { userId, company, phone, address } });
	res.status(201).json(customer);
});

router.get('/:id', requireRoles('ADMIN', 'DISPATCHER', 'CUSTOMER'), async (req, res) => {
	const customer = await prisma.customer.findUnique({ where: { id: req.params.id }, include: { user: true } });
	if (!customer) return res.status(404).json({ error: 'Not found' });
	res.json(customer);
});

router.put('/:id', requireRoles('ADMIN', 'DISPATCHER', 'CUSTOMER'), async (req, res) => {
	const parsed = customerSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
	const customer = await prisma.customer.update({ where: { id: req.params.id }, data: parsed.data });
	res.json(customer);
});

router.delete('/:id', requireRoles('ADMIN'), async (req, res) => {
	await prisma.customer.delete({ where: { id: req.params.id } });
	res.status(204).send();
});

export default router;