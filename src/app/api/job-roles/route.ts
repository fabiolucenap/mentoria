import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/job-roles - Lista todas as profissões
export async function GET() {
  try {
    const jobRoles = await prisma.jobRole.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(jobRoles)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar profissões' }, { status: 500 })
  }
}

// POST /api/job-roles - Cria uma nova profissão
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, requiredSkills } = body

    // Validação simples
    if (!title || !requiredSkills) {
      return NextResponse.json(
        { error: 'Título e competências são obrigatórios' },
        { status: 400 }
      )
    }

    // Garante que requiredSkills seja um array
    const skillsArray = Array.isArray(requiredSkills)
      ? requiredSkills
      : typeof requiredSkills === 'string'
      ? requiredSkills.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0)
      : []

    if (skillsArray.length === 0) {
      return NextResponse.json(
        { error: 'Pelo menos uma competência é obrigatória' },
        { status: 400 }
      )
    }

    const novaJobRole = await prisma.jobRole.create({
      data: {
        title,
        requiredSkills: skillsArray,
      },
    })

    return NextResponse.json(novaJobRole, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar profissão:', error)
    return NextResponse.json({ error: 'Erro ao criar profissão' }, { status: 500 })
  }
}

