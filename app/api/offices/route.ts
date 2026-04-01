import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const offices = await prisma.office.findMany({
    include: {
      rentals: {
        where: { status: "active" },
        orderBy: { endDate: "desc" },
        take: 1,
      },
    },
    orderBy: [{ type: "asc" }, { number: "asc" }],
  });
  return NextResponse.json(offices);
}
