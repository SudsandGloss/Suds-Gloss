"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Car, Plus, Trash2, Loader2, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { calculateBookingEstimate, formatCurrency, formatDate, formatTime } from "@/lib/utils";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isBefore, startOfDay, addMonths, subMonths } from "date-fns";

type Slot = { id: string; date: string; startTime: string; endTime: string };
type Vehicle = { type: "CAR" | "SUV" | "TRUCK"; service: "INTERIOR" | "EXTERIOR" | "FULL_DETAIL" };

const VEHICLE_TYPES = ["CAR", "SUV", "TRUCK"] as const;
const SERVICE_TYPES = ["INTERIOR", "EXTERIOR", "FULL_DETAIL"] as const;
const SERVICE_LABELS: Record<string, string> = {
  INTERIOR: "Interior",
  EXTERIOR: "Exterior",
  FULL_DETAIL: "Full Detail",
};

const STEPS = ["Vehicles", "Date & Time", "Review"];

export default function NewBookingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [vehicles, setVehicles] = useState<Vehicle[]>([{ type: "CAR", service: "EXTERIOR" }]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [calMonth, setCalMonth] = useState(new Date());
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch("/api/slots")
      .then((r) => r.json())
      .then(setSlots)
      .finally(() => setLoading(false));
  }, []);

  const estimate = calculateBookingEstimate(vehicles);
  const daysInMonth = eachDayOfInterval({ start: startOfMonth(calMonth), end: endOfMonth(calMonth) });
  const availableDates = slots.map((s) => new Date(s.date));
  const slotsForDate = selectedDate
    ? slots.filter((s) => isSameDay(new Date(s.date), selectedDate))
    : [];

  function addVehicle() {
    setVehicles((v) => [...v, { type: "CAR", service: "EXTERIOR" }]);
  }

  function removeVehicle(i: number) {
    setVehicles((v) => v.filter((_, idx) => idx !== i));
  }

  function updateVehicle(i: number, key: keyof Vehicle, value: string) {
    setVehicles((v) => v.map((veh, idx) => idx === i ? { ...veh, [key]: value } : veh));
  }

  async function submit() {
    if (!selectedSlot) return;
    setSubmitting(true);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId: selectedSlot.id, vehicles, notes }),
    });
    if (res.ok) {
      router.push("/dashboard/bookings");
    } else {
      alert("Failed to create booking. The slot may no longer be available.");
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">New Booking</h1>
        <p className="text-gray-500 mt-1">Book your detailing appointment in a few steps</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors
              ${i < step ? "bg-blue-600 text-white" : i === step ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-400"}`}>
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span className={`text-sm font-medium ${i === step ? "text-gray-900" : "text-gray-400"}`}>{s}</span>
            {i < STEPS.length - 1 && <div className="w-8 h-px bg-gray-200 mx-1" />}
          </div>
        ))}
      </div>

      {/* Step 0: Vehicles */}
      {step === 0 && (
        <div className="space-y-4">
          {vehicles.map((v, i) => (
            <Card key={i}>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Car className="h-4 w-4 text-blue-500" />
                  Vehicle {i + 1}
                </CardTitle>
                {vehicles.length > 1 && (
                  <Button variant="ghost" size="icon" onClick={() => removeVehicle(i)} className="text-red-500 hover:text-red-600 h-8 w-8">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Vehicle Type</Label>
                  <Select value={v.type} onValueChange={(val) => updateVehicle(i, "type", val)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {VEHICLE_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Service</Label>
                  <Select value={v.service} onValueChange={(val) => updateVehicle(i, "service", val)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {SERVICE_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>{SERVICE_LABELS[t]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          ))}

          <Button variant="outline" onClick={addVehicle} className="w-full border-dashed">
            <Plus className="h-4 w-4" />
            Add Another Vehicle
          </Button>

          {/* Estimate */}
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            <p className="text-sm font-semibold text-blue-900 mb-1">Estimated Total</p>
            <p className="text-2xl font-bold text-blue-700">
              {formatCurrency(estimate.minPrice)} – {formatCurrency(estimate.maxPrice)}
            </p>
            <p className="text-xs text-blue-600 mt-0.5">
              {estimate.minHours}–{estimate.maxHours} hours · $35/hr
            </p>
          </div>

          <Button className="w-full" onClick={() => setStep(1)}>
            Continue to Date & Time
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Step 1: Date & Time */}
      {step === 1 && (
        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : (
            <>
              <Card>
                <CardContent className="p-4">
                  {/* Month nav */}
                  <div className="flex items-center justify-between mb-4">
                    <Button variant="ghost" size="icon" onClick={() => setCalMonth(subMonths(calMonth, 1))}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="font-semibold text-gray-900">{format(calMonth, "MMMM yyyy")}</span>
                    <Button variant="ghost" size="icon" onClick={() => setCalMonth(addMonths(calMonth, 1))}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                  {/* Day grid */}
                  <div className="grid grid-cols-7 gap-1 text-center mb-2">
                    {["S","M","T","W","T","F","S"].map((d, i) => (
                      <div key={i} className="text-xs font-medium text-gray-400 py-1">{d}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {/* Empty cells for first day of month */}
                    {Array.from({ length: daysInMonth[0].getDay() }).map((_, i) => (
                      <div key={`e${i}`} />
                    ))}
                    {daysInMonth.map((day) => {
                      const hasSlot = availableDates.some((d) => isSameDay(d, day));
                      const isPast = isBefore(startOfDay(day), startOfDay(new Date()));
                      const isSelected = selectedDate && isSameDay(day, selectedDate);
                      return (
                        <button
                          key={day.toISOString()}
                          disabled={!hasSlot || isPast}
                          onClick={() => { setSelectedDate(day); setSelectedSlot(null); }}
                          className={`
                            h-9 w-full rounded-lg text-sm font-medium transition-colors
                            ${isPast ? "text-gray-200 cursor-not-allowed" : ""}
                            ${!hasSlot && !isPast ? "text-gray-300 cursor-not-allowed" : ""}
                            ${hasSlot && !isPast && !isSelected ? "text-gray-900 hover:bg-blue-50 hover:text-blue-700" : ""}
                            ${isSelected ? "bg-blue-600 text-white" : ""}
                            ${hasSlot && !isPast ? "font-semibold" : ""}
                          `}
                        >
                          {format(day, "d")}
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {selectedDate && (
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm font-semibold text-gray-700 mb-3">
                      Available times for {formatDate(selectedDate)}
                    </p>
                    {slotsForDate.length === 0 ? (
                      <p className="text-sm text-gray-500">No slots available for this date</p>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {slotsForDate.map((slot) => (
                          <button
                            key={slot.id}
                            onClick={() => setSelectedSlot(slot)}
                            className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors
                              ${selectedSlot?.id === slot.id
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-white text-gray-900 border-gray-200 hover:border-blue-400 hover:text-blue-600"}`}
                          >
                            {formatTime(slot.startTime)}
                          </button>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any special instructions or requests..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(0)} className="flex-1">
                  <ChevronLeft className="h-4 w-4" /> Back
                </Button>
                <Button className="flex-1" disabled={!selectedSlot} onClick={() => setStep(2)}>
                  Review Booking <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Step 2: Review */}
      {step === 2 && selectedSlot && (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Appointment</p>
                <p className="font-semibold text-gray-900">{formatDate(selectedSlot.date)}</p>
                <p className="text-gray-500">{formatTime(selectedSlot.startTime)} – {formatTime(selectedSlot.endTime)}</p>
              </div>
              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Vehicles</p>
                <div className="space-y-2">
                  {vehicles.map((v, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">{v.type.charAt(0) + v.type.slice(1).toLowerCase()} – {SERVICE_LABELS[v.service]}</span>
                      <Badge variant="secondary">{estimate.minHours / vehicles.length}–{estimate.maxHours / vehicles.length}h</Badge>
                    </div>
                  ))}
                </div>
              </div>
              {notes && (
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Notes</p>
                  <p className="text-sm text-gray-700">{notes}</p>
                </div>
              )}
              <div className="border-t border-gray-100 pt-4 flex justify-between items-end">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Estimated Total</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(estimate.minPrice)} – {formatCurrency(estimate.maxPrice)}</p>
                  <p className="text-xs text-gray-400">{estimate.minHours}–{estimate.maxHours} hrs · $35/hr</p>
                </div>
                <Badge variant="pending" className="text-sm px-3 py-1">Pending Approval</Badge>
              </div>
            </CardContent>
          </Card>

          <p className="text-sm text-gray-500 text-center">
            Your booking will be reviewed by our team. You&apos;ll receive an email confirmation once approved.
          </p>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
              <ChevronLeft className="h-4 w-4" /> Back
            </Button>
            <Button className="flex-1" onClick={submit} disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirm Booking
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
