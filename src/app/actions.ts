'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

// --- CREATE ---
export async function createJobRole(formData: FormData) {
  const titulo = formData.get('title') as string
  const skillsString = formData.get('skills') as string

  if (!titulo || !skillsString) {
    throw new Error('Título e Competências são obrigatórios')
  }

  // Converte string "Java, SQL, Git" em array ["Java", "SQL", "Git"]
  const competencias = skillsString.split(',').map((s) => s.trim()).filter((s) => s.length > 0)

  await prisma.profissao.create({
    data: {
      titulo,
      competencias,
    },
  })

  revalidatePath('/') // Atualiza a cache da página inicial
}

// --- READ ---
export async function getJobRoles() {
  return await prisma.profissao.findMany({
    orderBy: { createdAt: 'desc' },
  })
}

// --- DELETE ---
export async function deleteJobRole(id: string) {
  await prisma.profissao.delete({
    where: { id },
  })

  revalidatePath('/')
}

// --- UPDATE ---
export async function updateJobRole(id: string, formData: FormData) {
  const titulo = formData.get('title') as string
  const skillsString = formData.get('skills') as string

  const competencias = skillsString.split(',').map((s) => s.trim()).filter((s) => s.length > 0)

  await prisma.profissao.update({
    where: { id },
    data: {
      titulo,
      competencias,
    },
  })

  revalidatePath('/')
}

