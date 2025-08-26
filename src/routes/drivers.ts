import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticateJwt, requireRoles } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();

const driverSchema = z.object({
	licenseNo: z.string(),
	phone: z.string().optional(),
	status: z.enum(['AVAILABLE', 'ON_TRIP', 'OFFLINE']).optional(),
});

router.use(authenticateJwt);

router.get('/', requireRoles('ADMIN', 'DISPATCHER'), async (_req, res) => {
	const drivers = await prisma.driver.findMany({ include: { user: true, vehicles: true } });
	res.json(drivers);
});

router.post('/', requireRoles('ADMIN', 'DISPATCHER'), async (req, res) => {
	const parsed = driverSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
	const { licenseNo, phone, status } = parsed.data;
	const userId = req.user!.id;
	const driver = await prisma.driver.create({ data: { userId, licenseNo, phone, status } });
	res.status(201).json(driver);
});

router.get('/:id', requireRoles('ADMIN', 'DISPATCHER', 'DRIVER'), async (req, res) => {
	const driver = await prisma.driver.findUnique({ where: { id: req.params.id }, include: { user: true, vehicles: true } });
	if (!driver) return res.status(404).json({ error: 'Not found' });
	res.json(driver);
});

router.put('/:id', requireRoles('ADMIN', 'DISPATCHER', 'DRIVER'), async (req, res) => {
	const parsed = driverSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
	const driver = await prisma.driver.update({ where: { id: req.params.id }, data: parsed.data });
	res.json(driver);
});

router.delete('/:id', requireRoles('ADMIN'), async (req, res) => {
	await prisma.driver.delete({ where: { id: req.params.id } });
	res.status(204).send();
});

export default router;