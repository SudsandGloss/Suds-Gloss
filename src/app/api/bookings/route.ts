import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { calculateBookingEstimate, calculateServiceHours, formatDate, formatTime } from "@/lib/utils";
import { sendBookingConfirmation } from "@/lib/email";

const vehicleSchema = z.object({
  type: z.enum(["CAR", "SUV", "TRUCK"]),
  service: z.enum(["INTERIOR", "EXTERIOR", "FULL_DETAIL"]),
});

const bookingSchema = z.object({
  slotId: z.string(),
  vehicles: z.array(vehicleSchema).min(1),
  notes: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const userId = session.user.role === "ADMIN"
    ? (searchParams.get("userId") ?? undefined)
    : session.user.id;

  const bookings = await prisma.booking.findMany({
    where: userId ? { userId } : undefined,
    include: {
      user: { select: { firstName: true, lastName: true, email: true, phone: true } },
      slot: true,
      vehicles: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(bookings);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const data = bookingSchema.parse(body);

    const slot = await prisma.availableSlot.findUnique({ where: { id: data.slotId } });
    if (!slot) return NextResponse.json({ error: "Slot not found" }, { status: 404 });
    if (slot.isBooked) return NextResponse.json({ error: "Slot already booked" }, { status: 409 });

    const estimate = calculateBookingEstimate(data.vehicles);

    const booking = await prisma.booking.create({
      data: {
        userId: session.user.id,
        slotId: data.slotId,
        notes: data.notes,
        totalHours: estimate.estimatedHours,
        totalPrice: estimate.estimatedPrice,
        vehicles: {
          create: data.vehicles.map((v) => {
            const { min, max } = calculateServiceHours(v.type, v.service);
            return { type: v.type, service: v.service, hours: (min + max) / 2 };
          }),
        },
      },
      include: { vehicles: true, slot: true, user: true },
    });

    await prisma.availableSlot.update({
      where: { id: data.slotId },
      data: { isBooked: true },
    });

    try {
      await sendBookingConfirmation({
        customerName: `${session.user.firstName} ${session.user.lastName}`,
        customerEmail: session.user.email!,
        bookingDate: formatDate(slot.date),
        startTime: formatTime(slot.startTime),
        vehicles: data.vehicles.map((v) => ({ type: v.type, service: v.service })),
        totalPrice: estimate.estimatedPrice,
        totalHours: estimate.estimatedHours,
        bookingId: booking.id,
      });
    } catch {}

    return NextResponse.json(booking, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
