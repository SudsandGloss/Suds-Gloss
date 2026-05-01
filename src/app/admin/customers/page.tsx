import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Mail, Phone } from "lucide-react";

export default async function CustomersPage() {
  const customers = await prisma.user.findMany({
    where: { role: "USER" },
    include: {
      _count: { select: { bookings: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <p className="text-gray-500 mt-1">{customers.length} registered customer{customers.length !== 1 ? "s" : ""}</p>
      </div>

      {customers.length === 0 ? (
        <Card>
          <CardContent className="text-center py-16">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No customers yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {customers.map((c) => (
            <Card key={c.id}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold">
                      {c.firstName[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{c.firstName} {c.lastName}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="flex items-center gap-1 text-sm text-gray-500">
                          <Mail className="h-3 w-3" /> {c.email}
                        </span>
                        {c.phone && (
                          <span className="flex items-center gap-1 text-sm text-gray-500">
                            <Phone className="h-3 w-3" /> {c.phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-semibold text-gray-900">{c._count.bookings} booking{c._count.bookings !== 1 ? "s" : ""}</p>
                    <p className="text-gray-400">Since {formatDate(c.createdAt)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
