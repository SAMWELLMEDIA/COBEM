"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const auth_1 = require("../middleware/auth");
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
const driverSchema = zod_1.z.object({
    licenseNo: zod_1.z.string(),
    phone: zod_1.z.string().optional(),
    status: zod_1.z.enum(['AVAILABLE', 'ON_TRIP', 'OFFLINE']).optional(),
});
router.use(auth_1.authenticateJwt);
router.get('/', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER'), async (_req, res) => {
    const drivers = await prisma.driver.findMany({ include: { user: true, vehicles: true } });
    res.json(drivers);
});
router.post('/', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER'), async (req, res) => {
    const parsed = driverSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
    const { licenseNo, phone, status } = parsed.data;
    const userId = req.user.id;
    const driver = await prisma.driver.create({ data: { userId, licenseNo, phone, status } });
    res.status(201).json(driver);
});
router.get('/:id', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER', 'DRIVER'), async (req, res) => {
    const driver = await prisma.driver.findUnique({ where: { id: req.params.id }, include: { user: true, vehicles: true } });
    if (!driver)
        return res.status(404).json({ error: 'Not found' });
    res.json(driver);
});
router.put('/:id', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER', 'DRIVER'), async (req, res) => {
    const parsed = driverSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
    const driver = await prisma.driver.update({ where: { id: req.params.id }, data: parsed.data });
    res.json(driver);
});
router.delete('/:id', (0, auth_1.requireRoles)('ADMIN'), async (req, res) => {
    await prisma.driver.delete({ where: { id: req.params.id } });
    res.status(204).send();
});
exports.default = router;
//# sourceMappingURL=drivers.js.map