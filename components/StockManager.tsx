'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface StockItem {
  id: string
  name: string
  quantity: number
  minimum_threshold: number
  unit: string
}

export default function StockManager({
  restaurantId,
  initialItems,
}: {
  restaurantId: string
  initialItems: StockItem[]
}) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    minimum_threshold: '',
    unit: 'unit',
  })

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const response = await fetch('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          quantity: formData.quantity,
          minimum_threshold: formData.minimum_threshold,
          unit: formData.unit,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add item')
      }

      setFormData({ name: '', quantity: '', minimum_threshold: '', unit: 'unit' })
      setShowForm(false)
      router.refresh()
    } catch (error: any) {
      alert('Erreur: ' + error.message)
    }
  }

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    try {
      const response = await fetch('/api/stock', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId,
          quantity: newQuantity,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update quantity')
      }

      router.refresh()
    } catch (error: any) {
      alert('Erreur: ' + error.message)
    }
  }

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) {
      return
    }

    try {
      const response = await fetch(`/api/stock?itemId=${itemId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete item')
      }

      router.refresh()
    } catch (error: any) {
      alert('Erreur: ' + error.message)
    }
  }

  const lowStockItems = initialItems.filter(item => item.quantity <= item.minimum_threshold)

  return (
    <div className="space-y-6">
      {lowStockItems.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-800 mb-2">⚠️ Stock faible</h3>
          <ul className="list-disc list-inside text-yellow-700">
            {lowStockItems.map((item) => (
              <li key={item.id}>
                {item.name}: {item.quantity} {item.unit} (seuil: {item.minimum_threshold} {item.unit})
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Articles en stock</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            + Ajouter un article
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleAddItem} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-3">
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Nom de l&apos;article"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantité</label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  placeholder="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  required
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Seuil minimum</label>
                <input
                  type="number"
                  value={formData.minimum_threshold}
                  onChange={(e) => setFormData({ ...formData, minimum_threshold: e.target.value })}
                  placeholder="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  required
                  min="0"
                />
              </div>
            </div>
            <input
              type="text"
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              placeholder="Unité (ex: kg, L, unit)"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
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
                  setFormData({ name: '', quantity: '', minimum_threshold: '', unit: 'unit' })
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Annuler
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {initialItems.map((item) => {
            const isLowStock = item.quantity <= item.minimum_threshold

            return (
              <div
                key={item.id}
                className={`flex justify-between items-center p-4 border rounded-lg ${
                  isLowStock ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200'
                }`}
              >
                <div className="flex-1">
                  <div className="font-semibold">{item.name}</div>
                  <div className="text-sm text-gray-600">
                    {item.quantity} {item.unit}
                    {isLowStock && (
                      <span className="ml-2 text-yellow-600 font-semibold">⚠️ Stock faible</span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Seuil minimum: {item.minimum_threshold} {item.unit}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    defaultValue={item.quantity}
                    onBlur={(e) => {
                      const newQty = parseInt(e.target.value) || 0
                      if (newQty !== item.quantity) {
                        handleUpdateQuantity(item.id, newQty)
                      }
                    }}
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-center"
                    min="0"
                  />
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {initialItems.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            Aucun article en stock. Ajoutez votre premier article.
          </div>
        )}
      </div>
    </div>
  )
}

