'use client';
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Card, TextInput, Spinner, Button, Label } from 'flowbite-react';
import { HiPlus, HiTrash, HiSearch, HiChevronDown, HiCheck } from 'react-icons/hi';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { useRouter, useParams } from 'next/navigation';
import { logout } from '@/app/lib/api';

// Create Axios instance with default configuration
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api',
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    ...(process.env.NODE_ENV !== 'production' && { 'ngrok-skip-browser-warning': 'true' }),
  },
});

export default function ModifyCommandeVentes() {
  // State for Commande de Vente
  const [nomCommande, setNomCommande] = useState('');
  const [clientId, setClientId] = useState('');
  const [clients, setClients] = useState([]);
  const [clientSearch, setClientSearch] = useState('');
  const [showClientDropdown, setShowClientDropdown] = useState(false);

  // State for Ordre de Ventes
  const [ordreVentes, setOrdreVentes] = useState([{ produits: [], quantite: '', operateurId: '', N_de_réservation: '', orderId: null }]);
  const [produits, setProduits] = useState([]);
  const [operateurs, setOperateurs] = useState([]);
  const [produitSearches, setProduitSearches] = useState(['']);
  const [operateurSearches, setOperateurSearches] = useState(['']);
  const [showProduitDropdowns, setShowProduitDropdowns] = useState([false]);
  const [showOperateurDropdowns, setShowOperateurDropdowns] = useState([false]);
  const [ordersToDelete, setOrdersToDelete] = useState([]);

  // State for loading, error, and authentication
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const router = useRouter();
  const { id } = useParams();

  // Get auth token
  const getAuthToken = () => {
    return localStorage.getItem('accessToken') || '';
  };

  // Add interceptor for Authorization header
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

  // Fetch data on mount
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [commandeResponse, clientsResponse, produitsResponse] = await Promise.all([
        api.get(`/CommandesV/${id}/`),
        api.get('/clients/'),
        api.get('/produits/'),
      ]);

      const commandeData = commandeResponse.data;
      const parsedNomCommande = commandeData.nom_commande || '';
      const parsedClientId = (commandeData.Client?.id || commandeData.client?.id)?.toString() || '';

      let fetchedOperateurs = [];
      if (parsedClientId) {
        const clientResponse = await api.get(`/clients/client/${parsedClientId}/`);
        fetchedOperateurs = clientResponse.data.opérateurs || [];
      }

      const orders = commandeData.Order || commandeData.orders || [];
      const fetchedOrders = orders.map((order) => ({
        orderId: order.id || null,
        N_de_réservation: order.N_de_réservation || '',
        produits: (order.produits || []).map((p) => p.id).filter(Boolean),
        quantite: order.quantite?.toString() || '',
        operateurId: (order.opérateur?.id || order.operateur?.id)?.toString() || '',
      }));

      setNomCommande(parsedNomCommande);
      setClientId(parsedClientId);
      setOrdreVentes(
        fetchedOrders.length > 0
          ? fetchedOrders
          : [{ produits: [], quantite: '', operateurId: '', N_de_réservation: '', orderId: null }],
      );
      setClients(clientsResponse.data || []);
      setProduits(produitsResponse.data || []);
      setOperateurs(fetchedOperateurs);
      setProduitSearches(fetchedOrders.length > 0 ? Array(fetchedOrders.length).fill('') : ['']);
      setOperateurSearches(fetchedOrders.length > 0 ? Array(fetchedOrders.length).fill('') : ['']);
      setShowProduitDropdowns(fetchedOrders.length > 0 ? Array(fetchedOrders.length).fill(false) : [false]);
      setShowOperateurDropdowns(fetchedOrders.length > 0 ? Array(fetchedOrders.length).fill(false) : [false]);
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Non autorisé : Veuillez vous connecter ou actualiser votre jeton');
        setTimeout(() => router.push('/login'), 4000);
      } else if (err.response?.status === 404) {
        setError(`Commande avec l'ID ${id} non trouvée`);
      } else {
        setError('Échec de la récupération des données : ' + (err.response?.data?.detail || err.message));
      }
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    if (id) {
      fetchData();
    } else {
      setError('Aucun identifiant de commande fourni');
      setLoading(false);
    }
  }, [id, fetchData]);

  // Handle client selection and fetch operators
  const handleClientSelect = useCallback(async (clientId) => {
    try {
      setLoading(true);
      const clientResponse = await api.get(`/clients/client/${clientId}/`);
      setClientId(clientId.toString());
      setOperateurs(clientResponse.data.opérateurs || []);
      setOrdreVentes(ordreVentes.map((ov) => ({ ...ov, operateurId: '' }))); // Reset operator selection
      setShowClientDropdown(false);
    } catch (err) {
      setError('Échec de la récupération des opérateurs du client');
    } finally {
      setLoading(false);
    }
  }, [ordreVentes]);

  // Handle adding a new Ordre de Vente
  const addOrdreVente = () => {
    setOrdreVentes([...ordreVentes, { produits: [], quantite: '', operateurId: '', N_de_réservation: '', orderId: null }]);
    setProduitSearches([...produitSearches, '']);
    setOperateurSearches([...operateurSearches, '']);
    setShowProduitDropdowns([...showProduitDropdowns, false]);
    setShowOperateurDropdowns([...showOperateurDropdowns, false]);
  };

  // Handle removing an Ordre de Vente
  const removeOrdreVente = (index) => {
    const orderToRemove = ordreVentes[index];
    if (orderToRemove.orderId) {
      setOrdersToDelete([...ordersToDelete, orderToRemove.orderId]);
    }
    setOrdreVentes(ordreVentes.filter((_, i) => i !== index));
    setProduitSearches(produitSearches.filter((_, i) => i !== index));
    setOperateurSearches(operateurSearches.filter((_, i) => i !== index));
    setShowProduitDropdowns(showProduitDropdowns.filter((_, i) => i !== index));
    setShowOperateurDropdowns(showOperateurDropdowns.filter((_, i) => i !== index));
  };

  // Handle Ordre de Vente field changes
  const handleOrdreVenteChange = (index, field, value) => {
    const updatedOrdreVentes = [...ordreVentes];
    updatedOrdreVentes[index][field] = value;
    setOrdreVentes(updatedOrdreVentes);
  };

  // Toggle product selection
  const toggleProductSelection = (index, productId) => {
    const updatedOrdreVentes = [...ordreVentes];
    if (updatedOrdreVentes[index].produits.includes(productId)) {
      updatedOrdreVentes[index].produits = updatedOrdreVentes[index].produits.filter((id) => id !== productId);
    } else {
      updatedOrdreVentes[index].produits = [...updatedOrdreVentes[index].produits, productId];
    }
    setOrdreVentes(updatedOrdreVentes);
  };

  // Update product search
  const handleProduitSearchChange = (index, value) => {
    const updatedSearches = [...produitSearches];
    updatedSearches[index] = value;
    setProduitSearches(updatedSearches);
  };

  // Update operateur search
  const handleOperateurSearchChange = (index, value) => {
    const updatedSearches = [...operateurSearches];
    updatedSearches[index] = value;
    setOperateurSearches(updatedSearches);
  };

  // Toggle dropdown visibility
  const toggleProduitDropdown = (index) => {
    const updatedDropdowns = [...showProduitDropdowns];
    updatedDropdowns[index] = !updatedDropdowns[index];
    setShowProduitDropdowns(updatedDropdowns);
  };

  const toggleOperateurDropdown = (index) => {
    const updatedDropdowns = [...showOperateurDropdowns];
    updatedDropdowns[index] = !updatedDropdowns[index];
    setShowOperateurDropdowns(updatedDropdowns);
  };

  // Filtered product options
  const getFilteredProduits = (index) => {
    return produits.filter(
      (produit) =>
        produit.nom?.toLowerCase().includes(produitSearches[index].toLowerCase()) ||
        produit.Référence?.toLowerCase().includes(produitSearches[index].toLowerCase()),
    );
  };

  // Filtered operator options
  const getFilteredOperateurs = (index) => {
    return operateurs.filter((operateur) =>
      `${operateur.prenom} ${operateur.nom}`.toLowerCase().includes(operateurSearches[index].toLowerCase()),
    );
  };

  // Filtered client options
  const getFilteredClients = () => {
    return clients.filter((client) => client.société?.toLowerCase().includes(clientSearch.toLowerCase()));
  };

  // Get selected product names for display
  const getSelectedProductNames = (index) => {
    const selectedProducts = produits.filter((produit) => ordreVentes[index].produits.includes(produit.id));
    if (selectedProducts.length === 0) return 'Sélectionner des produits';
    if (selectedProducts.length === 1) return selectedProducts[0].nom;
    return `${selectedProducts[0].nom} + ${selectedProducts.length - 1} de plus`;
  };

  // Get selected operator name
  const getSelectedOperateurName = (index) => {
    const selectedOperateur = operateurs.find((op) => op.id === parseInt(ordreVentes[index].operateurId));
    return selectedOperateur ? `${selectedOperateur.prenom} ${selectedOperateur.nom}` : 'Sélectionner un opérateur';
  };

  // Get selected client name
  const getSelectedClientName = () => {
    const selectedClient = clients.find((client) => client.id === parseInt(clientId));
    return selectedClient ? selectedClient.société : 'Sélectionner un client';
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    // Validate Commande de Vente data
    if (!nomCommande.trim()) {
      setError('Le nom de la commande est requis');
      setLoading(false);
      return;
    }
    if (!clientId) {
      setError('Veuillez sélectionner un client');
      setLoading(false);
      return;
    }

    // Validate Ordre de Ventes
    for (const ordreVente of ordreVentes) {
      if (!ordreVente.produits.length) {
        setError('Chaque bon de commande doit avoir au moins un produit');
        setLoading(false);
        return;
      }
      if (!ordreVente.quantite || parseInt(ordreVente.quantite) <= 0) {
        setError('La quantité doit être un nombre positif');
        setLoading(false);
        return;
      }
      if (!ordreVente.operateurId) {
        setError('Chaque bon de commande doit avoir un opérateur');
        setLoading(false);
        return;
      }
      const operateur = operateurs.find((op) => op.id === parseInt(ordreVente.operateurId));
      if (operateur && operateur.Société?.id !== parseInt(clientId)) {
        setError('L\'opérateur sélectionné doit appartenir à la société du client sélectionné');
        setLoading(false);
        return;
      }
    }

    try {
      const commandeData = {
        nom_commande: nomCommande.trim(),
        Client: parseInt(clientId),
      };
      let commandeResponse;
      try {
        commandeResponse = await api.put(`/CommandesV/${id}/`, commandeData);
      } catch (err) {
        if (err.response?.status === 400 && err.response?.data?.client) {
          commandeData.Client = commandeData.client;
          delete commandeData.client;
          commandeResponse = await api.put(`/CommandesV/${id}/`, commandeData);
        } else {
          throw err;
        }
      }

      // Update or create Ordre de Ventes with new client ID
      const orderPromises = ordreVentes.map(async (ordreVente) => {
        const ordreVenteData = {
          N_de_réservation: ordreVente.N_de_réservation || null,
          client: parseInt(clientId), // Ensure client ID is updated
          opérateur: parseInt(ordreVente.operateurId),
          Numéro_de_commande: parseInt(id),
          produits: ordreVente.produits.map((pid) => parseInt(pid)),
          quantite: parseInt(ordreVente.quantite),
        };
        if (ordreVente.orderId) {
          return api.put(`/Order_Ventes/${ordreVente.orderId}/`, ordreVenteData);
        } else {
          return api.post('/Order_Ventes/', ordreVenteData);
        }
      });

      await Promise.all(orderPromises);

      // Delete removed Orders
      const deletePromises = ordersToDelete.map(async (orderId) => {
        return api.delete(`/Order_Ventes/${orderId}/`);
      });

      await Promise.all(deletePromises);

      setSuccess('Bon de commande mis à jour avec succès!');
      setOrdersToDelete([]);
      setTimeout(() => router.back(), 2000);
    } catch (err) {
      let errorMessage = 'Échec de la mise à jour de la commande';
      if (err.response) {
        if (err.response.status === 400) {
          const errors = err.response.data;
          errorMessage = typeof errors === 'object' && !Array.isArray(errors)
            ? Object.entries(errors).map(([key, value]) => `${key}: ${value}`).join(', ')
            : JSON.stringify(errors);
        } else if (err.response.status === 401) {
          errorMessage = 'Non autorisé : Veuillez vous connecter ou actualiser votre jeton';
          setTimeout(() => router.push('/login'), 4000);
        } else if (err.response.status === 404) {
          errorMessage = `Commande avec l'ID ${id} non trouvée`;
        } else {
          errorMessage = err.response.data?.detail || err.message;
        }
      } else {
        errorMessage = err.message;
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
      {Navbar_Dashboard ? (
        <Navbar_Dashboard link="" logout={handleLogout} />
      ) : (
        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 shadow-md flex justify-between items-center">
          <span className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">Application de Ventes</span>
          <button
            onClick={handleLogout}
            className="text-sm sm:text-base text-blue-600 dark:text-blue-400 hover:underline"
          >
            Déconnexion
          </button>
        </div>
      )}
      <Card className="max-w-4xl my-6 mx-auto p-4 sm:p-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">Modifier Commande de Vente  </h1>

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
            <span className="ml-2 text-base sm:text-lg text-gray-900 dark:text-white">Chargement...</span>
          </div>
        )}

        {!loading && (
          <form key={nomCommande} onSubmit={handleSubmit} className="space-y-6">
            {/* Commande de Vente Fields */}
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
                className="text-sm sm:text-base"
              />
            </div>

            <div>
              <div className="mb-2 block">
                <Label htmlFor="client" value="Client" className="text-gray-900 dark:text-white" />
              </div>
              <div className="relative">
                <div
                  onClick={() => setShowClientDropdown(!showClientDropdown)}
                  className="flex justify-between items-center w-full px-3 py-2 border rounded-lg cursor-pointer bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm sm:text-base"
                >
                  <span>{getSelectedClientName()}</span>
                  <HiChevronDown className={`transition-transform ${showClientDropdown ? 'rotate-180' : ''}`} />
                </div>
                {showClientDropdown && (
                  <div className="absolute z-10 w-full mt-1 rounded-lg shadow-lg overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600">
                    <div className="p-2">
                      <TextInput
                        icon={HiSearch}
                        value={clientSearch}
                        onChange={(e) => setClientSearch(e.target.value)}
                        placeholder="Rechercher des clients..."
                        className="mb-2 text-sm sm:text-base"
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto">
                      {getFilteredClients().map((client) => (
                        <div
                          key={client.id}
                          className={`px-3 py-2 cursor-pointer flex justify-between items-center hover:bg-gray-100 dark:hover:bg-gray-700 text-sm sm:text-base ${
                            client.id === parseInt(clientId)
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                              : 'text-gray-900 dark:text-white'
                          }`}
                          onClick={() => handleClientSelect(client.id)}
                        >
                          <span>{client.société}</span>
                          {client.id === parseInt(clientId) && <HiCheck className="w-5 h-5" />}
                        </div>
                      ))}
                      {getFilteredClients().length === 0 && (
                        <div className="px-3 py-2 text-gray-500 dark:text-gray-400 text-sm sm:text-base">Aucun client trouvé</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Ordre de Ventes Fields */}
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900 dark:text-white">Bons de Commande</h2>
              {ordreVentes.map((ordreVente, index) => (
                <Card key={index} className="mb-4 p-4 sm:p-6">
                  <div className="space-y-4">
                    <div>
                      <div className="mb-2 block">
                        <Label
                          htmlFor={`reservation-${index}`}
                          value="Numéro de Réservation (Optionnel)"
                          className="text-gray-900 dark:text-white"
                        />
                      </div>
                      <TextInput
                        id={`reservation-${index}`}
                        type="text"
                        value={ordreVente.N_de_réservation}
                        onChange={(e) => handleOrdreVenteChange(index, 'N_de_réservation', e.target.value)}
                        placeholder="Entrez le numéro de réservation"
                        disabled={loading}
                        className="text-sm sm:text-base"
                      />
                    </div>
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
                          className="flex justify-between items-center w-full px-3 py-2 border rounded-lg cursor-pointer bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm sm:text-base"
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
                                className="mb-2 text-sm sm:text-base"
                              />
                            </div>
                            <div className="max-h-48 overflow-y-auto">
                              {getFilteredProduits(index).map((produit) => (
                                <div
                                  key={produit.id}
                                  className={`px-3 py-2 cursor-pointer flex justify-between items-center hover:bg-gray-100 dark:hover:bg-gray-700 text-sm sm:text-base ${
                                    ordreVente.produits.includes(produit.id)
                                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                      : 'text-gray-900 dark:text-white'
                                  }`}
                                  onClick={() => toggleProductSelection(index, produit.id)}
                                >
                                  <span>
                                    {produit.nom} ({produit.Référence || 'N/A'})
                                  </span>
                                  {ordreVente.produits.includes(produit.id) && <HiCheck className="w-5 h-5" />}
                                </div>
                              ))}
                              {getFilteredProduits(index).length === 0 && (
                                <div className="px-3 py-2 text-gray-500 dark:text-gray-400 text-sm sm:text-base">Aucun produit trouvé</div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      {ordreVente.produits.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {ordreVente.produits.map((productId) => {
                            const product = produits.find((p) => p.id === productId);
                            return product ? (
                              <span
                                key={productId}
                                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs sm:text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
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
                          htmlFor={`operator-${index}`}
                          value="Opérateur"
                          className="text-gray-900 dark:text-white"
                        />
                      </div>
                      <div className="relative">
                        <div
                          onClick={() => clientId && toggleOperateurDropdown(index)}
                          className={`flex justify-between items-center w-full px-3 py-2 border rounded-lg cursor-pointer bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm sm:text-base ${
                            !clientId ? 'opacity-50 cursor-not-allowed' : ''
                          }`}
                        >
                          <span>{getSelectedOperateurName(index)}</span>
                          <HiChevronDown className={`transition-transform ${showOperateurDropdowns[index] ? 'rotate-180' : ''}`} />
                        </div>
                        {showOperateurDropdowns[index] && (
                          <div className="absolute z-10 w-full mt-1 rounded-lg shadow-lg overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600">
                            <div className="p-2">
                              <TextInput
                                icon={HiSearch}
                                value={operateurSearches[index]}
                                onChange={(e) => handleOperateurSearchChange(index, e.target.value)}
                                placeholder="Rechercher des opérateurs..."
                                className="mb-2 text-sm sm:text-base"
                              />
                            </div>
                            <div className="max-h-48 overflow-y-auto">
                              {getFilteredOperateurs(index).map((operateur) => (
                                <div
                                  key={operateur.id}
                                  className={`px-3 py-2 cursor-pointer flex justify-between items-center hover:bg-gray-100 dark:hover:bg-gray-700 text-sm sm:text-base ${
                                    operateur.id === parseInt(ordreVente.operateurId)
                                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                      : 'text-gray-900 dark:text-white'
                                  }`}
                                  onClick={() => {
                                    handleOrdreVenteChange(index, 'operateurId', operateur.id.toString());
                                    toggleOperateurDropdown(index);
                                  }}
                                >
                                  <span>{`${operateur.prenom} ${operateur.nom}`}</span>
                                  {operateur.id === parseInt(ordreVente.operateurId) && <HiCheck className="w-5 h-5" />}
                                </div>
                              ))}
                              {getFilteredOperateurs(index).length === 0 && (
                                <div className="px-3 py-2 text-gray-500 dark:text-gray-400 text-sm sm:text-base">Aucun opérateur trouvé</div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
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
                        value={ordreVente.quantite}
                        onChange={(e) => handleOrdreVenteChange(index, 'quantite', e.target.value)}
                        required
                        disabled={loading}
                        className="text-sm sm:text-base"
                      />
                    </div>
                    {ordreVentes.length > 1 && (
                      <div className="flex justify-end">
                        <Button type="button" color="failure" size="sm" onClick={() => removeOrdreVente(index)} disabled={loading}>
                          <HiTrash className="mr-2 h-5 w-5" />
                          Supprimer le Bon de Commande
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
              <Button type="button" color="blue" onClick={addOrdreVente} disabled={loading} className="w-full sm:w-auto mb-4">
                <HiPlus className="mr-2 h-5 w-5" />
                Ajouter un Bon de Commande
              </Button>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button type="submit" disabled={loading} color="success" className="w-full sm:w-auto">
                {loading ? 'Enregistrement des modifications...' : 'Enregistrer les modifications'}
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
