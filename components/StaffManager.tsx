'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type UserRole = 'OWNER' | 'SERVEUR' | 'CAISSE'

interface Staff {
  id: string
  name: string
  email: string
  role: UserRole
  pin_code: string | null
}

export default function StaffManager({
  restaurantId,
  initialStaff,
}: {
  restaurantId: string
  initialStaff: Staff[]
}) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'SERVEUR' as UserRole,
    pin_code: '',
  })

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const response = await fetch('/api/staff/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          pin_code: formData.pin_code || null,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create staff member')
      }

      setFormData({ name: '', email: '', password: '', role: 'SERVEUR', pin_code: '' })
      setShowForm(false)
      router.refresh()
    } catch (error: any) {
      alert('Erreur: ' + error.message)
    }
  }

  const handleDeleteStaff = async (staffId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce membre du personnel ?')) {
      return
    }

    try {
      const response = await fetch(`/api/staff?staffId=${staffId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete staff')
      }

      router.refresh()
    } catch (error: any) {
      alert('Erreur: ' + error.message)
    }
  }

  const roleLabels: Record<UserRole, string> = {
    OWNER: 'Propriétaire',
    SERVEUR: 'Serveur',
    CAISSE: 'Caisse',
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Membres du personnel</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            + Ajouter un membre
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleAddStaff} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-3">
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Nom"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            />
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="Email"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            />
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Mot de passe"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
              minLength={6}
            />
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value="SERVEUR">Serveur</option>
              <option value="CAISSE">Caisse</option>
            </select>
            <input
              type="text"
              value={formData.pin_code}
              onChange={(e) => setFormData({ ...formData, pin_code: e.target.value })}
              placeholder="Code PIN (optionnel, 6 chiffres)"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              maxLength={6}
              pattern="[0-9]*"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Ajouter
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  setFormData({ name: '', email: '', password: '', role: 'SERVEUR', pin_code: '' })
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Annuler
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {initialStaff.map((member) => (
            <div key={member.id} className="flex justify-between items-center p-4 border border-gray-200 rounded-lg">
              <div>
                <div className="font-semibold">{member.name}</div>
                <div className="text-sm text-gray-600">{member.email}</div>
                <div className="text-sm text-gray-500 mt-1">
                  {roleLabels[member.role]}
                  {member.pin_code && ` • PIN: ${member.pin_code}`}
                </div>
              </div>
              {member.role !== 'OWNER' && (
                <button
                  onClick={() => handleDeleteStaff(member.id)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                >
                  Supprimer
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

