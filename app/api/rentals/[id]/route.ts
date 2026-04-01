import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rental = await prisma.rental.findUnique({
    where: { id: Number(id) },
    include: { office: true, reminders: true },
  });
  if (!rental) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(rental);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { tenantName, tenantEmail, tenantPhone, company, startDate, endDate, notes, status } = body;

  const rental = await prisma.rental.update({
    where: { id: Number(id) },
    data: {
      tenantName,
      tenantEmail,
      tenantPhone,
      company,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      notes,
      status,
    },
    include: { office: true },
  });
  return NextResponse.json(rental);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await prisma.reminder.deleteMany({ where: { rentalId: Number(id) } });
  await prisma.rental.delete({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}
