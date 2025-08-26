"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const auth_1 = require("../middleware/auth");
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
const customerSchema = zod_1.z.object({
    company: zod_1.z.string().optional(),
    phone: zod_1.z.string().optional(),
    address: zod_1.z.string().optional(),
});
router.use(auth_1.authenticateJwt);
router.get('/', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER'), async (_req, res) => {
    const customers = await prisma.customer.findMany({ include: { user: true } });
    res.json(customers);
});
router.post('/', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER'), async (req, res) => {
    const parsed = customerSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
    const { company, phone, address } = parsed.data;
    const userId = req.user.id;
    const customer = await prisma.customer.create({ data: { userId, company, phone, address } });
    res.status(201).json(customer);
});
router.get('/:id', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER', 'CUSTOMER'), async (req, res) => {
    const customer = await prisma.customer.findUnique({ where: { id: req.params.id }, include: { user: true } });
    if (!customer)
        return res.status(404).json({ error: 'Not found' });
    res.json(customer);
});
router.put('/:id', (0, auth_1.requireRoles)('ADMIN', 'DISPATCHER', 'CUSTOMER'), async (req, res) => {
    const parsed = customerSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
    const customer = await prisma.customer.update({ where: { id: req.params.id }, data: parsed.data });
    res.json(customer);
});
router.delete('/:id', (0, auth_1.requireRoles)('ADMIN'), async (req, res) => {
    await prisma.customer.delete({ where: { id: req.params.id } });
    res.status(204).send();
});
exports.default = router;
//# sourceMappingURL=customers.js.map