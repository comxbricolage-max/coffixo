'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Category {
  id: string
  name: string
  display_order: number
}

interface Product {
  id: string
  category_id?: string
  categoryId?: string
  name: string
  price: number
  image_url: string | null
  is_active: boolean
  display_order: number
}

export default function MenuManager({
  restaurantId,
  initialCategories,
  initialProducts,
}: {
  restaurantId: string
  initialCategories: Category[]
  initialProducts: Product[]
}) {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>(initialCategories)
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [showProductForm, setShowProductForm] = useState(false)
  const [categoryForm, setCategoryForm] = useState({ name: '' })
  const [productForm, setProductForm] = useState({
    category_id: '',
    name: '',
    price: '',
    is_active: true,
  })

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: categoryForm.name }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Impossible de créer la catégorie')
      }

      setCategories([...categories, data.category])
      setCategoryForm({ name: '' })
      setShowCategoryForm(false)
      router.refresh()
    } catch (error: any) {
      alert('Erreur: ' + error.message)
    }
  }

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!productForm.category_id) {
      alert('Veuillez sélectionner une catégorie')
      return
    }

    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId: productForm.category_id,
          name: productForm.name,
          price: productForm.price,
          is_active: productForm.is_active,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Impossible de créer le produit')
      }

      setProducts([...products, data.product])
      setProductForm({ category_id: '', name: '', price: '', is_active: true })
      setShowProductForm(false)
      router.refresh()
    } catch (error: any) {
      alert('Erreur: ' + error.message)
    }
  }

  const toggleProductActive = async (productId: string, currentStatus: boolean) => {
    try {
      const response = await fetch('/api/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          is_active: !currentStatus,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erreur')
      }

      setProducts(products.map(p => 
        p.id === productId ? { ...p, is_active: !currentStatus } : p
      ))
    } catch (error: any) {
      alert('Erreur: ' + error.message)
    }
  }

  const sortedCategories = [...categories].sort((a, b) => a.display_order - b.display_order)

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Catégories</h2>
          <button
            onClick={() => setShowCategoryForm(!showCategoryForm)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            + Ajouter une catégorie
          </button>
        </div>

        {showCategoryForm && (
          <form onSubmit={handleAddCategory} className="mb-4 p-4 bg-gray-50 rounded-lg">
            <input
              type="text"
              value={categoryForm.name}
              onChange={(e) => setCategoryForm({ name: e.target.value })}
              placeholder="Nom de la catégorie"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-2"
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
                  setShowCategoryForm(false)
                  setCategoryForm({ name: '' })
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Annuler
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {sortedCategories.map((category) => (
            <div key={category.id} className="p-4 border border-gray-200 rounded-lg">
              <h3 className="font-semibold">{category.name}</h3>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Produits</h2>
          <button
            onClick={() => {
              setShowProductForm(!showProductForm)
              if (!showProductForm && categories.length > 0) {
                setProductForm({ ...productForm, category_id: categories[0].id })
              }
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            disabled={categories.length === 0}
          >
            + Ajouter un produit
          </button>
        </div>

        {showProductForm && (
          <form onSubmit={handleAddProduct} className="mb-4 p-4 bg-gray-50 rounded-lg space-y-3">
            <select
              value={productForm.category_id}
              onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            >
              <option value="">Sélectionner une catégorie</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <input
              type="text"
              value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
              placeholder="Nom du produit"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            />
            <input
              type="number"
              step="0.01"
              value={productForm.price}
              onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
              placeholder="Prix"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            />
            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_active"
                checked={productForm.is_active}
                onChange={(e) => setProductForm({ ...productForm, is_active: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded"
              />
              <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
                Actif
              </label>
            </div>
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
                  setShowProductForm(false)
                  setProductForm({ category_id: '', name: '', price: '', is_active: true })
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Annuler
              </button>
            </div>
          </form>
        )}

        <div className="space-y-4">
          {sortedCategories.map((category) => {
            const categoryProducts = products
              .filter(p => (p.category_id || p.categoryId) === category.id)
              .sort((a, b) => a.display_order - b.display_order)

            if (categoryProducts.length === 0) return null

            return (
              <div key={category.id} className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold mb-3">{category.name}</h3>
                <div className="space-y-2">
                  {categoryProducts.map((product) => (
                    <div
                      key={product.id}
                      className={`flex justify-between items-center p-3 rounded-lg ${
                        product.is_active ? 'bg-white' : 'bg-gray-100 opacity-60'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="font-medium">{product.name}</div>
                        <div className="text-sm text-gray-600">{product.price.toFixed(2)} €</div>
                      </div>
                      <button
                        onClick={() => toggleProductActive(product.id, product.is_active)}
                        className={`px-3 py-1 rounded-lg text-sm ${
                          product.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {product.is_active ? 'Actif' : 'Inactif'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

