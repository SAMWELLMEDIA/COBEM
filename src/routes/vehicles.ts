import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticateJwt, requireRoles } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();

const vehicleSchema = z.object({
	plateNumber: z.string(),
	type: z.enum(['VAN', 'TRUCK', 'BIKE', 'CAR', 'TRAILER']),
	capacityKg: z.number().int().positive(),
	driverId: z.string().optional().nullable(),
});

router.use(authenticateJwt);

router.get('/', requireRoles('ADMIN', 'DISPATCHER'), async (_req, res) => {
	const vehicles = await prisma.vehicle.findMany({ include: { driver: true } });
	res.json(vehicles);
});

router.post('/', requireRoles('ADMIN', 'DISPATCHER'), async (req, res) => {
	const parsed = vehicleSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
	const vehicle = await prisma.vehicle.create({ data: parsed.data });
	res.status(201).json(vehicle);
});

router.get('/:id', requireRoles('ADMIN', 'DISPATCHER', 'DRIVER'), async (req, res) => {
	const vehicle = await prisma.vehicle.findUnique({ where: { id: req.params.id }, include: { driver: true } });
	if (!vehicle) return res.status(404).json({ error: 'Not found' });
	res.json(vehicle);
});

router.put('/:id', requireRoles('ADMIN', 'DISPATCHER'), async (req, res) => {
	const parsed = vehicleSchema.partial().safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
	const vehicle = await prisma.vehicle.update({ where: { id: req.params.id }, data: parsed.data });
	res.json(vehicle);
});

router.delete('/:id', requireRoles('ADMIN'), async (req, res) => {
	await prisma.vehicle.delete({ where: { id: req.params.id } });
	res.status(204).send();
});

export default router;