import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const roomSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  capacity: z.number().int().positive().optional(),
  location: z.string().optional(),
  amenities: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const room = await prisma.room.findUnique({
      where: { id: params.id },
      include: {
        bookings: {
          where: {
            status: {
              in: ['PENDING', 'CONFIRMED'],
            },
          },
          select: {
            id: true,
            startTime: true,
            endTime: true,
            status: true,
          },
        },
      },
    })

    if (!room) {
      return NextResponse.json(
        { error: 'Аудитория не найдена' },
        { status: 404 }
      )
    }

    return NextResponse.json(room)
  } catch (error) {
    return NextResponse.json(
      { error: 'Ошибка при получении аудитории' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const data = roomSchema.parse(body)

    const updateData: any = { ...data }
    if (data.imageUrl === '') updateData.imageUrl = null
    if (data.amenities === '') updateData.amenities = null

    const room = await prisma.room.update({
      where: { id: params.id },
      data: updateData,
    })

    return NextResponse.json(room)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Неверные данные', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Ошибка при обновлении аудитории' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.room.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Аудитория удалена' })
  } catch (error) {
    return NextResponse.json(
      { error: 'Ошибка при удалении аудитории' },
      { status: 500 }
    )
  }
}

