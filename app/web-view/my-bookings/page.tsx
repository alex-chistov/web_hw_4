"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Calendar, Clock, Building2, X, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Booking {
  id: string;
  startTime: string;
  endTime: string;
  status: string;
  purpose?: string;
  room: {
    id: string;
    name: string;
    location?: string;
  };
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState("");
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId");
    const storedUserRole = localStorage.getItem("userRole");
    const storedUserName = localStorage.getItem("userName");
    if (!storedUserId) {
      // Перенаправляем на страницу входа, если пользователь не авторизован
      window.location.href = "/login";
      return;
    }
    setUserId(storedUserId);
    setUserRole(storedUserRole);
    setUserName(storedUserName);
    fetchBookings(storedUserId);
  }, []);

  const fetchBookings = async (id: string) => {
    try {
      const response = await fetch(`/api/bookings?userId=${id}`);
      if (response.ok) {
        const data = await response.json();
        setBookings(data);
      }
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось загрузить бронирования",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });

      if (response.ok) {
        toast({
          title: "Успешно",
          description: "Бронирование отменено",
        });
        if (userId) fetchBookings(userId);
      } else {
        throw new Error("Ошибка при отмене бронирования");
      }
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-green-100 text-green-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      case "COMPLETED":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "Подтверждено";
      case "PENDING":
        return "Ожидает подтверждения";
      case "CANCELLED":
        return "Отменено";
      case "COMPLETED":
        return "Завершено";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Загрузка...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Мои бронирования
            </h1>
            {userName && (
              <p className="text-lg text-gray-700 mb-1">{userName}</p>
            )}
            <p className="text-lg text-gray-600">
              Управление вашими бронированиями
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/web-view">
              <Button variant="outline">Вернуться к аудиториям</Button>
            </Link>
            {userRole === "ADMIN" && (
              <Link href="/backoffice">
                <Button variant="outline">Админ-панель</Button>
              </Link>
            )}
            <Button
              variant="outline"
              onClick={() => {
                localStorage.removeItem("userId");
                localStorage.removeItem("userRole");
                router.push("/login");
              }}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Выйти
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          {bookings.map((booking) => (
            <Card key={booking.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 mb-2">
                      <Building2 className="h-5 w-5 text-primary" />
                      {booking.room.name}
                    </CardTitle>
                    {booking.room.location && (
                      <CardDescription>{booking.room.location}</CardDescription>
                    )}
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      booking.status
                    )}`}
                  >
                    {getStatusText(booking.status)}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    {format(new Date(booking.startTime), "dd.MM.yyyy", {
                      locale: ru,
                    })}
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    {format(new Date(booking.startTime), "HH:mm", {
                      locale: ru,
                    })}{" "}
                    -{" "}
                    {format(new Date(booking.endTime), "HH:mm", { locale: ru })}
                  </div>
                  {booking.purpose && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Цель: {booking.purpose}
                    </p>
                  )}
                </div>
                {booking.status !== "CANCELLED" &&
                  booking.status !== "COMPLETED" && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleCancelBooking(booking.id)}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Отменить
                    </Button>
                  )}
              </CardContent>
            </Card>
          ))}
        </div>

        {bookings.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg mb-4">
              У вас пока нет бронирований
            </p>
            <Link href="/web-view">
              <Button>Посмотреть доступные аудитории</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
