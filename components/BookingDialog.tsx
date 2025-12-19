"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { TimePicker } from "@/components/ui/time-picker";

interface Coworking {
  id: string;
  name: string;
  description?: string;
  capacity: number;
  location?: string;
}

interface BookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coworking: Coworking | null;
  userId: string;
  onBookingCreated: () => void;
}

export function BookingDialog({
  open,
  onOpenChange,
  coworking,
  userId,
  onBookingCreated,
}: BookingDialogProps) {
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [purpose, setPurpose] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Устанавливаем завтрашний день как дату по умолчанию
      setDate(format(tomorrow, "yyyy-MM-dd"));
      setStartTime("09:00");
      setEndTime("10:00");
      setPurpose("");
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coworking) return;

    setLoading(true);
    try {
      const startDateTime = new Date(`${date}T${startTime}`);
      const endDateTime = new Date(`${date}T${endTime}`);

      // Проверка, что время окончания позже времени начала
      if (endDateTime <= startDateTime) {
        throw new Error("Время окончания должно быть позже времени начала");
      }

      // Проверка, что дата не в прошлом
      const now = new Date();
      if (startDateTime < now) {
        throw new Error("Нельзя бронировать время в прошлом");
      }

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          roomId: coworking.id,
          startTime: startDateTime.toISOString(),
          endTime: endDateTime.toISOString(),
          purpose,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ошибка при создании бронирования");
      }

      toast({
        title: "Успешно!",
        description: "Бронирование создано и ожидает подтверждения",
      });

      onBookingCreated();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Бронирование коворкинга</DialogTitle>
          <DialogDescription>
            Выберите дату и время для бронирования
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="date">Дата</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={format(new Date(), "yyyy-MM-dd")}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="start-time">Время начала</Label>
                <TimePicker
                  id="start-time"
                  value={startTime}
                  onChange={(value) => setStartTime(value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="end-time">Время окончания</Label>
                <TimePicker
                  id="end-time"
                  value={endTime}
                  onChange={(value) => setEndTime(value)}
                  required
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="purpose">
                Цель использования (необязательно)
              </Label>
              <Input
                id="purpose"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="Например: Работа над проектом"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Отмена
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Создание..." : "Забронировать"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
