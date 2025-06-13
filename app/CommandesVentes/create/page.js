'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, TextInput, Spinner, Button, Label } from 'flowbite-react';
import { HiPlus, HiTrash, HiSearch, HiChevronDown, HiCheck } from 'react-icons/hi';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { useRouter } from 'next/navigation';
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

export default function CreateCommandeVentes() {
  // State for Commande de Vente
  const [nomCommande, setNomCommande] = useState('');
  const [clientId, setClientId] = useState('');
  const [clients, setClients] = useState([]);
  const [clientSearch, setClientSearch] = useState('');
  const [showClientDropdown, setShowClientDropdown] = useState(false);

  // State for Ordre de Ventes
  const [ordreVentes, setOrdreVentes] = useState([{ produits: [], quantite: '', operateurId: '', N_de_réservation: '' }]);
  const [produits, setProduits] = useState([]);
  const [operateurs, setOperateurs] = useState([]);
  const [produitSearches, setProduitSearches] = useState(['']);
  const [operateurSearches, setOperateurSearches] = useState(['']);
  const [showProduitDropdowns, setShowProduitDropdowns] = useState([false]);
  const [showOperateurDropdowns, setShowOperateurDropdowns] = useState([false]);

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

  // Fetch Clients, Produits, and Operateurs on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [clientsResponse, produitsResponse, operateursResponse] = await Promise.all([
          api.get('/clients/'),
          api.get('/produits/'),
          api.get('/clients/opérateurs/'),
        ]);
        setClients(clientsResponse.data);
        setProduits(produitsResponse.data);
        setOperateurs(operateursResponse.data);
      } catch (err) {
        if (err.response?.status === 401) {
          setError('Unauthorized: Please log in or refresh your token');
          setTimeout(() => {
            router.push('/login');
          }, 4000);
        } else {
          setError('Failed to fetch data: ' + (err.response?.data?.detail || err.message));
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [router]);

  // Handle adding a new Ordre de Vente
  const addOrdreVente = () => {
    setOrdreVentes([...ordreVentes, { produits: [], quantite: '', operateurId: '', N_de_réservation: '' }]);
    setProduitSearches([...produitSearches, '']);
    setOperateurSearches([...operateurSearches, '']);
    setShowProduitDropdowns([...showProduitDropdowns, false]);
    setShowOperateurDropdowns([...showOperateurDropdowns, false]);
  };

  // Handle removing an Ordre de Vente
  const removeOrdreVente = (index) => {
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
        produit.nom.toLowerCase().includes(produitSearches[index].toLowerCase()) ||
        produit.Référence?.toLowerCase().includes(produitSearches[index].toLowerCase())
    );
  };

  // Filtered operator options (only show operators for the selected client)
  const getFilteredOperateurs = (index) => {
    const selectedClientId = parseInt(clientId);
    return operateurs.filter(
      (operateur) =>
        operateur.Société.id === selectedClientId &&
        `${operateur.prenom} ${operateur.nom}`.toLowerCase().includes(operateurSearches[index].toLowerCase())
    );
  };

  // Filtered client options
  const getFilteredClients = () => {
    return clients.filter((client) =>
      client.société.toLowerCase().includes(clientSearch.toLowerCase())
    );
  };

  // Get selected product names for display
  const getSelectedProductNames = (index) => {
    const selectedProducts = produits.filter((produit) => ordreVentes[index].produits.includes(produit.id));
    if (selectedProducts.length === 0) return 'Selectionner Produit';
    if (selectedProducts.length === 1) return selectedProducts[0].nom;
    return `${selectedProducts[0].nom} + ${selectedProducts.length - 1} more`;
  };

  // Get selected operator name
  const getSelectedOperateurName = (index) => {
    const selectedOperateur = operateurs.find((op) => op.id === parseInt(ordreVentes[index].operateurId));
    return selectedOperateur ? `${selectedOperateur.prenom} ${selectedOperateur.nom}` : 'Selectionner un opérateur';
  };

  // Get selected client name
  const getSelectedClientName = () => {
    const selectedClient = clients.find((c) => c.id === parseInt(clientId));
    return selectedClient ? selectedClient.société : 'Selectionner un client';
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    // Validate Commande de Vente data
    if (!nomCommande.trim()) {
      setError('Order name is required');
      setLoading(false);
      return;
    }
    if (!clientId) {
      setError('SVP selectionner un  client');
      setLoading(false);
      return;
    }

    // Validate Ordre de Ventes
    for (const ordreVente of ordreVentes) {
      if (!ordreVente.produits.length) {
        setError('Each sales order must have at least one product');
        setLoading(false);
        return;
      }
      if (!ordreVente.quantite || parseInt(ordreVente.quantite) <= 0) {
        setError('Quantity must be a positive number');
        setLoading(false);
        return;
      }
      if (!ordreVente.operateurId) {
        setError('Each sales order must have an operator');
        setLoading(false);
        return;
      }
      // Validate operator belongs to the selected client
      const operateur = operateurs.find((op) => op.id === parseInt(ordreVente.operateurId));
      if (operateur && operateur.Société.id !== parseInt(clientId)) {
        setError('Selected operator must belong to the selected client’s company');
        setLoading(false);
        return;
      }
    }

    try {
      // Step 1: Create Commande de Vente
      const commandeData = {
        nom_commande: nomCommande.trim(),
        Client: parseInt(clientId),
      };
      const commandeResponse = await api.post('/CommandesV/', commandeData);
      const commandeId = commandeResponse.data.id;

      // Validate commandeId
      if (!commandeId || isNaN(commandeId)) {
        throw new Error('Failed to retrieve valid Commande ID');
      }

      // Step 2: Create Ordre de Ventes (single POST with array of product IDs)
      for (const ordreVente of ordreVentes) {
        const ordreVenteData = {
          N_de_réservation: ordreVente.N_de_réservation || null,
          client: parseInt(clientId),
          opérateur: parseInt(ordreVente.operateurId),
          Numéro_de_commande: parseInt(commandeId),
          produits: ordreVente.produits.map((id) => parseInt(id)), // Array of product IDs
          quantite: parseInt(ordreVente.quantite),
        };
        console.log('Ordre_Vente payload:', ordreVenteData); // Debug payload
        await api.post('/Order_Ventes/', ordreVenteData);
      }

      // Success: Reset form
      setSuccess('Sales order created successfully!');
      setNomCommande('');
      setClientId('');
      setOrdreVentes([{ produits: [], quantite: '', operateurId: '', N_de_réservation: '' }]);
      setProduitSearches(['']);
      setOperateurSearches(['']);
      setShowProduitDropdowns([false]);
      setShowOperateurDropdowns([false]);
    } catch (err) {
      let errorMessage = 'Failed to create order';
      if (err.response?.status === 400) {
        const errors = err.response.data;
        if (typeof errors === 'object' && !Array.isArray(errors)) {
          errorMessage = Object.values(errors).flat().join(', ');
        } else {
          errorMessage = JSON.stringify(errors);
        }
      } else if (err.response?.status === 401) {
        errorMessage = 'Unauthorized: Please log in or refresh your token';
        setTimeout(() => {
          router.push('/login');
        }, 4000);
      } else {
        errorMessage = err.response?.data?.detail || err.message;
      }
      setError(errorMessage);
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
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
      {Navbar_Dashboard ? (
        <Navbar_Dashboard link="" logout={handleLogout} />
      ) : (
        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 shadow-md flex justify-between items-center">
          <span className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white"></span>
          <button
            onClick={handleLogout}
            className="text-sm sm:text-base text-blue-600 dark:text-blue-400 hover:underline"
          >
            Logout
          </button>
        </div>
      )}
      <Card className="max-w-4xl my-6 mx-auto p-4 sm:p-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">Créer Commande de Vente</h1>

        {error && (
          <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-red-800/20 dark:text-red-400">
            <span className="font-medium">Error!</span> {error}
          </div>
        )}

        {success && (
          <div className="p-4 mb-4 text-sm text-green-800 rounded-lg bg-green-50 dark:bg-green-800/20 dark:text-green-400">
            <span className="font-medium">Success!</span> {success}
          </div>
        )}

        {loading && (
          <div className="flex justify-center items-center p-4">
            <Spinner size="lg" />
            <span className="ml-2 text-base sm:text-lg text-gray-900 dark:text-white">Processing...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Commande de Vente Fields */}
          <div>
            <div className="mb-2 block">
              <Label htmlFor="orderName" value="Order Name" className="text-gray-900 dark:text-white" />
            </div>
            <TextInput
              id="orderName"
              type="text"
              value={nomCommande}
              onChange={(e) => setNomCommande(e.target.value)}
              placeholder="Saisir une commande de vente"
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
                      placeholder="Search clients..."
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
                        onClick={() => {
                          setClientId(client.id.toString());
                          setShowClientDropdown(false);
                          // Reset operator selections if client changes
                          setOrdreVentes(ordreVentes.map((ov) => ({ ...ov, operateurId: '' })));
                        }}
                      >
                        <span>{client.société}</span>
                        {client.id === parseInt(clientId) && <HiCheck className="w-5 h-5" />}
                      </div>
                    ))}
                    {getFilteredClients().length === 0 && (
                      <div className="px-3 py-2 text-gray-500 dark:text-gray-400 text-sm sm:text-base">No clients found</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Ordre de Ventes Fields */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900 dark:text-white">Commande de Ventes</h2>
            {ordreVentes.map((ordreVente, index) => (
              <Card key={index} className="mb-4 p-4 sm:p-6">
                <div className="space-y-4">
                  <div>
                    <div className="mb-2 block">
                      <Label
                        htmlFor={`reservation-${index}`}
                        value="Reservation Number (Optional)"
                        className="text-gray-900 dark:text-white"
                      />
                    </div>
                    <TextInput
                      id={`reservation-${index}`}
                      type="text"
                      value={ordreVente.N_de_réservation}
                      onChange={(e) => handleOrdreVenteChange(index, 'N_de_réservation', e.target.value)}
                      placeholder="Saisir un numéro de réservation"
                      disabled={loading}
                      className="text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <div className="mb-2 block">
                      <Label
                        htmlFor={`products-${index}`}
                        value="Products"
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
                              placeholder="Search Produit..."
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
                              <div className="px-3 py-2 text-gray-500 dark:text-gray-400 text-sm sm:text-base">No Produit found</div>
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
                        value="Operator"
                        className="text-gray-900 dark:text-white"
                      />
                    </div>
                    <div className="relative">
                      <div
                        onClick={() => clientId && toggleOperateurDropdown(index)} // Disable if no client selected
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
                              placeholder="Search operators..."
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
                              <div className="px-3 py-2 text-gray-500 dark:text-gray-400 text-sm sm:text-base">No operators found</div>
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
                        value="Quantity"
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
                        Remove Commande de Vente
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
            <Button type="button" color="blue" onClick={addOrdreVente} disabled={loading} className="w-full sm:w-auto mb-4">
              <HiPlus className="mr-2 h-5 w-5" />
              Add Commande de Vente
            </Button>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button type="submit" disabled={loading} color="success" className="w-full sm:w-auto">
              {loading ? 'Création Commande de Vente...' : 'Créer Commande de Vente'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
