/**
 * middleware.ts
 * Fastify preHandler that validates the Bearer JWT and attaches the decoded
 * payload to `request.jwtPayload`.
 *
 * Usage:
 *   app.get("/protected", { preHandler: requireAuth }, handler)
 *   app.get("/manager-only", { preHandler: requireRole("manager") }, handler)
 */

import type { FastifyRequest, FastifyReply, HookHandlerDoneFunction } from "fastify";
import { verifyToken, type MegamartJwtPayload } from "./jwt.js";

declare module "fastify" {
  interface FastifyRequest {
    jwtPayload?: MegamartJwtPayload;
  }
}

export async function requireAuth(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const authHeader = request.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    reply.status(401).send({ message: "Missing or invalid Authorization header" });
    return;
  }

  const token = authHeader.slice(7);
  try {
    request.jwtPayload = await verifyToken(token);
  } catch {
    reply.status(401).send({ message: "Token invalid or expired" });
  }
}

export function requireRole(
  ...roles: MegamartJwtPayload["role"][]
) {
  return async function (
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    await requireAuth(request, reply);
    if (reply.sent) return; // auth already rejected

    const role = request.jwtPayload?.role;
    if (!role || !roles.includes(role)) {
      reply.status(403).send({ message: "Insufficient permissions" });
    }
  };
}
