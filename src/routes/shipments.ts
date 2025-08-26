import { Router } from 'express';
import { PrismaClient, ShipmentStatus } from '@prisma/client';
import { z } from 'zod';
import { authenticateJwt, requireRoles } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();

const createSchema = z.object({
	reference: z.string(),
	customerId: z.string(),
	origin: z.object({ name: z.string(), city: z.string(), country: z.string(), address: z.string().optional(), state: z.string().optional(), latitude: z.number().optional(), longitude: z.number().optional() }),
	destination: z.object({ name: z.string(), city: z.string(), country: z.string(), address: z.string().optional(), state: z.string().optional(), latitude: z.number().optional(), longitude: z.number().optional() }),
	weightKg: z.number().int().optional(),
	volumeCbm: z.number().optional(),
	priceCents: z.number().int().optional(),
	scheduledAt: z.string().datetime().optional(),
});

router.use(authenticateJwt);

router.get('/', requireRoles('ADMIN', 'DISPATCHER', 'CUSTOMER', 'DRIVER'), async (_req, res) => {
	const shipments = await prisma.shipment.findMany({ include: { customer: true, origin: true, destination: true, driver: true, vehicle: true } });
	res.json(shipments);
});

router.post('/', requireRoles('ADMIN', 'DISPATCHER'), async (req, res) => {
	const parsed = createSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
	const { reference, customerId, origin, destination, weightKg, volumeCbm, priceCents, scheduledAt } = parsed.data;
	const shipment = await prisma.shipment.create({
		data: {
			reference,
			customer: { connect: { id: customerId } },
			origin: { create: origin },
			destination: { create: destination },
			weightKg,
			volumeCbm,
			priceCents,
			scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
		},
		include: { origin: true, destination: true }
	});
	res.status(201).json(shipment);
});

const assignSchema = z.object({ driverId: z.string().optional(), vehicleId: z.string().optional() }).refine(d => d.driverId || d.vehicleId, { message: 'driverId or vehicleId required' });

router.post('/:id/assign', requireRoles('ADMIN', 'DISPATCHER'), async (req, res) => {
	const parsed = assignSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
	const { driverId, vehicleId } = parsed.data;
	const shipment = await prisma.shipment.update({ where: { id: req.params.id }, data: { driverId, vehicleId, status: 'ASSIGNED' } });
	res.json(shipment);
});

const statusSchema = z.object({ status: z.enum(['PENDING', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED']) });

router.post('/:id/status', requireRoles('ADMIN', 'DISPATCHER', 'DRIVER'), async (req, res) => {
	const parsed = statusSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
	const { status } = parsed.data;
	const now = new Date();
	const data: any = { status };
	if (status === 'IN_TRANSIT') data.pickedUpAt = now;
	if (status === 'DELIVERED') data.deliveredAt = now;
	const shipment = await prisma.shipment.update({ where: { id: req.params.id }, data });
	res.json(shipment);
});

const trackSchema = z.object({ status: z.enum(['PENDING', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED']), note: z.string().optional(), locationId: z.string().optional() });

router.post('/:id/track', requireRoles('ADMIN', 'DISPATCHER', 'DRIVER'), async (req, res) => {
	const parsed = trackSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
	const { status, note, locationId } = parsed.data;
	const event = await prisma.trackingEvent.create({ data: { shipmentId: req.params.id, status: status as ShipmentStatus, note, locationId } });
	res.status(201).json(event);
});

router.get('/:id', requireRoles('ADMIN', 'DISPATCHER', 'CUSTOMER', 'DRIVER'), async (req, res) => {
	const shipment = await prisma.shipment.findUnique({ where: { id: req.params.id }, include: { origin: true, destination: true, trackingEvents: true, driver: true, vehicle: true } });
	if (!shipment) return res.status(404).json({ error: 'Not found' });
	res.json(shipment);
});

export default router;