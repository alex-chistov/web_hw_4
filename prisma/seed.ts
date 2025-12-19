import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Начало заполнения базы данных...')

  // Создание администратора
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@hse.ru' },
    update: {},
    create: {
      email: 'admin@hse.ru',
      name: 'Администратор',
      password: adminPassword,
      role: 'ADMIN',
    },
  })
  console.log('Администратор создан:', admin.email)

  // Создание тестового студента
  const studentPassword = await bcrypt.hash('student123', 10)
  const student = await prisma.user.upsert({
    where: { email: 'student@hse.ru' },
    update: {},
    create: {
      email: 'student@hse.ru',
      name: 'Иван Иванов',
      password: studentPassword,
      role: 'STUDENT',
    },
  })
  console.log('Студент создан:', student.email)

  // Удаляем существующие комнаты для чистого seed
  await prisma.room.deleteMany({})
  
  // Создание коворкинга
  const room1 = await prisma.room.create({
    data: {
      name: 'Коворкинг ВШЭ',
      description: 'Современный коворкинг с зонами для работы и отдыха. Идеальное место для учебы, работы над проектами и совместной деятельности студентов.',
      capacity: 30,
      location: 'Корпус А, 1 этаж',
      amenities: 'Wi-Fi, Розетки, Столы для работы, Зона отдыха, Кулер',
      imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    },
  })

  console.log('Коворкинг создан:', room1.name)

  // Создание тестового бронирования (опционально)
  try {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(10, 0, 0, 0)

    const endTime = new Date(tomorrow)
    endTime.setHours(12, 0, 0, 0)

    const booking = await prisma.booking.create({
      data: {
        userId: student.id,
        roomId: room1.id,
        startTime: tomorrow,
        endTime: endTime,
        purpose: 'Совещание команды проекта',
        status: 'CONFIRMED',
      },
    })
    console.log('Тестовое бронирование создано')
  } catch (e) {
    console.log('Пропуск создания бронирования (может уже существовать)')
  }
  console.log('Заполнение базы данных завершено!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

