import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { prisma } from "@/libs/prisma";
import { authOptions } from "@/libs/authOptions";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Fetch user's budget (there should be only one per user)
  let budget = await prisma.budget.findFirst({
    where: { userId: user.id },
    include: { items: true },
  });

  // Create a default budget if none exists
  if (!budget) {
    budget = await prisma.budget.create({
      data: {
        title: "My Budget",
        month: new Date(),
        totalIncome: 0,
        userId: user.id,
        items: {
          create: [],
        },
      },
      include: { items: true },
    });
  }

  return NextResponse.json({ 
    success: true,
    budget 
  });
}
