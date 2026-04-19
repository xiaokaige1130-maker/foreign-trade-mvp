import { PrismaClient, TaskStatus } from "@prisma/client";

declare global {
  var prismaGlobal: PrismaClient | undefined;
}

export const prisma =
  global.prismaGlobal ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  global.prismaGlobal = prisma;
}

export async function getDashboardData() {
  const [customers, products, quotations, tasks, dueFollowups, contentPosts] =
    await Promise.all([
      prisma.customer.count(),
      prisma.product.count(),
      prisma.quotation.count(),
      prisma.task.findMany({
        orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }],
        include: {
          customer: true,
          quotation: true,
        },
        take: 8,
      }),
      prisma.customerFollowup.findMany({
        where: {
          nextFollowupAt: {
            lte: new Date(Date.now() + 1000 * 60 * 60 * 24),
          },
        },
        include: {
          customer: true,
        },
        orderBy: {
          nextFollowupAt: "asc",
        },
        take: 8,
      }),
      prisma.contentPost.findMany({
        orderBy: {
          updatedAt: "desc",
        },
        take: 5,
      }),
    ]);

  const overdueTasks = tasks.filter(
    (task) => task.status === TaskStatus.TODO && task.dueAt && task.dueAt < new Date(),
  ).length;

  return {
    metrics: { customers, products, quotations, overdueTasks },
    tasks,
    dueFollowups,
    contentPosts,
  };
}

export async function getCustomers(params?: {
  query?: string;
  level?: string;
  status?: string;
  tag?: string;
}) {
  const query = params?.query?.trim();

  return prisma.customer.findMany({
    where: {
      AND: [
        query
          ? {
              OR: [
                { companyName: { contains: query, mode: "insensitive" } },
                { contactName: { contains: query, mode: "insensitive" } },
                { country: { contains: query, mode: "insensitive" } },
                { mainProducts: { contains: query, mode: "insensitive" } },
              ],
            }
          : {},
        params?.level ? { customerLevel: params.level as never } : {},
        params?.status ? { followupStatus: params.status as never } : {},
        params?.tag ? { tags: { has: params.tag } } : {},
      ],
    },
    include: {
      followups: {
        orderBy: { occurredAt: "desc" },
        take: 3,
      },
      tasks: {
        where: { status: TaskStatus.TODO },
        orderBy: { dueAt: "asc" },
        take: 3,
      },
      quotations: {
        orderBy: { createdAt: "desc" },
        take: 2,
      },
    },
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
  });
}

export async function getCustomerOptions() {
  return prisma.customer.findMany({
    select: {
      id: true,
      companyName: true,
      contactName: true,
      email: true,
      country: true,
    },
    orderBy: { companyName: "asc" },
  });
}

export async function getProducts(query?: string) {
  return prisma.product.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { model: { contains: query, mode: "insensitive" } },
            { specification: { contains: query, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
  });
}

export async function getProductOptions() {
  return prisma.product.findMany({
    select: {
      id: true,
      name: true,
      model: true,
      price: true,
      moq: true,
      specification: true,
    },
    orderBy: { name: "asc" },
  });
}

export async function getQuotations() {
  return prisma.quotation.findMany({
    include: {
      customer: true,
      items: {
        include: {
          product: true,
        },
      },
      user: true,
    },
    orderBy: [{ createdAt: "desc" }],
  });
}

export async function getTasks() {
  return prisma.task.findMany({
    include: {
      customer: true,
      quotation: true,
      followup: true,
    },
    orderBy: [{ status: "asc" }, { dueAt: "asc" }, { createdAt: "desc" }],
  });
}

export async function getContentPosts() {
  return prisma.contentPost.findMany({
    include: {
      user: true,
    },
    orderBy: [{ updatedAt: "desc" }],
  });
}

export async function getUsers() {
  return prisma.user.findMany({
    orderBy: { createdAt: "asc" },
  });
}
