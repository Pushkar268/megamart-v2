"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const http_exception_filter_1 = require("./common/http-exception.filter");
const request_logging_interceptor_1 = require("./common/request-logging.interceptor");
function parseCorsOrigins() {
    const raw = process.env.CORS_ORIGINS?.trim();
    if (!raw) {
        return [
            'http://localhost:5173',
            'http://127.0.0.1:5173',
            'http://localhost:4173',
            'http://127.0.0.1:4173',
        ];
    }
    if (raw === '*') {
        // SEC-022: never allow * with credentials; credentials stay false if *
        return true;
    }
    return raw
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);
}
async function bootstrap() {
    const isProd = process.env.NODE_ENV === 'production';
    if (isProd && (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'dev_secret_change_me')) {
        throw new Error('JWT_SECRET must be set to a strong value in production (SEC-029)');
    }
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const origins = parseCorsOrigins();
    app.enableCors({
        origin: origins,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key'],
        credentials: origins !== true,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
    }));
    app.useGlobalFilters(new http_exception_filter_1.AllExceptionsFilter());
    app.useGlobalInterceptors(new request_logging_interceptor_1.RequestLoggingInterceptor());
    // SEC-023 baseline headers (full CSP/HSTS belong on the reverse proxy in prod)
    app.use((_req, res, next) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('Referrer-Policy', 'no-referrer');
        res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
        res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
        if (isProd) {
            res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }
        next();
    });
    const port = process.env.PORT ? Number(process.env.PORT) : 3000;
    await app.listen(port);
}
bootstrap();
//# sourceMappingURL=main.js.map