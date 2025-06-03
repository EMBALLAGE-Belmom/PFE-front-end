'use client'; // Ensure this is a Client Component
import { logout } from "@/app/lib/api";
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Dropdown, TextInput, Spinner, Button, Label, Card, Navbar } from 'flowbite-react';
import { HiPlus, HiTrash, HiSearch, HiChevronDown, HiCheck } from 'react-icons/hi';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { useRouter, useParams } from "next/navigation";

// Create Axios instance with default configuration
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api',
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    ...(process.env.NODE_ENV !== 'production' && { 'ngrok-skip-browser-warning': 'true' }),
  },
});

export default function EditOrder() {
  // State for Commande
  const [nomCommande, setNomCommande] = useState('');
  const [fournisseurId, setFournisseurId] = useState('');
  const [fournisseurs, setFournisseurs] = useState([]);
  const [fournisseurSearch, setFournisseurSearch] = useState('');
  const [showFournisseurDropdown, setShowFournisseurDropdown] = useState(false);

  // State for Ordre_achats
  const [ordreAchats, setOrdreAchats] = useState([{ produits: [], quantite: '', id: null }]);
  const [produits, setProduits] = useState([]);
  const [produitSearches, setProduitSearches] = useState(['']);
  const [showProduitDropdowns, setShowProduitDropdowns] = useState([false]);

  // State for loading, error, and authentication
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const router = useRouter();
  const params = useParams();
  const commandeId = params.id; // Get order ID from URL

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

  // Fetch Fournisseurs, Produits, and existing Commande data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch suppliers, products, and commande
        const [fournisseursResponse, produitsResponse, commandeResponse] = await Promise.all([
          api.get('/clients/fournisseurs/'),
          api.get('/produits/'),
          api.get(`/Commandes/${commandeId}/`),
        ]);
        setFournisseurs(fournisseursResponse.data);
        setProduits(produitsResponse.data);

        // Populate Commande data
        const commande = commandeResponse.data;
        setNomCommande(commande.nom_commande);
        setFournisseurId(commande.Fournisseur.id.toString());

        // Populate Ordre_achats
        const ordres = commande.Ordre_achats;
        if (ordres.length > 0) {
          setOrdreAchats(ordres.map(ordre => ({
            id: ordre.id,
            produits: ordre.produits.map(product => product.id),
            quantite: ordre.quantite.toString(),
          })));
          setProduitSearches(ordres.map(() => ''));
          setShowProduitDropdowns(ordres.map(() => false));
        }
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
    if (commandeId) {
      fetchData();
    } else {
      setError('Aucun identifiant de commande fourni');
    }
  }, [router, commandeId]);

  // Handle adding a new Ordre_achat
  const addOrdreAchat = () => {
    setOrdreAchats([...ordreAchats, { produits: [], quantite: '', id: null }]);
    setProduitSearches([...produitSearches, '']);
    setShowProduitDropdowns([...showProduitDropdowns, false]);
  };

  // Handle removing an Ordre_achat
  const removeOrdreAchat = async (index) => {
    const ordreAchat = ordreAchats[index];
    if (ordreAchat.id) {
      try {
        setLoading(true);
        await api.delete(`/orders/${ordreAchat.id}/`);
      } catch (err) {
        setError('Échec de la suppression du bon de commande : ' + (err.response?.data?.detail || err.message));
        console.error(err);
        setLoading(false);
        return;
      }
    }
    setOrdreAchats(ordreAchats.filter((_, i) => i !== index));
    setProduitSearches(produitSearches.filter((_, i) => i !== index));
    setShowProduitDropdowns(showProduitDropdowns.filter((_, i) => i !== index));
    setLoading(false);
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
      // Step 1: Update Commande
      const commandeData = {
        nom_commande: nomCommande.trim(),
        Fournisseur: parseInt(fournisseurId),
      };
      await api.put(`/Commandes/${commandeId}/`, commandeData);

      // Step 2: Update or create Ordre_achats
      for (const ordreAchat of ordreAchats) {
        const ordreAchatData = {
          produits: ordreAchat.produits.map((id) => parseInt(id)),
          quantite: parseInt(ordreAchat.quantite),
          Fournisseur: parseInt(fournisseurId),
          commande: parseInt(commandeId),
        };
        if (ordreAchat.id) {
          // Update existing Ordre_achat
          console.log('Updating Ordre_Achat payload:', ordreAchatData);
          await api.put(`/orders/${ordreAchat.id}/`, ordreAchatData);
        } else {
          // Create new Ordre_achat
          console.log('Creating Ordre_Achat payload:', ordreAchatData);
          await api.post('/orders/', ordreAchatData);
        }
      }

      // Success: Redirect or reset form
      setSuccess('Commande mise à jour avec succès!');
      setTimeout(() => {
        router.push('/AchatsCommandes');
      }, 2000);
    } catch (err) {
      if (err.response?.status === 400) {
        setError('Données invalides : ' + JSON.stringify(err.response.data));
      } else if (err.response?.status === 401) {
        setError('Non autorisé : Veuillez vous connecter ou actualiser votre jeton');
        setTimeout(() => {
          router.push('/login');
        }, 4000);
      } else {
        setError('Échec de la mise à jour de la commande : ' + (err.response?.data?.detail || err.message));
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
    <div className="mx-auto bg-white dark:bg-gray-900 transition-colors duration-300">
      <Navbar_Dashboard link="" logout={handleLogout} />
      <Card className="max-w-4xl my-4 mx-auto">

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Modifier la Commande</h1>

        <div className="flex space-x-2">
        <Button onClick={()=>router.push(`/AchatsCommandes/${commandeId}`)}>
          Retour à la Page des Commandes
        </Button>
              </div>
            </div>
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
              <Card key={ordreAchat.id || index} className="mb-4">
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
              {loading ? 'Mise à jour de la commande...' : 'Mettre à jour la commande'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
