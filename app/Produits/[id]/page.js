"use client";
import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Edit, Trash2, FileText, Tag, Package, CheckCircle, X, AlertTriangle, Calendar, DollarSign, Hash, Layers } from 'lucide-react';
import Image from 'next/image';
import axios from 'axios';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { gsap } from 'gsap';

export default function ProductDetailPage() {
  const router = useRouter();
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [types, setTypes] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDeleteToast, setShowDeleteToast] = useState(false);
  
  // Refs for animations
  const headerRef = useRef(null);
  const cardRef = useRef(null);
  const imageRef = useRef(null);
  const detailsRef = useRef(null);

  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`http://localhost:8000/api/produits/${id}/`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        setProduct(response.data);
        
        setTypes([
          { "id": 1, "nom": "Matiére Premiére", "date_création": "2025-05-07T17:22:10.394765Z" },
          { "id": 2, "nom": "Produit Semi-Fini", "date_création": "2025-05-07T17:22:16.686282Z" },
          { "id": 3, "nom": "Déchets", "date_création": "2025-05-07T17:22:22.556668Z" },
          { "id": 4, "nom": "Produit Fini", "date_création": "2025-05-07T17:22:28.907418Z" }
        ]);
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem('accessToken');
          router.push('/login');
        } else {
          console.error("Erreur lors de la récupération des données:", error);
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [id, router]);

  // Animations when product loads
  useEffect(() => {
    if (product && !loading) {
      const tl = gsap.timeline();
      
      tl.fromTo(headerRef.current,
        { y: -50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }
      )
      .fromTo(cardRef.current,
        { y: 60, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" },
        "-=0.4"
      )
      .fromTo(imageRef.current,
        { x: -30, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
        "-=0.3"
      )
      .fromTo(detailsRef.current,
        { x: 30, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
        "-=0.6"
      );
    }
  }, [product, loading]);

  const getTypeColor = (typeId) => {
    const colors = {
      1: "from-blue-500 to-blue-600", // Matiére Premiére
      2: "from-purple-500 to-purple-600", // Produit Semi-Fini
      3: "from-red-500 to-red-600", // Déchets
      4: "from-emerald-500 to-emerald-600" // Produit Fini
    };
    return colors[typeId] || "from-gray-500 to-gray-600";
  };

  const getTypeIcon = (typeId) => {
    const icons = {
      1: Package, // Matiére Premiére
      2: Layers, // Produit Semi-Fini
      3: Trash2, // Déchets
      4: CheckCircle // Produit Fini
    };
    const IconComponent = icons[typeId] || Package;
    return <IconComponent className="w-4 h-4" />;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  const handleDeleteClick = () => {
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      router.push('/login');
      return;
    }

    try {
      await axios.delete(`http://localhost:8000/api/produits/${id}/`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      setShowDeleteModal(false);
      setShowDeleteToast(true);
      
      setTimeout(() => {
        setShowDeleteToast(false);
        router.push('/Produits');
      }, 3000);
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('accessToken');
        router.push('/login');
      } else {
        console.error("Erreur lors de la suppression du produit:", error);
        setShowDeleteModal(false);
        setShowDeleteToast(true);
        setTimeout(() => {
          setShowDeleteToast(false);
        }, 3000);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50 dark:from-gray-900 dark:via-blue-900/10 dark:to-indigo-900/20 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
            <div className="absolute inset-0 w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mt-2 ml-2" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>
          <p className="text-lg font-semibold bg-gradient-to-r from-gray-700 to-gray-900 dark:from-gray-200 dark:to-white bg-clip-text text-transparent">
            Chargement des données...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen dark:bg-gradient-to-br from-gray-50 dark:from-gray-900 dark:via-blue-900/10 dark:to-indigo-900/20 transition-all duration-500">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-purple-400/10 to-pink-400/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 container mx-auto px-6 py-8">
        {/* Header */}
        <div ref={headerRef} className="flex justify-between items-center mb-8">
          <Link href={`/Produits`}>
            <button className="group flex items-center gap-3 px-6 py-3 bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300 group-hover:-translate-x-1 transition-transform duration-300" />
              <span className="font-medium text-gray-700 dark:text-gray-200">Retour</span>
            </button>
          </Link>
          
          <div className="flex gap-3">
            <Link href={`/Produits/modify/${product?.id}`}>
              <button className="group flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                <Edit className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                Modifier
              </button>
            </Link>
            <button 
              onClick={handleDeleteClick}
              className="group flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <Trash2 className="w-5 h-5 group-hover:shake transition-transform duration-300" />
              Supprimer
            </button>
          </div>
        </div>

        {/* Success Toast */}
        {showDeleteToast && (
          <div className="fixed top-6 inset-x-0 z-50 flex justify-center">
            <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-6 flex items-center max-w-md transform animate-bounce">
              <div className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg mr-4">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 dark:text-white">Suppression réussie</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">Le produit &apos;{product?.nom}&apos; a été supprimé</p>
              </div>
              <button 
                onClick={() => setShowDeleteToast(false)}
                className="ml-4 p-2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="relative bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-3xl max-w-md w-full mx-4 shadow-2xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
              {/* Top gradient border */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-red-600"></div>
              
              <div className="p-8">
                <button 
                  className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-300"
                  onClick={() => setShowDeleteModal(false)}
                >
                  <X className="w-5 h-5" />
                </button>
                
                <div className="text-center">
                  <div className="mx-auto mb-6 p-4 bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/50 dark:to-red-800/50 rounded-2xl inline-flex">
                    <AlertTriangle className="h-12 w-12 text-red-600 dark:text-red-400" />
                  </div>
                  
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                    Confirmer la suppression
                  </h3>
                  <p className="mb-8 text-gray-600 dark:text-gray-300 leading-relaxed">
                    Vous êtes sur le point de supprimer <span className="font-semibold text-gray-900 dark:text-white">&apos;{product?.nom}&apos;</span>. Cette action est irréversible.
                  </p>
                  
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setShowDeleteModal(false)}
                      className="flex-1 px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-300"
                    >
                      Annuler
                    </button>
                    <button 
                      onClick={handleConfirmDelete}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold rounded-xl transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Product Details */}
        {product && (
          <div ref={cardRef} className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
            {/* Header Section */}
            <div className="p-8 bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-blue-900/20 dark:to-purple-900/20 border-b border-gray-200/50 dark:border-gray-700/50">
              <div className="flex justify-between items-start">
                <div className="space-y-4">
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent">
                    {product.nom}
                  </h1>
                  
                  <div className="flex items-center gap-4">
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r ${getTypeColor(product.Type.id)} text-white shadow-lg`}>
                      {getTypeIcon(product.Type.id)}
                      <span className="font-semibold">{product.Type.nom}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-xl">
                      <FileText className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                      <span className="text-gray-700 dark:text-gray-300 font-medium">Réf: {product.Référence}</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-right space-y-2">
                  <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {formatCurrency(product.prix_unitaire)}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">Prix unitaire</div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Image Section */}
                <div ref={imageRef} className="space-y-4">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Package className="w-5 h-5" />
                    Image du produit
                  </h3>
                  <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-2xl p-8 h-80 flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600 overflow-hidden group">
                    {product.Image ? (
                      <div className="relative w-full h-full">
                        <Image 
                          src={`http://127.0.0.1:8000${product.Image}`} 
                          alt={product.nom} 
                          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500" 
                          width={400}
                          height={400}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
                      </div>
                    ) : (
                      <div className="text-center text-gray-400 dark:text-gray-500 space-y-4">
                        <div className="p-6 bg-gray-200 dark:bg-gray-600 rounded-2xl inline-flex">
                          <Package className="w-12 h-12" />
                        </div>
                        <p className="font-medium">Aucune image disponible</p>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Details Section */}
                <div ref={detailsRef} className="space-y-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Détails du produit
                  </h3>
                  
                  <div className="grid gap-4">
                    {/* ID */}
                    <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-600">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-500 rounded-lg">
                            <Hash className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">Identifiant</span>
                        </div>
                        <span className="font-bold text-gray-900 dark:text-white">{product.id}</span>
                      </div>
                    </div>

                    {/* Stock */}
                    <div className="p-4 bg-gradient-to-r from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-500 rounded-lg">
                            <Package className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">Quantité en stock</span>
                        </div>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 text-xl">
                          {product.quantite.toLocaleString('fr-FR')} unités
                        </span>
                      </div>
                    </div>

                    {/* Cost */}
                    <div className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl border border-purple-200 dark:border-purple-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-500 rounded-lg">
                            <DollarSign className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">Coût total</span>
                        </div>
                        <span className="font-bold text-purple-600 dark:text-purple-400 text-xl">
                          {formatCurrency(product.cost)}
                        </span>
                      </div>
                    </div>

                    {/* Type */}
                    <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl border border-blue-200 dark:border-blue-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-500 rounded-lg">
                            <Tag className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">Type de produit</span>
                        </div>
                        <span className="font-bold text-blue-600 dark:text-blue-400">{product.Type.nom}</span>
                      </div>
                    </div>

                    {/* Date */}
                    <div className="p-4 bg-gradient-to-r from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 rounded-xl border border-amber-200 dark:border-amber-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-amber-500 rounded-lg">
                            <Calendar className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">Date d&apos;ajout</span>
                        </div>
                        <span className="font-bold text-amber-600 dark:text-amber-400">{formatDate(product.data_ajout)}</span>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-600">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-gray-500 rounded-lg">
                            <FileText className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">Description</span>
                        </div>
                        <p className="text-gray-900 dark:text-white pl-11">
                          {product.description || (""                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}