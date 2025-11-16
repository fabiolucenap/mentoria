import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/job-roles/[id] - Busca uma profissão por ID
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const jobRole = await prisma.jobRole.findUnique({
      where: { id },
    })

    if (!jobRole) {
      return NextResponse.json({ error: 'Profissão não encontrada' }, { status: 404 })
    }

    return NextResponse.json(jobRole)
  } catch (error) {
    console.error('Erro ao buscar profissão:', error)
    return NextResponse.json({ error: 'Erro ao buscar profissão' }, { status: 500 })
  }
}

// PUT /api/job-roles/[id] - Atualiza uma profissão
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { title, requiredSkills } = body

    // Validação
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

    const jobRoleAtualizado = await prisma.jobRole.update({
      where: { id },
      data: {
        title,
        requiredSkills: skillsArray,
      },
    })

    return NextResponse.json(jobRoleAtualizado)
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Profissão não encontrada' }, { status: 404 })
    }
    console.error('Erro ao atualizar profissão:', error)
    return NextResponse.json({ error: 'Erro ao atualizar profissão' }, { status: 500 })
  }
}

// DELETE /api/job-roles/[id] - Deleta uma profissão
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    await prisma.jobRole.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Profissão deletada com sucesso' })
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Profissão não encontrada' }, { status: 404 })
    }
    console.error('Erro ao deletar profissão:', error)
    return NextResponse.json({ error: 'Erro ao deletar profissão' }, { status: 500 })
  }
}

