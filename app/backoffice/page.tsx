"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RoomForm } from "@/components/admin/RoomForm";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Edit, Trash2, Building2, Users, Calendar } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Room {
  id: string;
  name: string;
  description?: string;
  capacity: number;
  location?: string;
  amenities?: string;
  imageUrl?: string;
}

interface Booking {
  id: string;
  startTime: string;
  endTime: string;
  status: string;
  purpose?: string;
  user: {
    id: string;
    name?: string;
    email: string;
  };
  room: {
    id: string;
    name: string;
  };
}

interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
  createdAt: string;
  _count: {
    bookings: number;
  };
}

type TabType = "rooms" | "bookings" | "users";

export default function BackofficePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("rooms");
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [roomFormOpen, setRoomFormOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Проверяем авторизацию и роль
    const storedUserId = localStorage.getItem("userId");
    const storedUserRole = localStorage.getItem("userRole");

    if (!storedUserId) {
      // Если пользователь не авторизован, перенаправляем на страницу входа
      window.location.href = "/login";
      return;
    }

    if (storedUserRole !== "ADMIN") {
      // Если пользователь не администратор, перенаправляем в веб-вью
      window.location.href = "/web-view";
      return;
    }

    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "rooms") {
        const response = await fetch("/api/rooms");
        if (response.ok) {
          const data = await response.json();
          setRooms(data);
        }
      } else if (activeTab === "bookings") {
        const response = await fetch("/api/bookings");
        if (response.ok) {
          const data = await response.json();
          setBookings(data);
        }
      } else if (activeTab === "users") {
        const response = await fetch("/api/users");
        if (response.ok) {
          const data = await response.json();
          setUsers(data);
        }
      }
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось загрузить данные",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = () => {
    setSelectedRoom(null);
    setRoomFormOpen(true);
  };

  const handleEditRoom = (room: Room) => {
    setSelectedRoom(room);
    setRoomFormOpen(true);
  };

  const handleDeleteRoom = async (id: string) => {
    if (!confirm("Вы уверены, что хотите удалить эту аудиторию?")) return;

    try {
      const response = await fetch(`/api/rooms/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast({
          title: "Успешно",
          description: "Аудитория удалена",
        });
        fetchData();
      } else {
        throw new Error("Ошибка при удалении");
      }
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleUpdateBookingStatus = async (id: string, status: string) => {
    try {
      const response = await fetch(`/api/bookings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        toast({
          title: "Успешно",
          description: "Статус бронирования обновлен",
        });
        fetchData();
      } else {
        throw new Error("Ошибка при обновлении");
      }
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!confirm("Вы уверены, что хотите удалить это бронирование?")) return;

    try {
      const response = await fetch(`/api/bookings/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast({
          title: "Успешно",
          description: "Бронирование удалено",
        });
        fetchData();
      } else {
        throw new Error("Ошибка при удалении");
      }
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Панель администратора</h1>
            <div className="flex gap-2">
              <Link href="/web-view">
                <Button variant="outline">Вернуться к сайту</Button>
              </Link>
              <Button
                variant="outline"
                onClick={() => {
                  localStorage.removeItem("userId");
                  localStorage.removeItem("userRole");
                  localStorage.removeItem("userName");
                  localStorage.removeItem("userEmail");
                  router.push("/login");
                }}
              >
                Выйти
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-4 mb-6">
          <Button
            variant={activeTab === "rooms" ? "default" : "outline"}
            onClick={() => setActiveTab("rooms")}
          >
            <Building2 className="h-4 w-4 mr-2" />
            Аудитории
          </Button>
          <Button
            variant={activeTab === "bookings" ? "default" : "outline"}
            onClick={() => setActiveTab("bookings")}
          >
            <Calendar className="h-4 w-4 mr-2" />
            Бронирования
          </Button>
          <Button
            variant={activeTab === "users" ? "default" : "outline"}
            onClick={() => setActiveTab("users")}
          >
            <Users className="h-4 w-4 mr-2" />
            Пользователи
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Загрузка...</p>
          </div>
        ) : (
          <>
            {activeTab === "rooms" && (
              <div>
                <div className="mb-4 flex justify-between items-center">
                  <h2 className="text-xl font-semibold">
                    Управление аудиториями
                  </h2>
                  <Button onClick={handleCreateRoom}>
                    <Plus className="h-4 w-4 mr-2" />
                    Создать аудиторию
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {rooms.map((room) => (
                    <Card key={room.id}>
                      <CardHeader>
                        <CardTitle>{room.name}</CardTitle>
                        {room.description && (
                          <CardDescription>{room.description}</CardDescription>
                        )}
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 mb-4 text-sm text-muted-foreground">
                          {room.location && <p>📍 {room.location}</p>}
                          <p>👥 Вместимость: {room.capacity}</p>
                          {room.amenities && <p>✨ {room.amenities}</p>}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditRoom(room)}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Редактировать
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteRoom(room.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Удалить
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                {rooms.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">
                      Аудитории не найдены
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "bookings" && (
              <div>
                <h2 className="text-xl font-semibold mb-4">
                  Управление бронированиями
                </h2>
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <Card key={booking.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle>{booking.room.name}</CardTitle>
                            <CardDescription>
                              {booking.user.name || booking.user.email}
                            </CardDescription>
                          </div>
                          <Select
                            value={booking.status}
                            onValueChange={(value) =>
                              handleUpdateBookingStatus(booking.id, value)
                            }
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PENDING">Ожидает</SelectItem>
                              <SelectItem value="CONFIRMED">
                                Подтверждено
                              </SelectItem>
                              <SelectItem value="CANCELLED">
                                Отменено
                              </SelectItem>
                              <SelectItem value="COMPLETED">
                                Завершено
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 mb-4 text-sm">
                          <p>
                            📅{" "}
                            {format(
                              new Date(booking.startTime),
                              "dd.MM.yyyy HH:mm",
                              { locale: ru }
                            )}{" "}
                            -{" "}
                            {format(
                              new Date(booking.endTime),
                              "dd.MM.yyyy HH:mm",
                              { locale: ru }
                            )}
                          </p>
                          {booking.purpose && <p>📝 {booking.purpose}</p>}
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteBooking(booking.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Удалить
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                {bookings.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">
                      Бронирования не найдены
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "users" && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Пользователи</h2>
                <div className="space-y-4">
                  {users.map((user) => (
                    <Card key={user.id}>
                      <CardHeader>
                        <CardTitle>{user.name || user.email}</CardTitle>
                        <CardDescription>{user.email}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex justify-between items-center">
                          <div className="space-y-1 text-sm">
                            <p>
                              <span className="font-medium">Роль:</span>{" "}
                              {user.role === "ADMIN"
                                ? "Администратор"
                                : "Студент"}
                            </p>
                            <p>
                              <span className="font-medium">Бронирований:</span>{" "}
                              {user._count.bookings}
                            </p>
                            <p className="text-muted-foreground">
                              Зарегистрирован:{" "}
                              {format(new Date(user.createdAt), "dd.MM.yyyy", {
                                locale: ru,
                              })}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                {users.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">
                      Пользователи не найдены
                    </p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <RoomForm
        open={roomFormOpen}
        onOpenChange={setRoomFormOpen}
        room={selectedRoom}
        onSuccess={fetchData}
      />
    </div>
  );
}
