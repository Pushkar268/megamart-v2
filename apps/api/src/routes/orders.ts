import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { requireAuth, requireRole, type MegamartJwtPayload } from "@megamart/auth";
import { db } from "@megamart/db";

const createOrderBody = z.object({
  items: z
    .array(
      z.object({
        productId: z.string(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
  discountPct: z.number().min(0).max(100).default(0),
  paymentMethod: z.enum(["cash", "card", "upi", "wallet"]),
});

const TAX_RATE = 0.05;

export async function orderRoutes(app: FastifyInstance) {
  // POST /orders — create a new order (cashier+)
  app.post("/", { preHandler: requireAuth }, async (request, reply) => {
    const parse = createOrderBody.safeParse(request.body);
    if (!parse.success) {
      return reply.status(400).send({ message: "Invalid order body" });
    }

    const { items, discountPct, paymentMethod } = parse.data;
    const cashierId = (request.jwtPayload as MegamartJwtPayload).sub;

    // Validate products + stock inside a transaction
    const order = await db.$transaction(async (tx) => {
      let subtotal = 0;
      const lineItems: { productId: string; quantity: number; unitPrice: number }[] = [];

      for (const { productId, quantity } of items) {
        const product = await tx.product.findUnique({ where: { id: productId } });
        if (!product || !product.active) {
          throw new Error(`Product ${productId} not found or inactive`);
        }
        if (product.stock < quantity) {
          throw new Error(`Insufficient stock for "${product.name}"`);
        }

        subtotal += Number(product.price) * quantity;
        lineItems.push({ productId, quantity, unitPrice: Number(product.price) });

        // Decrement stock
        await tx.product.update({
          where: { id: productId },
          data: { stock: { decrement: quantity } },
        });
      }

      const discountAmt = (subtotal * discountPct) / 100;
      const afterDiscount = subtotal - discountAmt;
      const tax = afterDiscount * TAX_RATE;
      const total = afterDiscount + tax;

      return tx.order.create({
        data: {
          cashierId,
          paymentMethod,
          status: "completed",
          total,
          tax,
          discount: discountAmt,
          items: {
            create: lineItems.map((li) => ({
              productId: li.productId,
              quantity: li.quantity,
              unitPrice: li.unitPrice,
            })),
          },
        },
        include: { items: { include: { product: true } } },
      });
    });

    return reply.status(201).send({
      id: order.id,
      status: order.status,
      paymentMethod: order.paymentMethod,
      total: Number(order.total),
      tax: Number(order.tax),
      discount: Number(order.discount),
      createdAt: order.createdAt,
    });
  });

  // GET /orders — list orders (manager+)
  app.get(
    "/",
    { preHandler: requireRole("manager", "admin") },
    async (request, reply) => {
      const { from, to, cashierId } = request.query as {
        from?: string;
        to?: string;
        cashierId?: string;
      };

      const orders = await db.order.findMany({
        where: {
          ...(cashierId ? { cashierId } : {}),
          ...(from || to
            ? {
                createdAt: {
                  ...(from ? { gte: new Date(from) } : {}),
                  ...(to ? { lte: new Date(to) } : {}),
                },
              }
            : {}),
        },
        include: {
          cashier: { select: { name: true, email: true } },
          items: { include: { product: { select: { name: true, sku: true } } } },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      });

      return reply.send(
        orders.map((o) => ({
          ...o,
          total: Number(o.total),
          tax: Number(o.tax),
          discount: Number(o.discount),
        }))
      );
    }
  );

  // GET /orders/:id
  app.get("/:id", { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const order = await db.order.findUnique({
      where: { id },
      include: {
        cashier: { select: { name: true } },
        items: { include: { product: { select: { name: true, sku: true } } } },
      },
    });
    if (!order) return reply.status(404).send({ message: "Order not found" });
    return reply.send({
      ...order,
      total: Number(order.total),
      tax: Number(order.tax),
      discount: Number(order.discount),
    });
  });

  // POST /orders/:id/void — void an order (manager+)
  app.post(
    "/:id/void",
    { preHandler: requireRole("manager", "admin") },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const order = await db.order.findUnique({ where: { id } });
      if (!order) return reply.status(404).send({ message: "Order not found" });
      if (order.status === "voided") {
        return reply.status(409).send({ message: "Order already voided" });
      }

      // Restore stock
      await db.$transaction(async (tx) => {
        const items = await tx.orderItem.findMany({ where: { orderId: id } });
        for (const item of items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
        await tx.order.update({ where: { id }, data: { status: "voided" } });
      });

      return reply.send({ ok: true });
    }
  );
}
