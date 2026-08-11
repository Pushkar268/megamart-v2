import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { requireAuth, requireRole } from "@megamart/auth";
import { db } from "@megamart/db";

const createProductBody = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  categoryName: z.string().min(1),
});

const updateStockBody = z.object({
  stock: z.number().int().min(0),
});

export async function productRoutes(app: FastifyInstance) {
  // GET /products — list all active products (cashier+)
  app.get("/", { preHandler: requireAuth }, async (_request, reply) => {
    const products = await db.product.findMany({
      where: { active: true },
      include: { category: { select: { name: true } } },
      orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
    });

    return reply.send(
      products.map((p) => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        price: Number(p.price),
        stock: p.stock,
        category: p.category.name,
      }))
    );
  });

  // GET /products/:id
  app.get("/:id", { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const product = await db.product.findUnique({
      where: { id },
      include: { category: { select: { name: true } } },
    });
    if (!product) return reply.status(404).send({ message: "Product not found" });
    return reply.send({
      ...product,
      price: Number(product.price),
      category: product.category.name,
    });
  });

  // POST /products — create (manager+)
  app.post(
    "/",
    { preHandler: requireRole("manager", "admin") },
    async (request, reply) => {
      const parse = createProductBody.safeParse(request.body);
      if (!parse.success) return reply.status(400).send({ message: "Invalid body" });

      const { sku, name, price, stock, categoryName } = parse.data;

      const category = await db.category.upsert({
        where: { name: categoryName },
        update: {},
        create: { name: categoryName },
      });

      const product = await db.product.create({
        data: { sku, name, price, stock, categoryId: category.id },
      });

      return reply.status(201).send({ ...product, price: Number(product.price) });
    }
  );

  // PATCH /products/:id/stock — update stock (manager+)
  app.patch(
    "/:id/stock",
    { preHandler: requireRole("manager", "admin") },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const parse = updateStockBody.safeParse(request.body);
      if (!parse.success) return reply.status(400).send({ message: "Invalid body" });

      const product = await db.product.update({
        where: { id },
        data: { stock: parse.data.stock },
      });

      return reply.send({ ...product, price: Number(product.price) });
    }
  );

  // DELETE /products/:id — soft delete (admin only)
  app.delete(
    "/:id",
    { preHandler: requireRole("admin") },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      await db.product.update({ where: { id }, data: { active: false } });
      return reply.status(204).send();
    }
  );
}
