import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendReminderEmail } from "@/lib/email";

export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const results = [];

  for (const daysBefore of [7, 3]) {
    const targetDate = new Date(now);
    targetDate.setDate(targetDate.getDate() + daysBefore);

    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const rentals = await prisma.rental.findMany({
      where: {
        status: "active",
        endDate: { gte: startOfDay, lte: endOfDay },
      },
      include: { office: true, reminders: true },
    });

    for (const rental of rentals) {
      const alreadySent = rental.reminders.some(
        (r) => r.daysBefore === daysBefore && r.sentAt !== null
      );
      if (alreadySent) continue;

      try {
        await sendReminderEmail({
          tenantName: rental.tenantName,
          tenantEmail: rental.tenantEmail,
          officeName: rental.office.name,
          endDate: rental.endDate,
          daysBefore,
        });

        await prisma.reminder.upsert({
          where: {
            id: rental.reminders.find((r) => r.daysBefore === daysBefore)?.id ?? -1,
          },
          update: { sentAt: now },
          create: {
            rentalId: rental.id,
            daysBefore,
            sentAt: now,
          },
        });

        results.push({ rentalId: rental.id, daysBefore, status: "sent" });
      } catch (err) {
        results.push({ rentalId: rental.id, daysBefore, status: "error", error: String(err) });
      }
    }
  }

  return NextResponse.json({ processed: results.length, results });
}
