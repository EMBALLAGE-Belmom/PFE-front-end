'use client';
import { useEffect, useState, useRef } from 'react';
import { getStockById, logout } from '../../lib/api';
import { useRouter, useParams } from 'next/navigation';
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "flowbite-react";
import axios from 'axios';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { gsap } from 'gsap';
import { 
  ArrowLeft, 
  Edit3, 
  Trash2, 
  Package, 
  DollarSign, 
  Calendar, 
  Hash, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  Tag,
  ShoppingCart,
  Clock,
  BarChart3
} from 'lucide-react';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://exotic-collie-alive.ngrok-free.app/api',
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('accessToken') : ''}`,
    'ngrok-skip-browser-warning': 'true',
  },
});

export default function StockDetail() {
  const [stock, setStock] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState({ success: false, error: false, message: '' });
  const [openModal, setOpenModal] = useState(false);
  
  const containerRef = useRef(null);
  const headerRef = useRef(null);
  const cardRef = useRef(null);
  const detailsRef = useRef([]);
  const actionsRef = useRef(null);
  
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const stockData = await getStockById(id);
        setStock(stockData);
      } catch (err) {
        setError('Échec du chargement des détails du stock');
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };
    fetchStock();
  }, [id, router]);

  useEffect(() => {
    if (!loading && stock) {
      // Initial page animations
      const tl = gsap.timeline();
      
      tl.fromTo(headerRef.current, 
        { opacity: 0, y: -30 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }
      )
      .fromTo(cardRef.current,
        { opacity: 0, y: 30, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(1.2)" },
        "-=0.4"
      )
      .fromTo(actionsRef.current,
        { opacity: 0, x: 20 },
        { opacity: 1, x: 0, duration: 0.6, ease: "power2.out" },
        "-=0.5"
      );

      // Animate detail items
      gsap.fromTo(".detail-item",
        { opacity: 0, x: -20 },
        { 
          opacity: 1, 
          x: 0, 
          duration: 0.5,
          stagger: 0.1,
          ease: "power2.out",
          delay: 0.3
        }
      );

      // Animate badges and icons
      gsap.fromTo(".badge-animate",
        { opacity: 0, scale: 0.8 },
        { 
          opacity: 1, 
          scale: 1, 
          duration: 0.4,
          stagger: 0.05,
          ease: "back.out(1.7)",
          delay: 0.6
        }
      );
    }
  }, [loading, stock]);

  const handleDelete = () => {
    setOpenModal(true);
    
    // Animate modal entrance
    gsap.fromTo(".modal-content",
      { opacity: 0, scale: 0.9, y: 20 },
      { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: "back.out(1.7)", delay: 0.1 }
    );
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/stocks/${id}/`);
      setStatus({ success: true, error: false, message: 'Transaction de stock supprimée avec succès !' });
      setOpenModal(false);
      
      // Animate success notification
      gsap.fromTo(".toast-notification",
        { opacity: 0, y: 100, scale: 0.9 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.7)" }
      );
      
      setTimeout(() => router.push('/stocks'), 2000);
    } catch (err) {
      const errorMessage = err.response?.data?.detail || 'Échec de la suppression de la transaction de stock';
      setStatus({ success: false, error: true, message: errorMessage });
      setOpenModal(false);
      
      // Animate error notification
      gsap.fromTo(".toast-notification",
        { opacity: 0, y: 100, scale: 0.9 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.7)" }
      );
      
      if (err.response?.status === 401) {
        setTimeout(() => router.push('/login'), 2000);
      }
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-slate-200 border-t-blue-500 dark:border-gray-600 dark:border-t-blue-400"></div>
            <div className="absolute inset-0 rounded-full h-16 w-16 border-4 border-transparent border-r-purple-500 animate-spin animation-delay-150"></div>
          </div>
          <p className="mt-6 text-gray-600 dark:text-gray-400 font-medium">Chargement des détails...</p>
        </div>
      </div>
    );
  }

  if (!stock) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Info className="w-10 h-10 text-blue-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Stock introuvable</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">Les détails de ce stock ne sont pas disponibles</p>
          <button 
            onClick={() => router.push('/stocks')}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900" ref={containerRef}>
      <Navbar_Dashboard link="/dashboard" logout={handleLogout} />
      
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header Section */}
        <div ref={headerRef} className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => router.push('/stocks')}
                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-300 hover:scale-105 group"
              >
                <ArrowLeft className="w-4 h-4 text-gray-500 group-hover:text-blue-500 transition-colors" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Retour</span>
              </button>
              
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Détails du Stock
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Transaction #{id}</p>
              </div>
            </div>
            
            <div ref={actionsRef} className="flex items-center gap-3">
              <button 
                onClick={() => router.push(`/stocks/modify/${id}`)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                <Edit3 className="w-4 h-4" />
                <span className="font-medium">Modifier</span>
              </button>
              
              <button 
                onClick={handleDelete}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                <Trash2 className="w-4 h-4" />
                <span className="font-medium">Supprimer</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div ref={cardRef} className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          {/* Card Header */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-700 px-8 py-6 border-b border-gray-200 dark:border-gray-600">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                  <Package className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stock.Produit?.Référence || 'Produit inconnu'}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    {stock.Produit?.nom || 'Nom non disponible'}
                  </p>
                </div>
              </div>
              
              <div className="badge-animate">
                <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                  stock.Movement === 'Entrée' 
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                }`}>
                  {stock.Movement === 'Entrée' ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  {stock.Movement}
                </span>
              </div>
            </div>
          </div>

          {/* Card Content */}
          <div className="p-8">
            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="detail-item bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Quantité</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{stock.quantite}</p>
                  </div>
                </div>
              </div>

              <div className="detail-item bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Prix unitaire</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{stock.Produit?.prix_unitaire} MAD</p>
                  </div>
                </div>
              </div>

              <div className="detail-item bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                    <Package className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Stock disponible</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{stock.Produit?.quantite}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Detail Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Info className="w-5 h-5 text-blue-500" />
                    Informations produit
                  </h3>
                  <div className="space-y-4">
                    <div className="detail-item flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <Hash className="w-5 h-5 text-gray-500" />
                        <span className="font-medium text-gray-700 dark:text-gray-300">Référence</span>
                      </div>
                      <span className="text-gray-900 dark:text-white font-semibold">{stock.Produit?.Référence}</span>
                    </div>

                    <div className="detail-item flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <DollarSign className="w-5 h-5 text-green-500" />
                        <span className="font-medium text-gray-700 dark:text-gray-300">Coût</span>
                      </div>
                      <span className="text-gray-900 dark:text-white font-semibold">{stock.Produit?.cost} MAD</span>
                    </div>

                    <div className="detail-item flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <Tag className="w-5 h-5 text-purple-500" />
                        <span className="font-medium text-gray-700 dark:text-gray-300">Type</span>
                      </div>
                      <span className="badge-animate inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400">
                        {stock.Type?.nom}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-orange-500" />
                    Détails de la transaction
                  </h3>
                  <div className="space-y-4">
                    <div className="detail-item flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-blue-500" />
                        <span className="font-medium text-gray-700 dark:text-gray-300">Date</span>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-900 dark:text-white font-semibold">
                          {new Date(stock.date_mouvement).toLocaleDateString('fr-FR')}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {new Date(stock.date_mouvement).toLocaleTimeString('fr-FR')}
                        </p>
                      </div>
                    </div>

                    <div className="detail-item flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <DollarSign className="w-5 h-5 text-red-500" />
                        <span className="font-medium text-gray-700 dark:text-gray-300">Coût transaction</span>
                      </div>
                      <span className="text-gray-900 dark:text-white font-semibold">{stock.cost} MAD</span>
                    </div>

                    {stock.linked_command_name && (
                      <div className="detail-item flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                        <div className="flex items-center gap-3">
                          <ShoppingCart className="w-5 h-5 text-indigo-500" />
                          <span className="font-medium text-gray-700 dark:text-gray-300">Commande liée</span>
                        </div>
                        <span className="badge-animate inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400">
                          {stock.linked_command_name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                <div className="flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-500" />
                  <span className="font-medium text-red-700 dark:text-red-300">Erreur</span>
                  <span className="text-red-600 dark:text-red-400">{error}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal 
        show={openModal} 
        onClose={() => setOpenModal(false)} 
        size="md" 
        popup
        className="backdrop-blur-sm"
      >
        <div className="modal-content">
          <ModalHeader className="border-b border-gray-200 dark:border-gray-700" />
          <ModalBody className="p-6">
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20 mb-6">
                <AlertTriangle className="h-8 w-8 text-red-500" />
              </div>
              <h3 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
                Confirmer la suppression
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                Êtes-vous sûr de vouloir supprimer cette transaction de stock ?
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                Cette action est irréversible et supprimera définitivement les données.
              </p>
            </div>
          </ModalBody>
          <ModalFooter className="flex justify-center gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={confirmDelete}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <Trash2 className="w-4 h-4" />
              Confirmer la suppression
            </button>
            <button
              onClick={() => setOpenModal(false)}
              className="flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-300"
            >
              Annuler
            </button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Toast Notifications */}
      {(status.success || status.error) && (
        <div className={`toast-notification fixed bottom-6 right-6 max-w-sm p-4 rounded-xl shadow-2xl border z-50 ${
          status.success 
            ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-200' 
            : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200'
        }`}>
          <div className="flex items-start gap-3">
            {status.success ? (
              <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-semibold">{status.message}</p>
              <p className="text-sm opacity-75 mt-1">
                {status.success ? 'Redirection en cours...' : 'Veuillez réessayer'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}