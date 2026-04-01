import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create admin
  const hashed = await bcrypt.hash("admin123", 10);
  await prisma.admin.upsert({
    where: { username: "admin" },
    update: {},
    create: { username: "admin", password: hashed },
  });

  // Create offices: Byte Box x8, Spaceship x2, Tech Lab x12
  const officeTypes = [
    { type: "Byte Box", count: 8, size: "30 m²" },
    { type: "Spaceship", count: 2, size: "84 m²" },
    { type: "Tech Lab", count: 12, size: "55 m²" },
  ];

  for (const { type, count } of officeTypes) {
    for (let i = 1; i <= count; i++) {
      const name = `${type} ${i}`;
      const existing = await prisma.office.findFirst({ where: { name } });
      if (!existing) {
        await prisma.office.create({ data: { name, type, number: i } });
      }
    }
  }

  console.log("Seed complete. Admin: admin / admin123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
