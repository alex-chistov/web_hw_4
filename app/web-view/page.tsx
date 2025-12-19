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
import { BookingDialog } from "@/components/BookingDialog";
import { useToast } from "@/components/ui/use-toast";
import { Calendar, Clock, MapPin, Users, BookOpen, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Coworking {
  id: string;
  name: string;
  description?: string;
  capacity: number;
  location?: string;
  amenities?: string;
  imageUrl?: string;
}

export default function WebViewPage() {
  const [coworking, setCoworking] = useState<Coworking | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [userId, setUserId] = useState("");
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    // Проверяем авторизацию
    const storedUserId = localStorage.getItem("userId");
    const storedUserRole = localStorage.getItem("userRole");

    if (!storedUserId) {
      // Если пользователь не авторизован, перенаправляем на страницу входа
      window.location.href = "/login";
      return;
    }

    setUserId(storedUserId);
    setUserRole(storedUserRole);
    setUserName(localStorage.getItem("userName"));
    fetchCoworking();
  }, []);

  const fetchCoworking = async () => {
    try {
      const response = await fetch("/api/rooms");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const rooms = await response.json();

      if (!rooms || rooms.length === 0) {
        console.log("Список комнат пуст");
        setLoading(false);
        return;
      }

      // Берем первую комнату как коворкинг, или ищем по названию
      const coworkingRoom =
        rooms.find(
          (r: any) => r.name && r.name.toLowerCase().includes("коворкинг")
        ) || rooms[0];

      if (coworkingRoom) {
        console.log("Коворкинг найден:", coworkingRoom.name);
        setCoworking(coworkingRoom);
      } else {
        console.log("Коворкинг не найден в списке комнат");
      }
    } catch (error) {
      console.error("Ошибка при загрузке коворкинга:", error);
      toast({
        title: "Ошибка",
        description: "Не удалось загрузить информацию о коворкинге",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBookCoworking = () => {
    if (!userId) {
      toast({
        title: "Ошибка",
        description: "Необходима авторизация",
        variant: "destructive",
      });
      return;
    }
    if (!coworking) {
      toast({
        title: "Ошибка",
        description: "Коворкинг не найден",
        variant: "destructive",
      });
      return;
    }
    setBookingDialogOpen(true);
  };

  const handleBookingCreated = () => {
    // Можно обновить информацию о занятости
  };

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Загрузка...</p>
      </div>
    );
  }

  if (!coworking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white">
        <div className="text-center max-w-md px-4">
          <p className="text-muted-foreground text-lg mb-4">
            Коворкинг пока не настроен
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            Пожалуйста, обратитесь к администратору для настройки коворкинга
          </p>
          <Link href="/backoffice">
            <Button variant="outline">Перейти в админ-панель</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Бронирование коворкинга ВШЭ
            </h1>
            {userName && (
              <p className="text-lg text-gray-700 mb-1">
                Добро пожаловать, {userName}!
              </p>
            )}
            <p className="text-lg text-gray-600">
              Выберите дату и время для бронирования
            </p>
          </div>
          <div className="flex gap-2 flex-col sm:flex-row w-full sm:w-auto">
            <Link href="/web-view/my-bookings">
              <Button variant="outline" className="w-full sm:w-auto">
                <BookOpen className="h-4 w-4 mr-2" />
                Мои бронирования
              </Button>
            </Link>
            {userRole === "ADMIN" && (
              <Link href="/backoffice">
                <Button variant="outline" className="w-full sm:w-auto">
                  Админ-панель
                </Button>
              </Link>
            )}
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Выйти
            </Button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          <Card className="mb-6">
            {coworking.imageUrl && (
              <div className="h-64 bg-gray-200 rounded-t-lg overflow-hidden">
                <img
                  src={coworking.imageUrl}
                  alt={coworking.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <CardHeader>
              <CardTitle className="text-2xl">{coworking.name}</CardTitle>
              {coworking.description && (
                <CardDescription className="text-base">
                  {coworking.description}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {coworking.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    <span className="text-sm">{coworking.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  <span className="text-sm">
                    Вместимость: {coworking.capacity} человек
                  </span>
                </div>
                {coworking.amenities && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    <span className="text-sm">{coworking.amenities}</span>
                  </div>
                )}
              </div>
              <Button
                size="lg"
                className="w-full"
                onClick={handleBookCoworking}
              >
                <Clock className="h-5 w-5 mr-2" />
                Забронировать место
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <BookingDialog
        open={bookingDialogOpen}
        onOpenChange={setBookingDialogOpen}
        coworking={coworking}
        userId={userId}
        onBookingCreated={handleBookingCreated}
      />
    </div>
  );
}
