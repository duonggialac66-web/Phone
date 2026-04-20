import { neon } from "@neondatabase/serverless";
import { PrismaNeonHttp } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma";

const prismaClientSingleton = () => {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("DATABASE_URL is missing");
  }

  const adapter = new PrismaNeonHttp(connectionString, {
    fetchOptions: {
      cache: 'no-store'
    }
  });

  return new PrismaClient({ 
    adapter,
    log: ["error"]
  });
};

type PrismaClientSingleton = ReturnType<typeof prismaClientSingleton>;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientSingleton | undefined;
};

if (process.env.NODE_ENV !== "production") {
  // Ultra-aggressive check: If the model 'post' is missing OR if the 'featured' field is not being acknowledged
  // we force a fresh client instance.
  const isStale = !globalForPrisma.prisma || 
                  !(globalForPrisma.prisma as any).post || 
                  !(globalForPrisma.prisma as any)._runtimeDataModel?.models?.Post?.fields?.some((f: any) => f.name === 'featured');

  if (isStale) {
    console.log("Prisma: Client is stale or missing models. Creating fresh instance...");
    globalForPrisma.prisma = prismaClientSingleton();
  }
}

const prisma = globalForPrisma.prisma || prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
