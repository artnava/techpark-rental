import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const rentals = await prisma.rental.findMany({
    include: { office: true },
    orderBy: { endDate: "asc" },
  });
  return NextResponse.json(rentals);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { officeId, tenantName, tenantEmail, tenantPhone, company, startDate, endDate, notes } = body;

  // Check for conflicting active rental on this office
  const conflict = await prisma.rental.findFirst({
    where: {
      officeId: Number(officeId),
      status: "active",
      OR: [
        { startDate: { lte: new Date(endDate) }, endDate: { gte: new Date(startDate) } },
      ],
    },
  });
  if (conflict) {
    return NextResponse.json({ error: "Office already rented for this period" }, { status: 409 });
  }

  const rental = await prisma.rental.create({
    data: {
      officeId: Number(officeId),
      tenantName,
      tenantEmail,
      tenantPhone,
      company,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      notes,
      status: "active",
    },
    include: { office: true },
  });

  return NextResponse.json(rental, { status: 201 });
}
