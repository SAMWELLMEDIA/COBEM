import { PrismaClient, Role, DriverStatus, ShipmentStatus, VehicleType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
	console.log('Seeding database...');

	await prisma.trackingEvent.deleteMany();
	await prisma.shipment.deleteMany();
	await prisma.vehicle.deleteMany();
	await prisma.driver.deleteMany();
	await prisma.customer.deleteMany();
	await prisma.location.deleteMany();
	await prisma.user.deleteMany();

	const adminPwd = await bcrypt.hash('password123', 10);
	const dispatcherPwd = await bcrypt.hash('password123', 10);
	const customerPwd = await bcrypt.hash('password123', 10);
	const driverPwd = await bcrypt.hash('password123', 10);

	const admin = await prisma.user.create({ data: { email: 'admin@cobem.local', passwordHash: adminPwd, fullName: 'Admin User', role: Role.ADMIN } });
	const dispatcher = await prisma.user.create({ data: { email: 'dispatch@cobem.local', passwordHash: dispatcherPwd, fullName: 'Dispatcher User', role: Role.DISPATCHER } });
	const customerUser = await prisma.user.create({ data: { email: 'customer@cobem.local', passwordHash: customerPwd, fullName: 'Customer User', role: Role.CUSTOMER } });
	const driverUser = await prisma.user.create({ data: { email: 'driver@cobem.local', passwordHash: driverPwd, fullName: 'Driver User', role: Role.DRIVER } });

	const customer = await prisma.customer.create({ data: { userId: customerUser.id, company: 'COBEM Ltd', phone: '+1234567890', address: '123 Main St' } });
	const driver = await prisma.driver.create({ data: { userId: driverUser.id, licenseNo: 'DL-12345', phone: '+1098765432', status: DriverStatus.AVAILABLE } });

	const vehicle = await prisma.vehicle.create({ data: { plateNumber: 'KAA 123A', type: VehicleType.TRUCK, capacityKg: 5000, driverId: driver.id } });

	const origin = await prisma.location.create({ data: { name: 'Warehouse A', city: 'Nairobi', country: 'Kenya', address: 'Industrial Area' } });
	const destination = await prisma.location.create({ data: { name: 'Client B', city: 'Mombasa', country: 'Kenya', address: 'Port Area' } });

	const shipment = await prisma.shipment.create({
		data: {
			reference: 'SHP-0001',
			customer: { connect: { id: customer.id } },
			origin: { connect: { id: origin.id } },
			destination: { connect: { id: destination.id } },
			vehicle: { connect: { id: vehicle.id } },
			driver: { connect: { id: driver.id } },
			status: ShipmentStatus.ASSIGNED,
			weightKg: 1200,
			priceCents: 250000,
		}
	});

	await prisma.trackingEvent.create({ data: { shipmentId: shipment.id, status: ShipmentStatus.ASSIGNED, note: 'Assigned to driver and vehicle' } });
	await prisma.trackingEvent.create({ data: { shipmentId: shipment.id, status: ShipmentStatus.IN_TRANSIT, note: 'Left origin' } });

	console.log('Seeding completed.');
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
}).finally(async () => {
	await prisma.$disconnect();
});