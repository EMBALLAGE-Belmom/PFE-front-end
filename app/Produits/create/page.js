'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Label, TextInput, Textarea, FileInput, Select } from 'flowbite-react';
import Component from '@/components/Navbar';

export default function AddProduct() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    type: '',
    reference: '',
    nom: '',
    description: '',
    quantite: '',
    prix_unitaire: '',
    image: null,
    image2: null,
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    if (type === 'file') {
      setFormData({ ...formData, [name]: e.target.files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = new FormData();
      for (const key in formData) {
        if (formData[key]) payload.append(key, formData[key]);
      }

      // Remplace par ton endpoint réel
      await fetch('/api/products', {
        method: 'POST',
        body: payload,
      });

      router.push('/products'); // Redirige vers la liste des produits
    } catch (err) {
      setError('Échec de l’ajout du produit.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
      <Component link="/dashboard" />
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-6">
          {error && (
            <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 dark:bg-red-900 dark:text-red-200 rounded-lg" role="alert">
              <span className="font-medium">Erreur:</span> {error}
            </div>
          )}
          <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
            <Button onClick={() => router.push('/dashboard')} pill>
              Back to Dashboard
            </Button>
            <h1 className="text-2xl font-bold">Ajouter un Produit</h1>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Type */}
            <div>
              <Label htmlFor="type" value="Type" />
              <Select id="type" name="type" value={formData.type} onChange={handleChange} required>
                <option value="">Sélectionner un type</option>
                <option value="electronique">Électronique</option>
                <option value="alimentaire">Alimentaire</option>
                <option value="autre">Autre</option>
              </Select>
            </div>

            {/* Référence */}
            <div>
              <Label htmlFor="reference" value="Référence" />
              <TextInput id="reference" name="reference" value={formData.reference} onChange={handleChange} required />
            </div>

            {/* Nom */}
            <div>
              <Label htmlFor="nom" value="Nom" />
              <TextInput id="nom" name="nom" value={formData.nom} onChange={handleChange} required />
            </div>

            {/* Quantité */}
            <div>
              <Label htmlFor="quantite" value="Quantité" />
              <TextInput
                id="quantite"
                name="quantite"
                type="number"
                min="0"
                value={formData.quantite}
                onChange={handleChange}
                required
              />
            </div>

            {/* Prix unitaire */}
            <div>
              <Label htmlFor="prix_unitaire" value="Prix Unitaire" />
              <TextInput
                id="prix_unitaire"
                name="prix_unitaire"
                type="number"
                step="0.01"
                value={formData.prix_unitaire}
                onChange={handleChange}
                required
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <Label htmlFor="description" value="Description" />
              <Textarea id="description" name="description" rows={4} value={formData.description} onChange={handleChange} />
            </div>

            {/* Image 1 */}
            <div>
              <Label htmlFor="image" value="Image principale" />
              <FileInput id="image" name="image" accept="image/*" onChange={handleChange} />
            </div>

            {/* Image 2 */}
            <div>
              <Label htmlFor="image2" value="Deuxième image (optionnel)" />
              <FileInput id="image2" name="image2" accept="image/*" onChange={handleChange} />
            </div>

            {/* Boutons */}
            <div className="md:col-span-2 flex justify-end gap-4 mt-4">
              <Button color="gray" onClick={() => router.push('/products')} disabled={loading}>
                Annuler
              </Button>
              <Button type="submit" isProcessing={loading} disabled={loading}>
                {loading ? 'Envoi...' : 'Ajouter'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}