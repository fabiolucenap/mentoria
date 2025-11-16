import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/profissoes - Lista todas as profissões
export async function GET() {
  try {
    const profissoes = await prisma.profissao.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(profissoes)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar profissões' }, { status: 500 })
  }
}

// POST /api/profissoes - Cria uma nova profissão
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { titulo, descricao, competencias } = body

    // Validação simples
    if (!titulo || !competencias) {
      return NextResponse.json(
        { error: 'Título e competências são obrigatórios' },
        { status: 400 }
      )
    }

    const novaProfissao = await prisma.profissao.create({
      data: {
        titulo,
        descricao,
        competencias, // Espera-se um array de strings ["Skill A", "Skill B"]
      },
    })

    return NextResponse.json(novaProfissao, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao criar profissão' }, { status: 500 })
  }
}

