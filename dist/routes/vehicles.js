"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const auth_1 = require("../middleware/auth");
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
const vehicleSchema = zod_1.z.object({
    plateNumber: zod_1.z.string(),
    type: zod_1.z.enum(['VAN', 'TRUCK', 'BIKE', 'CAR', 'TRAILER']),
    capacityKg: zod_1.z.number().int().positive(),
    driverId: zod_1.z.string().optional().nullable(),
});
router.use(auth_1.authenticateJwt);
router.get('/', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER'), async (_req, res) => {
    const vehicles = await prisma.vehicle.findMany({ include: { driver: true } });
    res.json(vehicles);
});
router.post('/', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER'), async (req, res) => {
    const parsed = vehicleSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
    const vehicle = await prisma.vehicle.create({ data: parsed.data });
    res.status(201).json(vehicle);
});
router.get('/:id', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER', 'DRIVER'), async (req, res) => {
    const vehicle = await prisma.vehicle.findUnique({ where: { id: req.params.id }, include: { driver: true } });
    if (!vehicle)
        return res.status(404).json({ error: 'Not found' });
    res.json(vehicle);
});
router.put('/:id', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER'), async (req, res) => {
    const parsed = vehicleSchema.partial().safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
    const vehicle = await prisma.vehicle.update({ where: { id: req.params.id }, data: parsed.data });
    res.json(vehicle);
});
router.delete('/:id', (0, auth_1.requireRoles)('ADMIN'), async (req, res) => {
    await prisma.vehicle.delete({ where: { id: req.params.id } });
    res.status(204).send();
});
exports.default = router;
//# sourceMappingURL=vehicles.js.map