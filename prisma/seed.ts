import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@budgetbox.local" },
    update: {},
    create: {
      email: "demo@budgetbox.local",
      name: "Demo User"
    }
  });

  const budget = await prisma.budget.create({
    data: {
      userId: user.id,
      name:"My Budget",
      title: "Demo Budget - " + new Date().toISOString().slice(0,7),
      month: new Date(),
      totalIncome: 50000,
      items: {
        create: [
          { category: "Rent", amount: 15000 },
          { category: "Groceries", amount: 6000 },
          { category: "Transport", amount: 2000 },
          { category: "Savings", amount: 10000 }
        ]
      }
    },
    include: { items: true }
  });

  console.log("Seeded demo user & budget:", user.email, budget.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
