"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_1 = __importDefault(require("./routes/auth"));
const customers_1 = __importDefault(require("./routes/customers"));
const drivers_1 = __importDefault(require("./routes/drivers"));
const vehicles_1 = __importDefault(require("./routes/vehicles"));
const shipments_1 = __importDefault(require("./routes/shipments"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const openapi_1 = __importDefault(require("./docs/openapi"));
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use((0, morgan_1.default)('dev'));
app.get('/', (_req, res) => {
    res.json({ name: 'COBEM API', version: '1.0.0' });
});
app.use('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(openapi_1.default));
app.use('/api/auth', auth_1.default);
app.use('/api/customers', customers_1.default);
app.use('/api/drivers', drivers_1.default);
app.use('/api/vehicles', vehicles_1.default);
app.use('/api/shipments', shipments_1.default);
const port = process.env.PORT ? Number(process.env.PORT) : 3000;
app.listen(port, () => {
    console.log(`COBEM backend listening on port ${port}`);
});
//# sourceMappingURL=server.js.map