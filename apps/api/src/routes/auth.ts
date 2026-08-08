import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { signToken, verifyPassword, requireAuth } from "@megamart/auth";
import { db } from "@megamart/db";

const loginBody = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function authRoutes(app: FastifyInstance) {
  // POST /auth/login
  app.post("/login", async (request, reply) => {
    const parse = loginBody.safeParse(request.body);
    if (!parse.success) {
      return reply.status(400).send({ message: "Invalid request body" });
    }

    const { email, password } = parse.data;

    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return reply.status(401).send({ message: "Invalid credentials" });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return reply.status(401).send({ message: "Invalid credentials" });
    }

    const token = await signToken({ sub: user.id, role: user.role });
    return reply.send({ token });
  });

  // GET /auth/me  — protected example
  app.get("/me", { preHandler: requireAuth }, async (request, reply) => {
    const { sub } = (request as any).jwtPayload as { sub: string };
    const user = await db.user.findUnique({
      where: { id: sub },
      select: { id: true, email: true, role: true, name: true },
    });
    if (!user) return reply.status(404).send({ message: "User not found" });
    return reply.send(user);
  });

  // POST /auth/logout  (client deletes cookie; server is stateless)
  app.post("/logout", async (_request, reply) => {
    return reply.send({ ok: true });
  });
}
