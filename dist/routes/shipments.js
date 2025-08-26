"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const auth_1 = require("../middleware/auth");
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
const createSchema = zod_1.z.object({
    reference: zod_1.z.string(),
    customerId: zod_1.z.string(),
    origin: zod_1.z.object({ name: zod_1.z.string(), city: zod_1.z.string(), country: zod_1.z.string(), address: zod_1.z.string().optional(), state: zod_1.z.string().optional(), latitude: zod_1.z.number().optional(), longitude: zod_1.z.number().optional() }),
    destination: zod_1.z.object({ name: zod_1.z.string(), city: zod_1.z.string(), country: zod_1.z.string(), address: zod_1.z.string().optional(), state: zod_1.z.string().optional(), latitude: zod_1.z.number().optional(), longitude: zod_1.z.number().optional() }),
    weightKg: zod_1.z.number().int().optional(),
    volumeCbm: zod_1.z.number().optional(),
    priceCents: zod_1.z.number().int().optional(),
    scheduledAt: zod_1.z.string().datetime().optional(),
});
router.use(auth_1.authenticateJwt);
router.get('/', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER', 'CUSTOMER', 'DRIVER'), async (_req, res) => {
    const shipments = await prisma.shipment.findMany({ include: { customer: true, origin: true, destination: true, driver: true, vehicle: true } });
    res.json(shipments);
});
router.post('/', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER'), async (req, res) => {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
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
const assignSchema = zod_1.z.object({ driverId: zod_1.z.string().optional(), vehicleId: zod_1.z.string().optional() }).refine(d => d.driverId || d.vehicleId, { message: 'driverId or vehicleId required' });
router.post('/:id/assign', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER'), async (req, res) => {
    const parsed = assignSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
    const { driverId, vehicleId } = parsed.data;
    const shipment = await prisma.shipment.update({ where: { id: req.params.id }, data: { driverId, vehicleId, status: 'ASSIGNED' } });
    res.json(shipment);
});
const statusSchema = zod_1.z.object({ status: zod_1.z.enum(['PENDING', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED']) });
router.post('/:id/status', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER', 'DRIVER'), async (req, res) => {
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
    const { status } = parsed.data;
    const now = new Date();
    const data = { status };
    if (status === 'IN_TRANSIT')
        data.pickedUpAt = now;
    if (status === 'DELIVERED')
        data.deliveredAt = now;
    const shipment = await prisma.shipment.update({ where: { id: req.params.id }, data });
    res.json(shipment);
});
const trackSchema = zod_1.z.object({ status: zod_1.z.enum(['PENDING', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED']), note: zod_1.z.string().optional(), locationId: zod_1.z.string().optional() });
router.post('/:id/track', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER', 'DRIVER'), async (req, res) => {
    const parsed = trackSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
    const { status, note, locationId } = parsed.data;
    const event = await prisma.trackingEvent.create({ data: { shipmentId: req.params.id, status: status, note, locationId } });
    res.status(201).json(event);
});
router.get('/:id', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER', 'CUSTOMER', 'DRIVER'), async (req, res) => {
    const shipment = await prisma.shipment.findUnique({ where: { id: req.params.id }, include: { origin: true, destination: true, trackingEvents: true, driver: true, vehicle: true } });
    if (!shipment)
        return res.status(404).json({ error: 'Not found' });
    res.json(shipment);
});
exports.default = router;
//# sourceMappingURL=shipments.js.map