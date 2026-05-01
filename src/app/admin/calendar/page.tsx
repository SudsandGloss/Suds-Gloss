"use client";

import { useEffect, useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, isBefore, startOfDay } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, Trash2, Loader2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate, formatTime } from "@/lib/utils";

type Slot = { id: string; date: string; startTime: string; endTime: string; isBooked: boolean };

export default function AdminCalendarPage() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [calMonth, setCalMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [newStart, setNewStart] = useState("09:00");
  const [newEnd, setNewEnd] = useState("11:00");
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/slots?all=true");
    const data = await res.json();
    setSlots(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const daysInMonth = eachDayOfInterval({ start: startOfMonth(calMonth), end: endOfMonth(calMonth) });
  const slotsForSelected = selectedDate
    ? slots.filter((s) => isSameDay(new Date(s.date), selectedDate))
    : [];

  async function addSlot() {
    if (!selectedDate) return;
    setAdding(true);
    const res = await fetch("/api/slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: selectedDate.toISOString(),
        startTime: newStart,
        endTime: newEnd,
      }),
    });
    if (res.ok) await load();
    setAdding(false);
  }

  async function deleteSlot(id: string) {
    setDeleting(id);
    await fetch(`/api/slots/${id}`, { method: "DELETE" });
    setSlots((s) => s.filter((sl) => sl.id !== id));
    setDeleting(null);
  }

  function hasSlots(day: Date) {
    return slots.some((s) => isSameDay(new Date(s.date), day));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Manage Calendar</h1>
        <p className="text-gray-500 mt-1">Add or remove available time slots</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Calendar */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <Button variant="ghost" size="icon" onClick={() => setCalMonth(subMonths(calMonth, 1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="font-semibold text-gray-900">{format(calMonth, "MMMM yyyy")}</span>
              <Button variant="ghost" size="icon" onClick={() => setCalMonth(addMonths(calMonth, 1))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {["S","M","T","W","T","F","S"].map((d, i) => (
                <div key={i} className="text-xs font-medium text-gray-400 py-1">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: daysInMonth[0].getDay() }).map((_, i) => <div key={`e${i}`} />)}
              {daysInMonth.map((day) => {
                const isPast = isBefore(startOfDay(day), startOfDay(new Date()));
                const hasSlot = hasSlots(day);
                const isSelected = selectedDate && isSameDay(day, selectedDate);
                return (
                  <button
                    key={day.toISOString()}
                    disabled={isPast}
                    onClick={() => setSelectedDate(day)}
                    className={`relative h-9 w-full rounded-lg text-sm font-medium transition-colors
                      ${isPast ? "text-gray-200 cursor-not-allowed" : ""}
                      ${!isPast && !isSelected ? "hover:bg-gray-50 text-gray-900" : ""}
                      ${isSelected ? "bg-blue-600 text-white" : ""}
                    `}
                  >
                    {format(day, "d")}
                    {hasSlot && (
                      <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full
                        ${isSelected ? "bg-white" : "bg-blue-500"}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Slot manager */}
        <div className="space-y-4">
          {selectedDate ? (
            <>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">{formatDate(selectedDate)}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Start Time</Label>
                      <Input type="time" value={newStart} onChange={(e) => setNewStart(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>End Time</Label>
                      <Input type="time" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} />
                    </div>
                  </div>
                  <Button onClick={addSlot} disabled={adding} className="w-full">
                    {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    Add Slot
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    Available Slots ({slotsForSelected.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {slotsForSelected.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">No slots for this day</p>
                  ) : (
                    <div className="space-y-2">
                      {slotsForSelected.map((slot) => (
                        <div key={slot.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="text-sm">
                            <span className="font-medium text-gray-900">
                              {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                            </span>
                            {slot.isBooked && (
                              <span className="ml-2 text-xs text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded-full">
                                Booked
                              </span>
                            )}
                          </div>
                          {!slot.isBooked && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteSlot(slot.id)}
                              disabled={deleting === slot.id}
                              className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                            >
                              {deleting === slot.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          ) : (
            <div className="flex items-center justify-center h-full min-h-48 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl">
              Select a date to manage slots
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
