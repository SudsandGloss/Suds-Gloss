import Link from "next/link";
import { Car, Sparkles, Clock, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg">Suds & Gloss</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button>Book Now</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1 flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-slate-50 px-4 py-24">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            Premium Car Detailing
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 leading-tight mb-6">
            Your Car Deserves
            <span className="text-blue-600"> the Best.</span>
          </h1>
          <p className="text-xl text-gray-500 mb-10 max-w-xl mx-auto">
            Professional detailing services starting at $35/hour. Interior, exterior, or full detail — book your slot in minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto">
                Book an Appointment
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Sign In to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Why Choose Suds & Gloss?</h2>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              {
                icon: Car,
                title: "All Vehicle Types",
                desc: "Cars, SUVs, and trucks — we detail them all with the same precision and care.",
              },
              {
                icon: Clock,
                title: "Flexible Scheduling",
                desc: "Choose from available time slots that fit your schedule. Online booking, instant confirmation.",
              },
              {
                icon: Shield,
                title: "Admin-Approved",
                desc: "Every booking is personally reviewed and approved to ensure the highest quality service.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center p-6">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Icon className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Simple, Transparent Pricing</h2>
          <p className="text-center text-gray-500 mb-12">$35/hour · Estimated at booking · Final price based on actual time</p>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { service: "Interior", car: "2–3 hrs", suv: "3–4 hrs", truck: "3–4 hrs" },
              { service: "Exterior", car: "2–3 hrs", suv: "3–4 hrs", truck: "3–4 hrs" },
              { service: "Full Detail", car: "3–5 hrs", suv: "4–6 hrs", truck: "4–6 hrs" },
            ].map((row) => (
              <div key={row.service} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4 text-lg">{row.service}</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Car / Sedan</span><span className="font-medium">{row.car}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">SUV</span><span className="font-medium">{row.suv}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Truck</span><span className="font-medium">{row.truck}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-4 text-center text-sm">
        <p>© 2025 Suds and Gloss. All rights reserved.</p>
      </footer>
    </div>
  );
}
