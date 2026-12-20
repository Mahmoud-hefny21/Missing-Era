import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { services, founders } from "./seed-data/catalog.json";
import { content, settings } from "../src/config/defaults";
const db = new PrismaClient();
async function seed() {
  await db.$transaction([
    ...services.map((create) =>
      db.service.upsert({ where: { id: create.id }, create, update: {} }),
    ),
    ...founders.map((create) =>
      db.founder.upsert({ where: { id: create.id }, create, update: {} }),
    ),
    ...Object.entries({ content, settings }).map(([key, value]) =>
      db.siteSetting.upsert({
        where: { key },
        create: { key, value },
        update: {},
      }),
    ),
  ]);
}
seed()
  .catch(() => {
    console.error("Seed failed");
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
