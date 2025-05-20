'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, Button, Label, Modal, Spinner, Badge } from 'flowbite-react';
import { 
  HiPencil, 
  HiTrash, 
  HiOfficeBuilding, 
  HiMail, 
  HiPhone, 
  HiLocationMarker,
  HiPhotograph,
  HiUserGroup,
  HiUser,
  HiArrowLeft,
  HiExclamationCircle
} from 'react-icons/hi';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { useRouter, useParams } from 'next/navigation';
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

export default function ClientDetailsForm() {
  // Client state
  const [client, setClient] = useState(null);
  const [operateurs, setOperateurs] = useState([]);

  // Form state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const router = useRouter();
  const { id } = useParams();

  // Get auth token
  const getAuthToken = () => {
    const token = localStorage.getItem('accessToken') || '';
    console.log('Auth Token:', token ? 'Present' : 'Missing');
    return token;
  };

  // Fetch client data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        console.log('Fetching client:', id);
        const response = await api.get(`/clients/client/${id}/`, {
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        });
        console.log('GET /clients/', id, 'Response:', response.data);

        setClient({
          société: response.data.société || '',
          email: response.data.email || '',
          telephone: response.data.telephone || '',
          adresse: response.data.adresse || '',
          image: response.data.image || '',
        });
        setOperateurs(response.data.opérateurs || []);
        console.log('State after fetch:', {
          client: {
            société: response.data.société,
            email: response.data.email,
            telephone: response.data.telephone,
            adresse: response.data.adresse,
            image: response.data.image,
          },
          operateurs: response.data.opérateurs,
        });
      } catch (err) {
        console.error('Fetch Error:', {
          message: err.message,
          status: err.response?.status,
          data: err.response?.data,
        });
        if (err.response?.status === 401) {
          setError('Non autorisé : Veuillez vous connecter');
          setTimeout(() => router.push('/login'), 4000);
        } else if (err.response?.status === 404) {
          setError('Client introuvable');
        } else {
          setError('Échec de la récupération du client : ' + (err.response?.data?.detail || err.message));
        }
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchData();
  }, [id, router]);

  // Handle delete
  const handleDelete = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const token = getAuthToken();
      if (!token) throw new Error('No authentication token found');

      console.log('DELETE /clients/', id);
      const response = await api.delete(`/clients/client/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log('DELETE /clients/', id, 'Response:', response.data);

      setSuccess('Client supprimé avec succès !');
      setShowDeleteModal(false);
      setTimeout(() => {
        router.push('/Clients');
      }, 2000);
    } catch (err) {
      let errorMessage = 'Échec de la suppression du client';
      if (err.response) {
        if (err.response.status === 401) {
          errorMessage = 'Non autorisé : Veuillez vous connecter';
          setTimeout(() => router.push('/login'), 4000);
        } else if (err.response.status === 404) {
          errorMessage = 'Client introuvable';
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

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  console.log('Rendering with state:', {
    client,
    operateurs,
    loading,
    error,
    showDeleteModal,
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <Navbar_Dashboard link="" logout={handleLogout} />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Back button */}
        <Button 
          color="light" 
          size="sm" 
          className="mb-6 hover:bg-gray-200 dark:hover:bg-gray-700" 
          onClick={() => router.push('/Clients')}
        >
          <HiArrowLeft className="mr-2 h-4 w-4" />
          Retour à la liste
        </Button>

        {/* Notifications */}
        {error && (
          <div className="p-4 mb-6 text-sm rounded-lg bg-red-50 border-l-4 border-red-500 dark:bg-red-900/20 dark:border-red-500 dark:text-red-400 flex items-center">
            <HiExclamationCircle className="h-5 w-5 mr-2 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 mb-6 text-sm rounded-lg bg-green-50 border-l-4 border-green-500 dark:bg-green-900/20 dark:border-green-500 dark:text-green-400 flex items-center">
            <HiExclamationCircle className="h-5 w-5 mr-2 text-green-500" />
            <span>{success}</span>
          </div>
        )}

        {/* Loading indicator */}
        {loading && (
          <div className="flex justify-center items-center p-8">
            <div className="text-center">
              <Spinner size="xl" className="mx-auto mb-4" />
              <p className="text-gray-700 dark:text-gray-300">Chargement des données...</p>
            </div>
          </div>
        )}

        {/* Client data */}
        {!loading && client && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left column - Main client info */}
            <div className="lg:col-span-1">
              <Card className="overflow-hidden shadow-lg">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Informations Client
                  </h2>
                  <Badge color="purple" className="px-3 py-1.5">
                    {operateurs.length} opérateur{operateurs.length !== 1 ? 's' : ''}
                  </Badge>
                </div>

                {/* Company image */}
                <div className="mb-6 flex justify-center">
                  {client.image ? (
                    <Image
                      src={`http://localhost:8000${client.image}`}
                      alt={client.société}
                      width={180}
                      height={180}
                      className="rounded-lg shadow-md object-cover"
                    />
                  ) : (
                    <div className="w-36 h-36 rounded-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-400">
                      <HiPhotograph className="h-16 w-16" />
                    </div>
                  )}
                </div>

                {/* Client details list */}
                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mt-1">
                      <HiOfficeBuilding className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Société</p>
                      <p className="text-base font-semibold text-gray-900 dark:text-white">{client.société}</p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex-shrink-0 mt-1">
                      <HiMail className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</p>
                      <p className="text-base text-gray-900 dark:text-white">{client.email}</p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex-shrink-0 mt-1">
                      <HiPhone className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Téléphone</p>
                      <p className="text-base text-gray-900 dark:text-white">{client.telephone}</p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex-shrink-0 mt-1">
                      <HiLocationMarker className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Adresse</p>
                      <p className="text-base text-gray-900 dark:text-white">{client.adresse}</p>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <Button
                    color="blue"
                    onClick={() => router.push(`/Clients/modify/${id}`)}
                    disabled={loading}
                    className="w-full"
                  >
                    <HiPencil className="mr-2 h-5 w-5" />
                    Modifier
                  </Button>
                  <Button
                    color="failure"
                    onClick={() => setShowDeleteModal(true)}
                    disabled={loading}
                    className="w-full"
                  >
                    <HiTrash className="mr-2 h-5 w-5" />
                    Supprimer
                  </Button>
                </div>
              </Card>
            </div>

            {/* Right column - Operators list */}
            <div className="lg:col-span-2">
              <Card className="shadow-lg">
                <div className="flex items-center mb-6">
                  <HiUserGroup className="h-6 w-6 text-indigo-600 dark:text-indigo-400 mr-2" />
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Opérateurs Associés
                  </h2>
                </div>

                {operateurs.length > 0 ? (
                  <div className="space-y-4">
                    {operateurs.map((op) => (
                      <Card key={op.id} className="border border-gray-200 dark:border-gray-700 shadow-sm">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                          <div className="flex items-center mb-3 md:mb-0">
                            <div className="bg-indigo-100 dark:bg-indigo-900/30 p-3 rounded-full">
                              <HiUser className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div className="ml-4">
                              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {`${op.prenom} ${op.nom}`}
                              </h3>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2 md:mt-0">
                            <div className="flex items-center">
                              <HiMail className="h-4 w-4 text-gray-500 dark:text-gray-400 mr-2" />
                              <span className="text-sm text-gray-700 dark:text-gray-300">{op.email}</span>
                            </div>
                            <div className="flex items-center">
                              <HiPhone className="h-4 w-4 text-gray-500 dark:text-gray-400 mr-2" />
                              <span className="text-sm text-gray-700 dark:text-gray-300">{op.telephone}</span>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 text-center">
                    <HiUserGroup className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">Aucun opérateur associé à ce client</p>
                      
                  </div>
                )}
              </Card>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal 
        show={showDeleteModal} 
        onClose={() => setShowDeleteModal(false)} 
        size="md"
        theme={{
          content: {
            base: "relative h-full w-full p-4 md:h-auto",
            inner: "relative rounded-lg bg-white shadow dark:bg-gray-800 flex flex-col max-h-[90vh]"
          }
        }}
      >
        <ModalHeader className="border-b border-gray-200 dark:border-gray-700 !p-6">
          <div className="flex items-center">
            <HiExclamationCircle className="h-6 w-6 text-red-500 mr-2" />
            <span>Confirmer la Suppression</span>
          </div>
        </ModalHeader>
        
        <ModalBody className="!p-6">
          <p className="text-gray-700 dark:text-gray-300">
            Êtes-vous sûr de vouloir supprimer le client <span className="font-semibold">{client?.société}</span> ?
          </p>
          <p className="mt-2 text-gray-700 dark:text-gray-300">
            Cette action supprimera également tous les opérateurs associés et ne peut pas être annulée.
          </p>
        </ModalBody>
        
        <ModalFooter className="!p-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-col-reverse sm:flex-row gap-3 w-full sm:justify-end">
            <Button color="gray" onClick={() => setShowDeleteModal(false)} disabled={loading}>
              Annuler
            </Button>
            <Button color="failure" onClick={handleDelete} disabled={loading}>
              {loading ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Suppression...
                </>
              ) : (
                <>
                  <HiTrash className="mr-2 h-4 w-4" />
                  Supprimer définitivement
                </>
              )}
            </Button>
          </div>
        </ModalFooter>
      </Modal>
    </div>
  );
}