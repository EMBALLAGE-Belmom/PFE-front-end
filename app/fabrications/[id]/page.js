'use client';
import { useEffect, useState } from 'react';
import { getFabricationById, logout } from '../../lib/api';
import { useRouter, useParams } from 'next/navigation';
import { Card, Button, Spinner, Alert, Badge, Modal,ModalHeader,ModalBody } from 'flowbite-react';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import {HiOutlinePencil, HiArrowLeft, HiDocumentText, HiCube, HiCubeTransparent, HiPencil, HiTrash, HiExclamation } from 'react-icons/hi';
import axios from 'axios';

export default function FabricationDetail() {
  const [fabrication, setFabrication] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  useEffect(() => {
    const fetchFabrication = async () => {
      try {
        setLoading(true);
        const fabricationData = await getFabricationById(id);
        setFabrication(fabricationData);
        setLoading(false);
      } catch (err) {
        setLoading(false);
        if (err.response?.status === 404) {
          setError('Fabrication not found');
        } else if (err.response?.status === 401) {
          setError('Session expired. Please log in again.');
          router.push('/login');
        } else {
          setError('Failed to load fabrication details');
          console.error('Error fetching fabrication:', err);
        }
      }
    };
    fetchFabrication();
  }, [id, router]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleModify = () => {
    router.push(`/fabrications/modify/${id}`);
  };

  const handleDeleteClick = () => {
    setShowDeleteModal(true);
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteError('');
  };
    const token = localStorage.getItem('accessToken');

  const handleConfirmDelete = async () => {
    try {
      setDeleting(true);
      await axios.delete(`http://127.0.0.1:8000/api/fabrications/${id}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      setDeleting(false);
      setShowDeleteModal(false);
      router.push('/fabrications');
    } catch (err) {
      setDeleting(false);
      setDeleteError(
        err.response?.data?.message || 
        'Failed to delete fabrication. Please try again.'
      );
      console.error('Error deleting fabrication:', err);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatPrice = (price) => {
    if (!price) return 'N/A';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar_Dashboard link="" logout={handleLogout}/>
        <div className="flex justify-center items-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <Spinner aria-label="Loading fabrication details" size="xl" />
            <p className="mt-4 text-gray-600 dark:text-gray-400">Chargement des détails de fabrication...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar_Dashboard link="" logout={handleLogout}/>
        <div className="container mx-auto p-4 max-w-4xl mt-8">
          <Alert color="failure" className="mb-4">
            <span className="font-medium">Erreur!</span> {error}
          </Alert>
          <div className="flex justify-center mt-4">
            <Button color="blue" onClick={() => router.push('/fabrications')}>
              <HiArrowLeft className="mr-2 h-5 w-5" />
              Retour à la liste des fabrications
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar_Dashboard link="" logout={handleLogout}/>
      <div className="container mx-auto p-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center">
            <HiDocumentText className="mr-2 h-6 w-6 text-blue-600" />
            Détails de la Fabrication
          </h1>
          <div className="flex gap-2">
            <Button
              color="blue"
              onClick={() => router.push('/fabrications')}
              size="sm"
            >
              <HiArrowLeft className="mr-2 h-5 w-5" />
              Retour à la liste
            </Button>
            <Button
              color="failure"
              onClick={handleDeleteClick}
              size="sm"
            >
              <HiTrash className="mr-2 h-5 w-5" />
              Supprimer
            </Button>
             <Button
              color="failure"
              onClick={()=>{router.push(`/fabrications/modify/${fabrication.id}`)}}
              size="sm"
            >
              <HiOutlinePencil className="mr-2 h-5 w-5" />
              Modifier 
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Fabrication Details Card */}
          <Card className="shadow-md md:col-span-3">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Informations de Base</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center">
                <Badge color="info" className="mr-2">ID</Badge>
                <span className="text-gray-700 dark:text-gray-300">{fabrication.id}</span>
              </div>
              <div className="flex items-center">
                <Badge color="info" className="mr-2">Référence</Badge>
                <span className="text-gray-700 dark:text-gray-300">{fabrication.Référence || 'N/A'}</span>
              </div>
              <div className="flex items-center">
                <Badge color="info" className="mr-2">Date de Fabrication</Badge>
                <span className="text-gray-700 dark:text-gray-300">
                  {formatDate(fabrication.date_de_fabrication)}
                </span>
              </div>
              <div className="flex items-center">
                <Badge color="info" className="mr-2">Quantité</Badge>
                <span className="text-gray-700 dark:text-gray-300">{fabrication.Quantité || 'N/A'}</span>
              </div>
              {fabrication.Type && (
                <div className="flex items-center">
                  <Badge color="info" className="mr-2">Type</Badge>
                  <span className="text-gray-700 dark:text-gray-300">{fabrication.Type.nom || 'N/A'}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Source Product Card */}
          <Card className="shadow-md md:col-span-3 lg:col-span-3 xl:col-span-3">
            <div className="flex items-center mb-4">
              <HiCube className="mr-2 h-6 w-6 text-green-600" />
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Produit Source</h2>
            </div>
            
            {fabrication.Produit ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Référence</span>
                  <span className="text-gray-800 dark:text-white font-medium">{fabrication.Produit.Référence || 'N/A'}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Nom</span>
                  <span className="text-gray-800 dark:text-white font-medium">{fabrication.Produit.nom || 'N/A'}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Quantité</span>
                  <span className="text-gray-800 dark:text-white font-medium">{fabrication.Produit.quantite || 'N/A'}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Prix Unitaire</span>
                  <span className="text-gray-800 dark:text-white font-medium">{formatPrice(fabrication.Produit.prix_unitaire)}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Coût Total</span>
                  <span className="text-gray-800 dark:text-white font-medium">{formatPrice(fabrication.Produit.cost)}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Date d&apos;Ajout</span>
                  <span className="text-gray-800 dark:text-white font-medium">{formatDate(fabrication.Produit.data_ajout)}</span>
                </div>
                {fabrication.Produit.Type && (
                  <div className="flex flex-col">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Type</span>
                    <span className="text-gray-800 dark:text-white font-medium">{fabrication.Produit.Type.nom || 'N/A'}</span>
                  </div>
                )}
                <div className="md:col-span-2 lg:col-span-3">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Description</span>
                  <p className="text-gray-800 dark:text-white">{fabrication.Produit.description || 'Aucune description disponible'}</p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400">Aucune information sur le produit source disponible</p>
            )}
          </Card>

          {/* Manufactured Product Card */}
          <Card className="shadow-md md:col-span-3 lg:col-span-3 xl:col-span-3">
            <div className="flex items-center mb-4">
              <HiCubeTransparent className="mr-2 h-6 w-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Produit Fabriqué</h2>
            </div>
            
            {fabrication.Produit_Fabriqué ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Référence</span>
                  <span className="text-gray-800 dark:text-white font-medium">{fabrication.Produit_Fabriqué.Référence || 'N/A'}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Nom</span>
                  <span className="text-gray-800 dark:text-white font-medium">{fabrication.Produit_Fabriqué.nom || 'N/A'}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Quantité</span>
                  <span className="text-gray-800 dark:text-white font-medium">{fabrication.Produit_Fabriqué.quantite || 'N/A'}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Prix Unitaire</span>
                  <span className="text-gray-800 dark:text-white font-medium">{formatPrice(fabrication.Produit_Fabriqué.prix_unitaire)}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Coût Total</span>
                  <span className="text-gray-800 dark:text-white font-medium">{formatPrice(fabrication.Produit_Fabriqué.cost)}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Date d&apos;Ajout</span>
                  <span className="text-gray-800 dark:text-white font-medium">{formatDate(fabrication.Produit_Fabriqué.data_ajout)}</span>
                </div>
                {fabrication.Produit_Fabriqué.Type && (
                  <div className="flex flex-col">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Type</span>
                    <span className="text-gray-800 dark:text-white font-medium">{fabrication.Produit_Fabriqué.Type.nom || 'N/A'}</span>
                  </div>
                )}
                <div className="md:col-span-2 lg:col-span-3">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Description</span>
                  <p className="text-gray-800 dark:text-white">{fabrication.Produit_Fabriqué.description || 'Aucune description disponible'}</p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400">Aucune information sur le produit fabriqué disponible</p>
            )}
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        show={showDeleteModal}
        size="md"
        onClose={handleCancelDelete}
        popup
      >
        <ModalHeader />
        <ModalBody>
          <div className="text-center">
            <HiExclamation className="mx-auto mb-4 h-14 w-14 text-gray-400 dark:text-gray-200" />
            <h3 className="mb-5 text-lg font-normal text-gray-500 dark:text-gray-400">
              Êtes-vous sûr de vouloir supprimer cette fabrication?
            </h3>
            {deleteError && (
              <Alert color="failure" className="mb-4">
                {deleteError}
              </Alert>
            )}
            <div className="flex justify-center gap-4">
              <Button
                color="failure"
                onClick={handleConfirmDelete}
                isProcessing={deleting}
              >
                Oui, supprimer
              </Button>
              <Button
                color="gray"
                onClick={handleCancelDelete}
                disabled={deleting}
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