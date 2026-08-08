import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import { authRoutes } from "./routes/auth.js";
import { productRoutes } from "./routes/products.js";
import { orderRoutes } from "./routes/orders.js";

const app = Fastify({ logger: true });

// Plugins
await app.register(helmet);
await app.register(cors, {
  origin: process.env.WEB_ORIGIN ?? "http://localhost:3000",
  credentials: true,
});

// Routes
await app.register(authRoutes,    { prefix: "/auth" });
await app.register(productRoutes, { prefix: "/products" });
await app.register(orderRoutes,   { prefix: "/orders" });

// Health
app.get("/health", async () => ({ status: "ok", ts: new Date().toISOString() }));

// Start
const port = Number(process.env.PORT ?? 4000);
await app.listen({ port, host: "0.0.0.0" });
