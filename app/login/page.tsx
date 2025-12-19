"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
      const body = isLogin
        ? { email, password }
        : { email, password, name: name || undefined };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ошибка при выполнении запроса");
      }

      // Сохраняем ID пользователя, роль и имя
      if (data.user?.id) {
        localStorage.setItem("userId", data.user.id);
        if (data.user.role) {
          localStorage.setItem("userRole", data.user.role);
        }
        if (data.user.name) {
          localStorage.setItem("userName", data.user.name);
        }
        if (data.user.email) {
          localStorage.setItem("userEmail", data.user.email);
        }
        toast({
          title: "Успешно!",
          description: isLogin
            ? "Вы успешно вошли"
            : "Регистрация прошла успешно",
        });
        // Перенаправляем администраторов в админ-панель, остальных в веб-вью
        if (data.user.role === "ADMIN") {
          router.push("/backoffice");
        } else {
          router.push("/web-view");
        }
      } else {
        throw new Error("Не получен ID пользователя");
      }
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            {isLogin ? "Вход" : "Регистрация"}
          </CardTitle>
          <CardDescription>
            {isLogin
              ? "Войдите в систему для бронирования коворкинга"
              : "Создайте аккаунт для бронирования коворкинга"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="grid gap-2">
                <Label htmlFor="name">Имя (необязательно)</Label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ваше имя"
                />
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Пароль</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Минимум 6 символов"
                minLength={6}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading
                ? "Обработка..."
                : isLogin
                ? "Войти"
                : "Зарегистрироваться"}
            </Button>
          </form>

          <div className="mt-4 text-center text-sm">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setEmail("");
                setPassword("");
                setName("");
              }}
              className="text-primary hover:underline"
            >
              {isLogin
                ? "Нет аккаунта? Зарегистрируйтесь"
                : "Уже есть аккаунт? Войдите"}
            </button>
          </div>

          <div className="mt-4 pt-4 border-t text-center text-sm text-muted-foreground">
            <p>Тестовые аккаунты:</p>
            <p>Администратор: admin@hse.ru / admin123</p>
            <p>Студент: student@hse.ru / student123</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
