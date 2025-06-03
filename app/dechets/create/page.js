"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Label, TextInput, Spinner, Alert } from 'flowbite-react';
import axios from 'axios';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { HiPlus } from 'react-icons/hi';
import SearchableSelect from '@/components/SearchableSelect';
import "@/app/dechets/create/page.css"
import Link from 'next/link';
import { HiArrowLeft } from 'react-icons/hi2';
export default function CreateDechet() {
  const [produits, setProduits] = useState([]);
  const [formData, setFormData] = useState({ Produit: '', quantite: '' });
  const [theme, setTheme] = useState('system');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();

  // Handle theme toggle
  useEffect(() => {
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.toggle('dark', prefersDark);
    } else {
      document.documentElement.classList.toggle('dark', theme === 'dark');
    }
  }, [theme]);

  // Fetch produits
  useEffect(() => {
    const fetchProduits = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          router.push('/login');
          return;
        }

        const response = await axios.get('http://127.0.0.1:8000/api/produits/', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProduits(response.data);
      } catch (error) {
        setError('Échec de la récupération des produits');
        setTimeout(() => setError(''), 3000);
      }
    };

    fetchProduits();
  }, [router]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      const payload = {
        Produit: parseInt(formData.Produit),
        quantite: parseInt(formData.quantite),
      };

      await axios.post('http://127.0.0.1:8000/api/déchets/', payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuccess('Déchet créé avec succès!');
      setFormData({ Produit: '', quantite: '' });
      setTimeout(() => {
        setSuccess('');
        router.push('/dechets');
      }, 2000);
    } catch (error) {
      setError(error.response?.data?.detail || 'Échec de la création du déchet');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  // Prepare options for SearchableSelect
  const produitOptions = produits.map((produit) => ({
    value: produit.id.toString(),
    label: `${produit.nom} (Réf: ${produit.Référence})`,
  }));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-500">
      <Navbar_Dashboard link="" logout="" />
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {loading && (
          <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex justify-center items-center z-50">
            <Spinner size="xl" className="text-blue-500" />
          </div>
        )}
        <div className="p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50 rounded-xl shadow-xl transition-all duration-300">
        <Link href="/dechets">
         <HiArrowLeft />
            <Button>
              Retourner au déchets
            </Button>
            </Link>
          <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Créer un Nouveau Déchet</h1>
          </div>

          {error && (
            <Alert color="failure" onDismiss={() => setError('')} className="mb-6">
              <span className="font-medium">Erreur!</span> {error}
            </Alert>
          )}
          {success && (
            <Alert color="success" onDismiss={() => setSuccess('')} className="mb-6">
              <span className="font-medium">Succès!</span> {success}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="grid gap-6 max-w-md mx-auto">
            
            <div>
              <SearchableSelect
                id="Produit"
                name="Produit"
                value={formData.Produit}
                onChange={handleInputChange}
                required
                options={produitOptions}
                placeholder="Sélectionner un produit"
                labelValue="Sélectionner un Produit"
                className="w-full bg-white/50 dark:bg-gray-700/50 border-gray-300/50 dark:border-gray-600/50 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all duration-300"
              />
            </div>
            <div>
              <Label htmlFor="quantite" value="Quantité" className="text-gray-900 dark:text-white mb-2 block" />
              <TextInput
                id="quantite"
                name="quantite"
                type="number"
                min="1"
                value={formData.quantite}
                onChange={handleInputChange}
                required
                placeholder="Entrez la quantité"
                className="w-full bg-white/50 dark:bg-gray-700/50 border-gray-300/50 dark:border-gray-600/50 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all duration-300"
              />
            </div>
            <Button
              type="submit"
              gradientDuoTone="purpleToBlue"
              size="lg"
              disabled={loading}
              className="mt-4 transition-all duration-300 hover:scale-105"
            >
              <HiPlus className="mr-2 h-5 w-5" />
              Créer le Déchet
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
