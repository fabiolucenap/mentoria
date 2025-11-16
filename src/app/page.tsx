'use client'

import { useEffect, useState, useRef } from 'react'
import { createJobRole, deleteJobRole, getJobRoles, updateJobRole } from './actions'

// Se estiver usando TypeScript puro para o objeto do banco:
// import { Profissao } from '@prisma/client'

type JobRole = {
  id: string
  titulo: string
  descricao?: string | null
  competencias: string[]
  createdAt: Date
  updatedAt: Date
}

export default function JobManager() {
  const [jobs, setJobs] = useState<JobRole[]>([])
  const [editingJob, setEditingJob] = useState<JobRole | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  // Carrega os dados ao montar o componente
  useEffect(() => {
    fetchJobs()
  }, [])

  async function fetchJobs() {
    const data = await getJobRoles()
    setJobs(data)
  }

  async function handleSubmit(formData: FormData) {
    if (editingJob) {
      await updateJobRole(editingJob.id, formData)
      setEditingJob(null)
    } else {
      await createJobRole(formData)
    }
    formRef.current?.reset()
    fetchJobs() // Atualiza a lista localmente
  }

  async function handleDelete(id: string) {
    if (confirm('Tem certeza que deseja excluir esta profissão?')) {
      await deleteJobRole(id)
      fetchJobs()
    }
  }

  function handleEdit(job: JobRole) {
    setEditingJob(job)
    // Preenche o formulário visualmente (se não estiver usando controlled inputs,
    // podemos fazer isso via ref ou state, aqui simplificado via state controlled inputs seria ideal,
    // mas para server actions com formData, vamos resetar o form e deixar o usuário preencher ou
    // usar um truque simples de setar os values dos inputs se eles tiverem 'defaultValue' ou 'value' atrelado a um state)
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-indigo-900">Gerenciador de Profissões</h1>
          <p className="text-gray-600">Cadastre as profissões do futuro para o MentorIA</p>
        </header>

        {/* --- FORMULÁRIO --- */}
        <section className="bg-white p-6 rounded-xl shadow-md mb-8">
          <h2 className="text-xl font-semibold mb-4 text-indigo-700">
            {editingJob ? 'Editar Profissão' : 'Nova Profissão'}
          </h2>
          <form ref={formRef} action={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-base font-semibold text-gray-900 mb-2">Título da Vaga</label>
              <input
                type="text"
                name="title"
                id="title"
                defaultValue={editingJob?.titulo}
                placeholder="Ex: Engenheiro de Prompt"
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-3 border-2 text-gray-900 placeholder:text-gray-500 focus:ring-indigo-500 focus:border-indigo-500 text-base"
              />
            </div>

            <div>
              <label htmlFor="skills" className="block text-base font-semibold text-gray-900 mb-2">Competências (separadas por vírgula)</label>
              <textarea
                name="skills"
                id="skills"
                defaultValue={editingJob?.competencias.join(', ')}
                placeholder="Ex: Python, IA Generativa, Comunicação..."
                required
                rows={3}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-3 border-2 text-gray-900 placeholder:text-gray-500 focus:ring-indigo-500 focus:border-indigo-500 text-base"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors font-medium"
              >
                {editingJob ? 'Atualizar' : 'Cadastrar'}
              </button>
              {editingJob && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingJob(null)
                    formRef.current?.reset()
                  }}
                  className="bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 transition-colors"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </section>

        {/* --- LISTAGEM --- */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Vagas Cadastradas ({jobs.length})</h2>
          {jobs.length === 0 && (
            <p className="text-center text-gray-500 py-8">Nenhuma profissão cadastrada ainda.</p>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {jobs.map((job) => (
              <div key={job.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative group">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-gray-800">{job.titulo}</h3>
                  <div className="flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEdit(job)}
                      className="text-blue-600 hover:bg-blue-50 p-1 rounded"
                      title="Editar"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(job.id)}
                      className="text-red-600 hover:bg-red-50 p-1 rounded"
                      title="Excluir"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 mt-3">
                  {job.competencias.map((skill, index) => (
                    <span 
                      key={index} 
                      className="bg-indigo-50 text-indigo-700 text-xs px-2 py-1 rounded-full font-medium border border-indigo-100"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

