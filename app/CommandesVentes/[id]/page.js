'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, Spinner, Table, TableHead, TableHeadCell, TableBody, TableRow, TableCell, Badge, Button, Modal, ModalHeader, ModalBody, ModalFooter } from 'flowbite-react';
import { HiOutlineUser, HiOutlineCalendar, HiOutlineDocumentText } from 'react-icons/hi';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { useRouter, useParams } from 'next/navigation';
import { logout } from '@/app/lib/api';
import Image from 'next/image';

// Debug imports to verify components
console.log('flowbite-react components:', { Card, Spinner, Table, TableHead, TableHeadCell, TableBody, TableRow, TableCell, Badge, Button, Modal, ModalHeader, ModalBody, ModalFooter });
console.log('React icons:', { HiOutlineUser, HiOutlineCalendar, HiOutlineDocumentText });
console.log('Navbar_Dashboard:', Navbar_Dashboard);
console.log('Image:', Image);

// Create Axios instance with default configuration
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    ...(process.env.NODE_ENV !== 'production' && { 'ngrok-skip-browser-warning': 'true' }),
  },
});

export default function CommandeVenteDetail() {
  const [commande, setCommande] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false); // State for modal visibility
  const router = useRouter();
  const params = useParams();
  const commandeId = params.id;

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

  // Fetch Commande_Vente details
  useEffect(() => {
    const fetchCommande = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/CommandesV/${commandeId}/`);
        setCommande(response.data);
      } catch (err) {
        if (err.response?.status === 401) {
          setError('Unauthorized: Please log in or refresh your token');
          setTimeout(() => {
            router.push('/login');
          }, 4000);
        } else {
          setError('Failed to fetch order: ' + (err.response?.data?.detail || err.message));
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (commandeId) {
      fetchCommande();
    } else {
      setError('No order ID provided');
    }
  }, [router, commandeId]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Placeholder function for modifying the order
  const handleModify = () => {
    console.log(`Modify order with ID: ${commandeId}`);

    router.push(`/CommandesVentes/modify/${commandeId}`)
  };

  // Function to open the delete modal
  const handleOpenDeleteModal = () => {
    setShowDeleteModal(true);
  };

  // Function to handle order deletion
  const handleDelete = async () => {
    try {
      await api.delete(`/CommandesV/${commandeId}/`);
      console.log(`Order ${commandeId} deleted successfully`);
      setShowDeleteModal(false); // Close the modal
      router.push('/CommandesVentes'); // Redirect to /CommandesVentes
    } catch (err) {
      console.error('Failed to delete order:', err);
      setError('Failed to delete order: ' + (err.response?.data?.detail || err.message));
      setShowDeleteModal(false); // Close the modal even on error
    }
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-fr', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Fallback if Navbar_Dashboard is undefined
  const FallbackNavbar = () => (
    <div className="bg-white dark:bg-gray-800 p-4 shadow-md flex justify-between items-center sm:px-6">
      <span className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">Sales App</span>
      <button
        onClick={handleLogout}
        className="text-sm sm:text-base text-blue-600 dark:text-blue-400 hover:underline"
      >
        Logout
      </button>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex justify-center items-center p-4">
        <Spinner size="lg" />
        <span className="ml-2 text-base sm:text-lg text-gray-900 dark:text-white">Loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
        {Navbar_Dashboard ? (
          <Navbar_Dashboard link="" logout={handleLogout} />
        ) : (
          <FallbackNavbar />
        )}
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="p-4 text-sm sm:text-base text-red-800 rounded-lg bg-red-50 dark:bg-red-800/20 dark:text-red-400">
            <span className="font-medium">Error!</span> {error}
          </div>
        </div>
      </div>
    );
  }

  if (!commande) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
        {Navbar_Dashboard ? (
          <Navbar_Dashboard link="" logout={handleLogout} />
        ) : (
          <FallbackNavbar />
        )}
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">Order not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
      {Navbar_Dashboard ? (
        <Navbar_Dashboard link="" logout={handleLogout} />
      ) : (
        <FallbackNavbar />
      )}
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <button
            className="mb-4 sm:mb-6 px-3 sm:px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg flex items-center hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors duration-200 text-sm sm:text-base"
            onClick={() => router.back()}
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Commande de ventes: {commande.nom_commande}
          </h1>
          <div className="flex flex-wrap gap-2">
            
            <Button size="sm" color="blue" onClick={handleModify} className="w-full sm:w-auto">
              Modifier
            </Button>
            <Button size="sm" color="failure" onClick={handleOpenDeleteModal} className="w-full sm:w-auto">
              Supprimer
            </Button>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} size="md" popup>
          <ModalHeader />
          <ModalBody>
            <div className="text-center">
              <h3 className="mb-5 text-lg font-normal text-gray-500 dark:text-gray-400">
                Êtes-vous sûr de vouloir supprimer cette commande ?
              </h3>
            </div>
          </ModalBody>
          <ModalFooter className="flex justify-center gap-4">
            <Button color="failure" onClick={handleDelete}>
              Oui, supprimer
            </Button>
            <Button color="gray" onClick={() => setShowDeleteModal(false)}>
              Annuler
            </Button>
          </ModalFooter>
        </Modal>

        {/* Commande_Vente Details */}
        <Card className="mb-6 p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-4">Commande :</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                <span className="font-medium">Numéro de commande:</span> {commande.nom_commande}
              </p>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                <span className="font-medium">Crée:</span> {formatDate(commande.date_creation)}
              </p>
            </div>
            <div>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                <span className="font-medium">Identifiant du commande:</span> {commande.id}
              </p>
            </div>
          </div>
        </Card>

        {/* Client Details */}
        <Card className="mb-6 p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <HiOutlineUser className="mr-2 h-5 w-5" />Informations sur le client
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                <span className="font-medium">Société:</span> {commande.Client.société}
              </p>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                <span className="font-medium">Email:</span> {commande.Client.email}
              </p>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                <span className="font-medium">Téléphone:</span> {commande.Client.telephone}
              </p>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                <span className="font-medium">Addresse:</span> {commande.Client.adresse}
              </p>
            </div>
            {commande.Client.image && (
              <div className="flex justify-center sm:justify-end">
                <Image
                  src={`http://localhost:8000${commande.Client.image}`}
                  alt={`${commande.Client.société} logo`}
                  width={100}
                  height={100}
                  className="rounded-lg object-contain max-w-full h-auto"
                />
              </div>
            )}
          </div>
        </Card>

        {/* Client Orders */}
        <Card className="mb-6 p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <HiOutlineDocumentText className="mr-2 h-5 w-5" /> Commandes du Client
          </h2>
          {commande.Order.length === 0 ? (
            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">Pas de commandes clients valable.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table hoverable className="w-full">
                <TableHead>
                  <TableHeadCell className="text-xs sm:text-sm">Numéro de réservation</TableHeadCell>
                  <TableHeadCell className="text-xs sm:text-sm">Client</TableHeadCell>
                  <TableHeadCell className="text-xs sm:text-sm">Opérateur</TableHeadCell>
                  <TableHeadCell className="text-xs sm:text-sm">Produits</TableHeadCell>
                  <TableHeadCell className="text-xs sm:text-sm">Quantité</TableHeadCell>
                  <TableHeadCell className="text-xs sm:text-sm">Crée</TableHeadCell>
                </TableHead>
                <TableBody>
                  {commande.Order.map((order) => (
                    <TableRow key={order.id} className="bg-white dark:bg-gray-800">
                      <TableCell className="text-xs sm:text-sm">{order.N_de_réservation || 'N/A'}</TableCell>
                      <TableCell className="text-xs sm:text-sm">{order.client.société}</TableCell>
                      <TableCell className="text-xs sm:text-sm">{`${order.opérateur.prenom} ${order.opérateur.nom}`}</TableCell>
                      <TableCell className="text-xs sm:text-sm">
                        {order.produits.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {order.produits.map((product) => (
                              <Badge key={product.id} color="info" size="sm">
                                {product.nom}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          'No products'
                        )}
                      </TableCell>
                      <TableCell className="text-xs sm:text-sm">{order.quantite || 'N/A'}</TableCell>
                      <TableCell className="text-xs sm:text-sm">{formatDate(order.date_creation)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>

        {/* Operators */}
        <Card className="mb-6 p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-4">Liste des Opérateurs du client :</h2>
          {commande.Client.opérateurs.length === 0 ? (
            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">No opérateurs found.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table hoverable className="w-full">
                <TableHead>
                  <TableHeadCell className="text-xs sm:text-sm">Nom</TableHeadCell>
                  <TableHeadCell className="text-xs sm:text-sm">Email</TableHeadCell>
                  <TableHeadCell className="text-xs sm:text-sm">Téléphone</TableHeadCell>
                  <TableHeadCell className="text-xs sm:text-sm">Crée</TableHeadCell>
                </TableHead>
                <TableBody>
                  {commande.Client.opérateurs.map((operator) => (
                    <TableRow key={operator.id} className="bg-white dark:bg-gray-800">
                      <TableCell className="text-xs sm:text-sm">{`${operator.prenom} ${operator.nom}`}</TableCell>
                      <TableCell className="text-xs sm:text-sm">{operator.email}</TableCell>
                      <TableCell className="text-xs sm:text-sm">{operator.telephone}</TableCell>
                      <TableCell className="text-xs sm:text-sm">{formatDate(operator.date_creation)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}