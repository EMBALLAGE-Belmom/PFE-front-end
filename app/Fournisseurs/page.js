'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Table, Spinner, Alert, Button, Modal, TableRow,TableHead,TableBody,TableHeadCell,TableCell,ModalBody,ModalHeader } from 'flowbite-react';
import { HiExclamationCircle, HiOutlineExclamationCircle, HiCheckCircle } from 'react-icons/hi';
import { logout } from '@/app/lib/api';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';

export default function FournisseursPage() {
  const [fournisseurs, setFournisseurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedFournisseur, setSelectedFournisseur] = useState(null);
  const router = useRouter();

  useEffect(() => {
    // Check for accessToken in localStorage
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      router.push('/login'); // Redirect to login if not authenticated
      return;
    }

    // Fetch fournisseurs data
    const fetchFournisseurs = async () => {
      try {
        const response = await axios.get('http://127.0.0.1:8000/api/clients/fournisseurs', {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        setFournisseurs(response.data);
        setLoading(false);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem('accessToken'); // Clear invalid token
          router.push('/login'); // Redirect to login
          return;
        }
        setError(err.response?.data?.message || 'Échec de la récupération des fournisseurs. Veuillez réessayer plus tard.');
        setLoading(false);
      }
    };

    fetchFournisseurs();
  }, [router]);

  // Function to open the confirmation modal
  const handleDeleteFournisseur = (fournisseur) => {
    setSelectedFournisseur(fournisseur);
    setShowModal(true);
  };

  // Function to confirm deletion
  const confirmDeleteFournisseur = async () => {
    if (!selectedFournisseur) return;

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const accessToken = localStorage.getItem('accessToken');
      await axios.delete(`http://127.0.0.1:8000/api/clients/fournisseur/${selectedFournisseur.id}/`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      setFournisseurs(fournisseurs.filter((f) => f.id !== selectedFournisseur.id));
      setSuccess(`Fournisseur "${selectedFournisseur.société}" supprimé avec succès !`);
      setShowModal(false);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('accessToken'); // Clear invalid token
        router.push('/login'); // Redirect to login
        return;
      }
      setError(err.response?.data?.message || 'Échec de la suppression du fournisseur. Veuillez réessayer.');
    } finally {
      setLoading(false);
      setSelectedFournisseur(null);
    }
  };

  // Function for creating a new fournisseur
  const handleCreateFournisseur = () => {
    router.push('/fournisseurs/create');
  };

  // Function for modifying a fournisseur
  const handleModifyFournisseur = (id) => {
    router.push(`/fournisseurs/modify/${id}`);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <Spinner size="xl" className="text-blue-600 dark:text-blue-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <Alert 
          color="failure" 
          icon={HiExclamationCircle} 
          className="max-w-md w-full mx-4 p-4 rounded-lg shadow-md"
        >
          {error}
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-300">
      <Navbar_Dashboard link="" logout={handleLogout} />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {success && (
          <Alert color="success" icon={HiCheckCircle} className="mb-4 max-w-md mx-auto">
            {success}
          </Alert>
        )}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Liste des Fournisseurs
          </h1>
          <Button
            onClick={handleCreateFournisseur}
            color="blue"
            className="mt-4 sm:mt-0 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors duration-150"
          >
            Créer des Fournisseurs
          </Button>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <Table hoverable className="w-full min-w-[900px]">
              <TableHead>
                <TableHeadCell className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 w-[80px]">
                  ID
                </TableHeadCell>
                <TableHeadCell className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 w-[150px]">
                  Société
                </TableHeadCell>
                <TableHeadCell className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 w-[200px]">
                  Email
                </TableHeadCell>
                <TableHeadCell className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 w-[120px]">
                  Téléphone
                </TableHeadCell>
                <TableHeadCell className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 w-[250px]">
                  Adresse
                </TableHeadCell>
                <TableHeadCell className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 w-[120px]">
                  Date de Création
                </TableHeadCell>
                <TableHeadCell className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 w-[150px]">
                  Actions
                </TableHeadCell>
              </TableHead>
              <TableBody className="divide-y divide-gray-200 dark:divide-gray-700">
                {fournisseurs.map((fournisseur) => (
                  <TableRow 
                    key={fournisseur.id} 
                    className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150"
                  >
                    <TableCell className="px-6 py-4 text-sm text-gray-900 dark:text-white w-[80px]">
                      {fournisseur.id}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-sm text-gray-900 dark:text-white w-[150px]">
                      {fournisseur.société}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-sm text-gray-900 dark:text-white w-[200px]">
                      {fournisseur.email}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-sm text-gray-900 dark:text-white w-[120px]">
                      {fournisseur.telephone}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-sm text-gray-900 dark:text-white w-[250px] whitespace-normal">
                      {fournisseur.adresse}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-sm text-gray-900 dark:text-white w-[120px]">
                      {new Date(fournisseur.date_creation).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-sm text-gray-900 dark:text-white w-[150px]">
                      <div className="flex space-x-2">
                        <Button
                          onClick={() => handleModifyFournisseur(fournisseur.id)}
                          color="gray"
                          size="xs"
                          className="bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500 transition-colors duration-150"
                        >
                          Modifier
                        </Button>
                        <Button
                          onClick={() => handleDeleteFournisseur(fournisseur)}
                          color="failure"
                          size="xs"
                          className="bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500 transition-colors duration-150"
                        >
                          Supprimer
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal show={showModal} onClose={() => setShowModal(false)} size="md" popup>
        <ModalHeader />
        <ModalBody>
          <div className="text-center">
            <HiOutlineExclamationCircle className="mx-auto mb-4 h-14 w-14 text-gray-400 dark:text-gray-200" />
            <h3 className="mb-5 text-lg font-normal text-gray-500 dark:text-gray-400">
              Êtes-vous sûr de vouloir supprimer le fournisseur "{selectedFournisseur?.société}" ?
            </h3>
            <div className="flex justify-center gap-4">
              <Button
                color="failure"
                onClick={confirmDeleteFournisseur}
                className="bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500"
              >
                Oui, supprimer
              </Button>
              <Button
                color="gray"
                onClick={() => setShowModal(false)}
                className="bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500"
              >
                Annuler
              </Button>
            </div>
          </div>
        </ModalBody>
      </Modal>
    </div>
  );
}