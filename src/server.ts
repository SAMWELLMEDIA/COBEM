import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import customerRoutes from './routes/customers';
import driverRoutes from './routes/drivers';
import vehicleRoutes from './routes/vehicles';
import shipmentRoutes from './routes/shipments';
import swaggerUi from 'swagger-ui-express';
import openapiSpec from './docs/openapi';

dotenv.config();

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (_req, res) => {
	res.json({ name: 'COBEM API', version: '1.0.0' });
});

app.use('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/shipments', shipmentRoutes);

const port = process.env.PORT ? Number(process.env.PORT) : 3000;
app.listen(port, () => {
	console.log(`COBEM backend listening on port ${port}`);
});