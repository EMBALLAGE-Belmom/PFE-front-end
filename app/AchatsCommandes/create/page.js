'use client'; // Ensure this is a Client Component
import {logout} from "@/app/lib/api"
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Dropdown, TextInput, Spinner, Button, Label, Card, Navbar } from 'flowbite-react';
import { HiPlus, HiTrash, HiSearch, HiChevronDown, HiCheck } from 'react-icons/hi';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { useRouter } from "next/navigation";

// Create Axios instance with default configuration
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api',
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    ...(process.env.NODE_ENV !== 'production' && { 'ngrok-skip-browser-warning': 'true' }),
  },
});

export default function CreateOrder() {
  // State for Commande
  const [nomCommande, setNomCommande] = useState('');
  const [fournisseurId, setFournisseurId] = useState('');
  const [fournisseurs, setFournisseurs] = useState([]);
  const [fournisseurSearch, setFournisseurSearch] = useState('');
  const [showFournisseurDropdown, setShowFournisseurDropdown] = useState(false);

  // State for Ordre_achats
  const [ordreAchats, setOrdreAchats] = useState([{ produits: [], quantite: '' }]);
  const [produits, setProduits] = useState([]);
  const [produitSearches, setProduitSearches] = useState(['']);
  const [showProduitDropdowns, setShowProduitDropdowns] = useState([false]);

  // State for loading, error, and authentication
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const router = useRouter();

  // Replace with your method to get the token
  const getAuthToken = () => {
    return localStorage.getItem('accessToken') || '';
  };

  // Add interceptor to include Authorization header
  useEffect(() => {
    const requestInterceptor = api.interceptors.request.use(
      (config) => {
        const token = getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        } else {
          throw new Error('No authentication token found');
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    return () => {
      api.interceptors.request.eject(requestInterceptor);
    };
  }, []);

  // Fetch Fournisseurs and Produits on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const fournisseursResponse = await api.get('/clients/fournisseurs/');
        setFournisseurs(fournisseursResponse.data);
        const produitsResponse = await api.get('/produits/');
        setProduits(produitsResponse.data);
      } catch (err) {
        if (err.response?.status === 401) {
          setError('Non autorisé : Veuillez vous connecter ou actualiser votre jeton');
          setTimeout(() => {
            router.push('/login');
          }, 4000);
        } else {
          setError('Échec de la récupération des données : ' + (err.response?.data?.detail || err.message));
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [router]);

  // Handle adding a new Ordre_achat
  const addOrdreAchat = () => {
    setOrdreAchats([...ordreAchats, { produits: [], quantite: '' }]);
    setProduitSearches([...produitSearches, '']);
    setShowProduitDropdowns([...showProduitDropdowns, false]);
  };

  // Handle removing an Ordre_achat
  const removeOrdreAchat = (index) => {
    setOrdreAchats(ordreAchats.filter((_, i) => i !== index));
    setProduitSearches(produitSearches.filter((_, i) => i !== index));
    setShowProduitDropdowns(showProduitDropdowns.filter((_, i) => i !== index));
  };

  // Handle Ordre_achat field changes
  const handleOrdreAchatChange = (index, field, value) => {
    const updatedOrdreAchats = [...ordreAchats];
    updatedOrdreAchats[index][field] = value;
    setOrdreAchats(updatedOrdreAchats);
  };

  // Toggle product selection
  const toggleProductSelection = (index, productId) => {
    const updatedOrdreAchats = [...ordreAchats];
    if (updatedOrdreAchats[index].produits.includes(productId)) {
      updatedOrdreAchats[index].produits = updatedOrdreAchats[index].produits.filter((id) => id !== productId);
    } else {
      updatedOrdreAchats[index].produits = [...updatedOrdreAchats[index].produits, productId];
    }
    setOrdreAchats(updatedOrdreAchats);
  };

  // Update product search
  const handleProduitSearchChange = (index, value) => {
    const updatedSearches = [...produitSearches];
    updatedSearches[index] = value;
    setProduitSearches(updatedSearches);
  };

  // Toggle dropdown visibility
  const toggleProduitDropdown = (index) => {
    const updatedDropdowns = [...showProduitDropdowns];
    updatedDropdowns[index] = !updatedDropdowns[index];
    setShowProduitDropdowns(updatedDropdowns);
  };

  // Filtered product options
  const getFilteredProduits = (index) => {
    return produits.filter(
      (produit) =>
        produit.nom.toLowerCase().includes(produitSearches[index].toLowerCase()) ||
        produit.Référence.toLowerCase().includes(produitSearches[index].toLowerCase())
    );
  };

  // Filtered supplier options
  const getFilteredFournisseurs = () => {
    return fournisseurs.filter((fournisseur) =>
      fournisseur.société.toLowerCase().includes(fournisseurSearch.toLowerCase())
    );
  };

  // Get selected product names for display
  const getSelectedProductNames = (index) => {
    const selectedProducts = produits.filter((produit) => ordreAchats[index].produits.includes(produit.id));
    if (selectedProducts.length === 0) return 'Sélectionner des produits';
    if (selectedProducts.length === 1) return selectedProducts[0].nom;
    return `${selectedProducts[0].nom} + ${selectedProducts.length - 1} de plus`;
  };

  // Get selected supplier name
  const getSelectedFournisseurName = () => {
    const selectedFournisseur = fournisseurs.find((f) => f.id === parseInt(fournisseurId));
    return selectedFournisseur ? selectedFournisseur.société : 'Sélectionner un fournisseur';
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    // Validate Commande data
    if (!nomCommande.trim()) {
      setError('Le nom de la commande est requis');
      setLoading(false);
      return;
    }
    if (!fournisseurId) {
      setError('Veuillez sélectionner un fournisseur');
      setLoading(false);
      return;
    }

    // Validate Ordre_achats
    for (const ordreAchat of ordreAchats) {
      if (!ordreAchat.produits.length) {
        setError('Chaque bon de commande doit avoir au moins un produit');
        setLoading(false);
        return;
      }
      if (!ordreAchat.quantite || parseInt(ordreAchat.quantite) <= 0) {
        setError('La quantité doit être un nombre positif');
        setLoading(false);
        return;
      }
    }

    try {
      // Step 1: Create Commande
      const commandeData = {
        nom_commande: nomCommande.trim(),
        Fournisseur: parseInt(fournisseurId),
      };
      const commandeResponse = await api.post('/Commandes/', commandeData);
      const commandeId = commandeResponse.data.id;

      // Validate commandeId
      if (!commandeId || isNaN(commandeId)) {
        throw new Error('Échec de la récupération d\'un identifiant de commande valide');
      }

      // Step 2: Create Ordre_achats
      for (const ordreAchat of ordreAchats) {
        const ordreAchatData = {
          produits: ordreAchat.produits.map((id) => parseInt(id)),
          quantite: parseInt(ordreAchat.quantite),
          Fournisseur: parseInt(fournisseurId),
          commande: parseInt(commandeId), // Ensure integer
        };
        console.log('Ordre_Achat payload:', ordreAchatData); // Debug payload
        await api.post('/orders/', ordreAchatData);
      }

      // Success: Reset form
      setSuccess('Commande créée avec succès!');
      setNomCommande('');
      setFournisseurId('');
      setOrdreAchats([{ produits: [], quantite: '' }]);
      setProduitSearches(['']);
      setShowProduitDropdowns([false]);
       router.push('/AchatsCommandes');
    } catch (err) {
      if (err.response?.status === 400) {
        setError('Données invalides : ' + JSON.stringify(err.response.data));
      } else if (err.response?.status === 401) {
        setError('Non autorisé : Veuillez vous connecter ou actualiser votre jeton');
        setTimeout(() => {
          router.push('/login');
        }, 4000);
      } else {
        setError('Échec de la création de la commande : ' + (err.response?.data?.detail || err.message));
      }
      console.error('Error details:', err.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className=" mx-auto  bg-white dark:bg-gray-900 transition-colors duration-300">
      <Navbar_Dashboard link="" logout={handleLogout} />
      <Card className="max-w-4xl my-4 mx-auto">
            <button
            className="mb-4 w-fit sm:mb-6 px-3 sm:px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg flex items-center hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors duration-200 text-sm sm:text-base"
            onClick={() => router.push("/AchatsCommandes")}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 sm:h-5 w-4 sm:w-5 mr-2 text-gray-600 dark:text-gray-300"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                clipRule="evenodd"
              />
            </svg>
            <span className="font-medium">Retour</span>
          </button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Créer une Nouvelle Commande</h1>

        {error && (
          <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-red-800/20 dark:text-red-400">
            <span className="font-medium">Erreur!</span> {error}
          </div>
        )}

        {success && (
          <div className="p-4 mb-4 text-sm text-green-800 rounded-lg bg-green-50 dark:bg-green-800/20 dark:text-green-400">
            <span className="font-medium">Succès!</span> {success}
          </div>
        )}

        {loading && (
          <div className="flex justify-center items-center p-4">
            <Spinner size="lg" />
            <span className="ml-2 text-gray-900 dark:text-white">Traitement en cours...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Commande Fields */}
          <div>
            <div className="mb-2 block">
              <Label htmlFor="orderName" value="Nom de la Commande" className="text-gray-900 dark:text-white" />
            </div>
            <TextInput
              id="orderName"
              type="text"
              value={nomCommande}
              onChange={(e) => setNomCommande(e.target.value)}
              placeholder="Entrez le nom de la commande"
              required
              disabled={loading}
            />
          </div>

          <div>
            <div className="mb-2 block">
              <Label htmlFor="supplier" value="Fournisseur" className="text-gray-900 dark:text-white" />
            </div>
            <div className="relative">
              <div
                onClick={() => setShowFournisseurDropdown(!showFournisseurDropdown)}
                className="flex justify-between items-center w-full px-3 py-2 border rounded-lg cursor-pointer bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
              >
                <span>{getSelectedFournisseurName()}</span>
                <HiChevronDown className={`transition-transform ${showFournisseurDropdown ? 'rotate-180' : ''}`} />
              </div>
              {showFournisseurDropdown && (
                <div className="absolute z-10 w-full mt-1 rounded-lg shadow-lg overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600">
                  <div className="p-2">
                    <TextInput
                      icon={HiSearch}
                      value={fournisseurSearch}
                      onChange={(e) => setFournisseurSearch(e.target.value)}
                      placeholder="Rechercher des fournisseurs..."
                      className="mb-2"
                    />
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {getFilteredFournisseurs().map((fournisseur) => (
                      <div
                        key={fournisseur.id}
                        className={`px-3 py-2 cursor-pointer flex justify-between items-center hover:bg-gray-100 dark:hover:bg-gray-700 ${
                          fournisseur.id === parseInt(fournisseurId)
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                            : 'text-gray-900 dark:text-white'
                        }`}
                        onClick={() => {
                          setFournisseurId(fournisseur.id.toString());
                          setShowFournisseurDropdown(false);
                        }}
                      >
                        <span>{fournisseur.société}</span>
                        {fournisseur.id === parseInt(fournisseurId) && <HiCheck className="w-5 h-5" />}
                      </div>
                    ))}
                    {getFilteredFournisseurs().length === 0 && (
                      <div className="px-3 py-2 text-gray-500 dark:text-gray-400">Aucun fournisseur trouvé</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Ordre_achats Fields */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Bons de Commande</h2>
            {ordreAchats.map((ordreAchat, index) => (
              <Card key={index} className="mb-4">
                <div className="space-y-4">
                  <div>
                    <div className="mb-2 block">
                      <Label
                        htmlFor={`products-${index}`}
                        value="Produits"
                        className="text-gray-900 dark:text-white"
                      />
                    </div>
                    <div className="relative">
                      <div
                        onClick={() => toggleProduitDropdown(index)}
                        className="flex justify-between items-center w-full px-3 py-2 border rounded-lg cursor-pointer bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                      >
                        <span>{getSelectedProductNames(index)}</span>
                        <HiChevronDown className={`transition-transform ${showProduitDropdowns[index] ? 'rotate-180' : ''}`} />
                      </div>
                      {showProduitDropdowns[index] && (
                        <div className="absolute z-10 w-full mt-1 rounded-lg shadow-lg overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600">
                          <div className="p-2">
                            <TextInput
                              icon={HiSearch}
                              value={produitSearches[index]}
                              onChange={(e) => handleProduitSearchChange(index, e.target.value)}
                              placeholder="Rechercher des produits..."
                              className="mb-2"
                            />
                          </div>
                          <div className="max-h-48 overflow-y-auto">
                            {getFilteredProduits(index).map((produit) => (
                              <div
                                key={produit.id}
                                className={`px-3 py-2 cursor-pointer flex justify-between items-center hover:bg-gray-100 dark:hover:bg-gray-700 ${
                                  ordreAchat.produits.includes(produit.id)
                                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                    : 'text-gray-900 dark:text-white'
                                }`}
                                onClick={() => toggleProductSelection(index, produit.id)}
                              >
                                <span>
                                  {produit.nom} ({produit.Référence})
                                </span>
                                {ordreAchat.produits.includes(produit.id) && <HiCheck className="w-5 h-5" />}
                              </div>
                            ))}
                            {getFilteredProduits(index).length === 0 && (
                              <div className="px-3 py-2 text-gray-500 dark:text-gray-400">Aucun produit trouvé</div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    {ordreAchat.produits.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {ordreAchat.produits.map((productId) => {
                          const product = produits.find((p) => p.id === productId);
                          return product ? (
                            <span
                              key={productId}
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                            >
                              {product.nom}
                              <button
                                type="button"
                                className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-blue-200 dark:hover:bg-blue-800"
                                onClick={() => toggleProductSelection(index, productId)}
                              >
                                ×
                              </button>
                            </span>
                          ) : null;
                        })}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="mb-2 block">
                      <Label
                        htmlFor={`quantity-${index}`}
                        value="Quantité"
                        className="text-gray-900 dark:text-white"
                      />
                    </div>
                    <TextInput
                      id={`quantity-${index}`}
                      type="number"
                      value={ordreAchat.quantite}
                      onChange={(e) => handleOrdreAchatChange(index, 'quantite', e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                  {ordreAchats.length > 1 && (
                    <div className="flex justify-end">
                      <Button type="button" color="failure" size="sm" onClick={() => removeOrdreAchat(index)} disabled={loading}>
                        <HiTrash className="mr-2 h-5 w-5" />
                        Supprimer le Bon de Commande
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
            <Button type="button" color="blue" onClick={addOrdreAchat} disabled={loading} className="w-full mb-4">
              <HiPlus className="mr-2 h-5 w-5" />
              Ajouter un Bon de Commande
            </Button>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button type="submit" disabled={loading} color="success" className="w-full">
              {loading ? 'Création de la commande...' : 'Créer la Commande'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
