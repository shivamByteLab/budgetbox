import { NextResponse } from "next/server";
import { prisma } from "@/libs/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/libs/authOptions";

export async function GET() {
  const session = await getServerSession(authOptions);
  console.log(session)
  if (!session?.user?.email) {
    return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
  }

  const budget = await prisma.budget.findFirst({
    where: { user: { email: session.user.email } },
    orderBy: { updatedAt: "desc" },
    include: { items: true }
  });

  return NextResponse.json({ success: true, data: budget ?? null });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
  }

  try {
    const payload = await req.json();
    const { budget } = payload;

    // find or create user
    const user = await prisma.user.findUnique({ where: { email: session.user.email }});
    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    // Upsert budget...
    let dbBudget;
    if (budget?.id) {
      dbBudget = await prisma.budget.update({
        where: { id: budget.id },
        data: {
          title: budget.title,
          month: new Date(budget.month),
          totalIncome: budget.totalIncome,
          items: {
            deleteMany: { budgetId: budget.id },
            create: budget.items?.map((it:any) => ({
              category: it.category,
              amount: Number(it.amount || 0),
              note: it.note || null
            }))
          }
        },
        include: { items: true }
      });
    } else {
      dbBudget = await prisma.budget.create({
        data: {
          userId: user.id,
          title: budget.title,
          month: new Date(budget.month),
          totalIncome: Number(budget.totalIncome || 0),
          items: {
            create: budget.items?.map((it:any) => ({
              category: it.category,
              amount: Number(it.amount || 0),
              note: it.note || null
            })) || []
          }
        },
        include: { items: true }
      });
    }

    await prisma.syncLog.create({
      data: { budgetId: dbBudget.id, status: "synced" }
    });

    return NextResponse.json({ success: true, data: dbBudget });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}
