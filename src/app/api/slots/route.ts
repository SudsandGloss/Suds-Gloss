import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";
  const showAll = isAdmin && req.nextUrl.searchParams.get("all") === "true";

  const slots = await prisma.availableSlot.findMany({
    where: showAll ? { date: { gte: new Date() } } : { date: { gte: new Date() }, isBooked: false },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  });
  return NextResponse.json(slots);
}

const slotSchema = z.object({
  date: z.string(),
  startTime: z.string(),
  endTime: z.string(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    if (Array.isArray(body)) {
      const slots = z.array(slotSchema).parse(body);
      const created = await prisma.availableSlot.createMany({
        data: slots.map((s) => ({
          date: new Date(s.date),
          startTime: s.startTime,
          endTime: s.endTime,
        })),
        skipDuplicates: true,
      });
      return NextResponse.json(created, { status: 201 });
    }

    const data = slotSchema.parse(body);
    const slot = await prisma.availableSlot.create({
      data: {
        date: new Date(data.date),
        startTime: data.startTime,
        endTime: data.endTime,
      },
    });
    return NextResponse.json(slot, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
