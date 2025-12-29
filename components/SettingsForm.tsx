'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Restaurant {
  id: string
  name: string
  logo_url: string | null
  primary_color: string
  number_of_tables: number
  server_approval_enabled: boolean
}

export default function SettingsForm({ restaurant }: { restaurant: Restaurant }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: restaurant.name,
    primary_color: restaurant.primary_color,
    number_of_tables: restaurant.number_of_tables,
    server_approval_enabled: restaurant.server_approval_enabled,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/restaurant', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update restaurant')
      }

      router.refresh()
      alert('Paramètres mis à jour avec succès')
    } catch (error: any) {
      alert('Erreur: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nom du restaurant
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Couleur principale
        </label>
        <input
          type="color"
          value={formData.primary_color}
          onChange={(e) => setFormData({ ...formData, primary_color: e.target.value })}
          className="w-full h-12 border border-gray-300 rounded-lg cursor-pointer"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nombre de tables
        </label>
        <input
          type="number"
          min="0"
          value={formData.number_of_tables}
          onChange={(e) => setFormData({ ...formData, number_of_tables: parseInt(e.target.value) || 0 })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          required
        />
        <p className="text-sm text-gray-500 mt-1">
          Les QR codes seront générés automatiquement pour chaque table
        </p>
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="server_approval"
          checked={formData.server_approval_enabled}
          onChange={(e) => setFormData({ ...formData, server_approval_enabled: e.target.checked })}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded"
        />
        <label htmlFor="server_approval" className="ml-2 text-sm font-medium text-gray-700">
          Activer l&apos;approbation serveur
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50"
      >
        {loading ? 'Enregistrement...' : 'Enregistrer les paramètres'}
      </button>
    </form>
  )
}

