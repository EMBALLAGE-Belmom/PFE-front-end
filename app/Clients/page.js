'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, Button, Label, Modal, Spinner, Badge, TextInput } from 'flowbite-react';
import { HiPencil, HiTrash, HiPlus, HiSearch, HiUser, HiOfficeBuilding, HiPhone, HiMail, HiLocationMarker } from 'react-icons/hi';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { useRouter } from 'next/navigation';
import { logout } from '@/app/lib/api';
import Image from 'next/image';
import { ModalBody, ModalFooter, ModalHeader } from "flowbite-react";
// Axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api',
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    ...(process.env.NODE_ENV !== 'production' && { 'ngrok-skip-browser-warning': 'true' }),
  },
});

export default function ClientsPage() {
  // States
  const [clients, setClients] = useState([]);
  const [operateurs, setOperateurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [activeTab, setActiveTab] = useState('clients');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteType, setDeleteType] = useState(null); // 'client' or 'operator'
  const [deleteId, setDeleteId] = useState(null);

  const router = useRouter();

  // Get auth token
  const getAuthToken = () => {
    const token = localStorage.getItem('accessToken') || '';
    return token;
  };

  // Fetch clients and operators
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch clients
        const clientsResponse = await api.get('/clients/', {
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        });
        setClients(clientsResponse.data);
        
        // Fetch all operators (assuming there's an API endpoint for this)
        const operateursResponse = await api.get('/clients/opérateurs/', {
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        });
        setOperateurs(operateursResponse.data);
        
      } catch (err) {
        console.error('Fetch Error:', {
          message: err.message,
          status: err.response?.status,
          data: err.response?.data,
        });
        
        if (err.response?.status === 401) {
          setError('Non autorisé : Veuillez vous connecter');
          setTimeout(() => router.push('/login'), 2000);
        } else {
          setError('Échec de la récupération des données : ' + (err.response?.data?.detail || err.message));
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [router]);

  // Handle client details view
  const viewClientDetails = (clientId) => {
    router.push(`/Clients/${clientId}`);
  };

  // Handle client edit
  const editClient = (clientId) => {
    router.push(`/Clients/modify/${clientId}`);
  };

  // Handle client delete initiation
  const initiateDeleteClient = (client) => {
    setSelectedClient(client);
    setDeleteType('client');
    setDeleteId(client.id);
    setShowDeleteModal(true);
  };

  // Handle operator delete initiation
  const initiateDeleteOperator = (operatorId) => {
    setDeleteType('operator');
    setDeleteId(operatorId);
    setShowDeleteModal(true);
  };

  // Handle delete confirmation
  const handleDelete = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = getAuthToken();
      if (!token) throw new Error('No authentication token found');
      
      if (deleteType === 'client') {
        await api.delete(`/clients/client/${deleteId}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        // Update clients list
        setClients(clients.filter(client => client.id !== deleteId));
        setSuccess('Client supprimé avec succès !');
      } else if (deleteType === 'operator') {
        await api.delete(`/operateurs/${deleteId}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        // Update operators list
        setOperateurs(operateurs.filter(op => op.id !== deleteId));
        setSuccess('Opérateur supprimé avec succès !');
      }
      
      setShowDeleteModal(false);
    } catch (err) {
      let errorMessage = 'Échec de la suppression';
      if (err.response) {
        if (err.response.status === 401) {
          errorMessage = 'Non autorisé : Veuillez vous connecter';
          setTimeout(() => router.push('/login'), 2000);
        } else {
          errorMessage = err.response.data?.detail || err.message;
        }
      } else {
        errorMessage = err.message;
      }
      setError(errorMessage);
      console.error('Delete Error:', {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      setShowDeleteModal(false);
    } finally {
      setLoading(false);
    }
  };

  // Handle logout
  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Filter clients based on search term
  const filteredClients = clients.filter(client => 
    client.société.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter operators based on search term
  const filteredOperateurs = operateurs.filter(op => 
    `${op.prenom} ${op.nom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    op.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (op.client_societe && op.client_societe.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <Navbar_Dashboard link="" logout={handleLogout} />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header section */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 md:mb-0">
            Gestion des Clients et Opérateurs
          </h1>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button color="blue" onClick={() => router.push('/Clients/create')} className="flex items-center justify-center">
              <HiPlus className="mr-2 h-5 w-5" />
              Ajouter un Client
            </Button>
          
          </div>
        </div>
        
        {/* Notifications */}
        {error && (
          <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-red-800/20 dark:text-red-400">
            <span className="font-medium">Erreur!</span> {error}
          </div>
        )}
        
        {success && (
          <div className="p-4 mb-6 text-sm text-green-800 rounded-lg bg-green-50 dark:bg-green-800/20 dark:text-green-400">
            <span className="font-medium">Succès!</span> {success}
          </div>
        )}
        
        {/* Search bar */}
        <div className="mb-6">
          <TextInput
            id="search"
            type="text"
            placeholder="Rechercher par nom, email ou société..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            icon={HiSearch}
            className="w-full max-w-md"
          />
        </div>
        
        {/* Tab content selection buttons */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6">
          <button
            className={`py-3 px-6 text-center ${
              activeTab === 'clients'
                ? 'text-blue-600 border-b-2 border-blue-600 font-medium'
                : 'text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('clients')}
          >
            <div className="flex items-center">
              <HiOfficeBuilding className="mr-2 h-5 w-5" />
              Clients
            </div>
          </button>
          <button
            className={`py-3 px-6 text-center ${
              activeTab === 'operateurs'
                ? 'text-blue-600 border-b-2 border-blue-600 font-medium'
                : 'text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('operateurs')}
          >
            <div className="flex items-center">
              <HiUser className="mr-2 h-5 w-5" />
              Opérateurs
            </div>
          </button>
        </div>
        
        {/* Clients Tab Content */}
        {activeTab === 'clients' && (
          <>
            {loading ? (
              <div className="flex justify-center items-center p-8">
                <Spinner size="xl" />
                <span className="ml-4 text-lg text-gray-700 dark:text-gray-300">Chargement des clients...</span>
              </div>
            ) : filteredClients.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredClients.map((client) => (
                  <Card key={client.id} className="hover:shadow-lg transition-shadow duration-300">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center">
                        {client.image ? (
                          <Image
                            src={`http://localhost:8000${client.image}`}
                            alt={client.société}
                            width={60}
                            height={60}
                            className="rounded-lg mr-4 object-cover"
                          />
                        ) : (
                          <div className="bg-gray-200 dark:bg-gray-700 rounded-lg mr-4 flex items-center justify-center w-16 h-16">
                            <HiOfficeBuilding className="w-8 h-8 text-gray-500 dark:text-gray-400" />
                          </div>
                        )}
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{client.société}</h3>
                          <Badge color="purple" className="mt-1">
                            {client.opérateurs?.length || 0} opérateurs
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3 mt-4">
                      <div className="flex items-center text-gray-700 dark:text-gray-300">
                        <HiMail className="mr-2 h-5 w-5" />
                        <span className="text-sm truncate">{client.email}</span>
                      </div>
                      
                      <div className="flex items-center text-gray-700 dark:text-gray-300">
                        <HiPhone className="mr-2 h-5 w-5" />
                        <span className="text-sm">{client.telephone || "Non spécifié"}</span>
                      </div>
                      
                      <div className="flex items-start text-gray-700 dark:text-gray-300">
                        <HiLocationMarker className="mr-2 h-5 w-5 mt-0.5" />
                        <span className="text-sm line-clamp-2">{client.adresse || "Adresse non spécifiée"}</span>
                      </div>
                    </div>
                    
                    <div className="mt-6 flex justify-end gap-3">
                      <Button color="light" size="sm" onClick={() => viewClientDetails(client.id)}>
                        Détails
                      </Button>
                      <Button color="blue" size="sm" onClick={() => editClient(client.id)}>
                        <HiPencil className="h-4 w-4" />
                      </Button>
                      <Button color="failure" size="sm" onClick={() => initiateDeleteClient(client)}>
                        <HiTrash className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center p-8 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <HiOfficeBuilding className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">Aucun client trouvé</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {searchTerm ? "Aucun résultat pour cette recherche" : "Commencez par ajouter un client"}
                </p>
              </div>
            )}
          </>
        )}
        
        {/* Operateurs Tab Content */}
        {activeTab === 'operateurs' && (
          <>
            {loading ? (
              <div className="flex justify-center items-center p-8">
                <Spinner size="xl" />
                <span className="ml-4 text-lg text-gray-700 dark:text-gray-300">Chargement des opérateurs...</span>
              </div>
            ) : filteredOperateurs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredOperateurs.map((op) => (
                  <Card key={op.id} className="hover:shadow-lg transition-shadow duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                          {op.prenom} {op.nom}
                        </h3>
                        {op.client_societe && (
                          <Badge color="blue" className="mt-1">
                            {op.client_societe}
                          </Badge>
                        )}
                      </div>
                      <div className="bg-blue-100 dark:bg-blue-900 rounded-full p-2">
                        <HiUser className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                      </div>
                    </div>
                    
                    <div className="space-y-3 mt-4">
                      <div className="flex items-center text-gray-700 dark:text-gray-300">
                        <HiMail className="mr-2 h-5 w-5" />
                        <span className="text-sm truncate">{op.email}</span>
                      </div>
                      
                      <div className="flex items-center text-gray-700 dark:text-gray-300">
                        <HiPhone className="mr-2 h-5 w-5" />
                        <span className="text-sm">{op.telephone || "Non spécifié"}</span>
                      </div>
                    </div>
                    
                    <div className="mt-6 flex justify-end gap-3">
                      <Button color="blue" size="sm" onClick={() => router.push(`/Operateurs/modify/${op.id}`)}>
                        <HiPencil className="h-4 w-4" />
                      </Button>
                      <Button color="failure" size="sm" onClick={() => initiateDeleteOperator(op.id)}>
                        <HiTrash className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center p-8 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <HiUser className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">Aucun opérateur trouvé</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {searchTerm ? "Aucun résultat pour cette recherche" : "Commencez par ajouter un opérateur"}
                </p>
              </div>
            )}
          </>
        )}
      </div>
      
      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} size="md">
        <ModalHeader>Confirmer la Suppression</ModalHeader>
        <ModalBody>
          <p className="text-base text-gray-700 dark:text-gray-300">
            {deleteType === 'client' ? (
              <>Êtes-vous sûr de vouloir supprimer ce client <span className="font-semibold">({selectedClient?.société})</span>? Cela supprimera également tous les opérateurs associés.</>
            ) : (
              <>Êtes-vous sûr de vouloir supprimer cet opérateur? Cette action est irréversible.</>
            )}
          </p>
        </ModalBody>
        <ModalFooter>
          <Button color="failure" onClick={handleDelete} disabled={loading}>
            {loading ? <><Spinner size="sm" className="mr-2" /> Suppression...</> : 'Supprimer'}
          </Button>
          <Button color="gray" onClick={() => setShowDeleteModal(false)} disabled={loading}>
            Annuler
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}