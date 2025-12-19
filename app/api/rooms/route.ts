import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const roomSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  capacity: z.number().int().positive(),
  location: z.string().optional(),
  amenities: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
})

export async function GET(request: NextRequest) {
  try {
    const rooms = await prisma.room.findMany({
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(rooms)
  } catch (error) {
    return NextResponse.json(
      { error: 'Ошибка при получении аудиторий' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = roomSchema.parse(body)

    const room = await prisma.room.create({
      data: {
        ...data,
        amenities: data.amenities || null,
        imageUrl: data.imageUrl || null,
      },
    })

    return NextResponse.json(room, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Неверные данные', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Ошибка при создании аудитории' },
      { status: 500 }
    )
  }
}

