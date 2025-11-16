import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

interface Params {
  params: Promise<{ id: string }>
}

// GET /api/profissoes/:id - Busca uma específica
export async function GET(request: Request, { params }: Params) {
  const { id } = await params
  const profissao = await prisma.profissao.findUnique({
    where: { id },
  })

  if (!profissao) {
    return NextResponse.json({ error: 'Profissão não encontrada' }, { status: 404 })
  }

  return NextResponse.json(profissao)
}

// PUT /api/profissoes/:id - Atualiza
export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params
    const body = await request.json()
    const atualizada = await prisma.profissao.update({
      where: { id },
      data: body,
    })
    return NextResponse.json(atualizada)
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Profissão não encontrada' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Erro ao atualizar' }, { status: 500 })
  }
}

// DELETE /api/profissoes/:id - Remove
export async function DELETE(request: Request, { params }: Params) {
  try {
    const { id } = await params
    await prisma.profissao.delete({
      where: { id },
    })
    return NextResponse.json({ message: 'Profissão excluída com sucesso' })
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Profissão não encontrada' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Erro ao excluir' }, { status: 500 })
  }
}

