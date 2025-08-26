"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const openapiSpec = {
    openapi: '3.0.3',
    info: {
        title: 'COBEM Logistics API',
        version: '1.0.0',
        description: 'API for authentication, customers, drivers, vehicles, and shipments.'
    },
    servers: [{ url: 'http://localhost:3000' }],
    components: {
        securitySchemes: {
            BearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT'
            }
        },
        schemas: {
            User: {
                type: 'object',
                properties: {
                    id: { type: 'string' },
                    email: { type: 'string' },
                    fullName: { type: 'string' },
                    role: { type: 'string', enum: ['ADMIN', 'DISPATCHER', 'DRIVER', 'CUSTOMER'] }
                }
            },
            Shipment: {
                type: 'object',
                properties: {
                    id: { type: 'string' },
                    reference: { type: 'string' },
                    status: { type: 'string', enum: ['PENDING', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'] }
                }
            }
        }
    },
    paths: {
        '/health': {
            get: {
                summary: 'Health check',
                responses: { '200': { description: 'OK' } }
            }
        },
        '/api/auth/signup': {
            post: {
                summary: 'Register user',
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { email: { type: 'string' }, password: { type: 'string' }, fullName: { type: 'string' }, role: { type: 'string' } }, required: ['email', 'password', 'fullName'] } } } },
                responses: { '201': { description: 'Created' }, '409': { description: 'Email exists' } }
            }
        },
        '/api/auth/login': {
            post: {
                summary: 'Login',
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { email: { type: 'string' }, password: { type: 'string' } }, required: ['email', 'password'] } } } },
                responses: { '200': { description: 'Token returned' }, '401': { description: 'Invalid credentials' } }
            }
        },
        '/api/shipments': {
            get: { summary: 'List shipments', security: [{ BearerAuth: [] }], responses: { '200': { description: 'List' } } },
            post: {
                summary: 'Create shipment',
                security: [{ BearerAuth: [] }],
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { reference: { type: 'string' }, customerId: { type: 'string' } }, required: ['reference', 'customerId'] } } } },
                responses: { '201': { description: 'Created', content: { 'application/json': { schema: { $ref: '#/components/schemas/Shipment' } } } } }
            }
        },
        '/api/shipments/{id}': {
            get: { summary: 'Get shipment', security: [{ BearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'OK' }, '404': { description: 'Not found' } } }
        },
        '/api/shipments/{id}/assign': {
            post: { summary: 'Assign driver/vehicle', security: [{ BearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { driverId: { type: 'string' }, vehicleId: { type: 'string' } } } } } }, responses: { '200': { description: 'Assigned' } } }
        },
        '/api/shipments/{id}/status': {
            post: { summary: 'Update status', security: [{ BearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { status: { type: 'string' } }, required: ['status'] } } } }, responses: { '200': { description: 'Updated' } } }
        },
        '/api/shipments/{id}/track': {
            post: { summary: 'Add tracking event', security: [{ BearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { status: { type: 'string' }, note: { type: 'string' }, locationId: { type: 'string' } }, required: ['status'] } } } }, responses: { '201': { description: 'Created' } } }
        }
    }
};
exports.default = openapiSpec;
//# sourceMappingURL=openapi.js.map