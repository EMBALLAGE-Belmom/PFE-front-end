"use client";

import axios from "axios";
import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button, Card, Modal, Spinner, ModalHeader, ModalBody } from "flowbite-react";
import { ArrowLeft, Edit3, Trash2, Package, Calendar, Building2, ShoppingCart } from "lucide-react";
import { gsap } from "gsap";
import Navbar_Dashboard from "@/components/Navbar_Dashboard";

// Theme detection hook
function useTheme() {
  useEffect(() => {
    const updateTheme = () => {
      if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    };

    // Initial theme check
    updateTheme();

    // Listen for system theme changes
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    mediaQuery.addEventListener("change", updateTheme);

    // Cleanup listener
    return () => mediaQuery.removeEventListener("change", updateTheme);
  }, []);
}

// Create a single Axios instance for your API
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api",
  withCredentials: false,
  headers: {
    "Content-Type": "application/json",
    ...(process.env.NODE_ENV !== "production" && { "ngrok-skip-browser-warning": "true" }),
  },
});

function CommandeAchat() {
  // Apply theme detection
  useTheme();

  const params = useParams();
  const { id } = params;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const router = useRouter();

  // Animation refs
  const containerRef = useRef(null);
  const headerRef = useRef(null);
  const cardsRef = useRef([]);
  const totalCardRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const response = await api.get(`/Commandes/${id}`, { headers });
        setData(response.data);
      } catch (error) {
        setError(error);
        console.error("Erreur lors de la récupération des données:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  // Animation effects
  useEffect(() => {
    if (!loading && data) {
      const tl = gsap.timeline();
      
      // Header animation
      tl.fromTo(headerRef.current, 
        { 
          y: -50, 
          opacity: 0,
          scale: 0.95
        },
        { 
          y: 0, 
          opacity: 1,
          scale: 1,
          duration: 0.8,
          ease: "power3.out"
        }
      );

      // Cards stagger animation
      if (cardsRef.current.length > 0) {
        tl.fromTo(cardsRef.current,
          {
            y: 100,
            opacity: 0,
            scale: 0.9
          },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: "power2.out"
          },
          "-=0.4"
        );
      }

      // Total card animation
      if (totalCardRef.current) {
        tl.fromTo(totalCardRef.current,
          {
            y: 50,
            opacity: 0,
            scale: 0.95
          },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.6,
            ease: "back.out(1.7)"
          },
          "-=0.2"
        );
      }
    }
  }, [loading, data]);

  // Modal animation
  useEffect(() => {
    if (showModal && modalRef.current) {
      gsap.fromTo(modalRef.current,
        {
          scale: 0.8,
          opacity: 0
        },
        {
          scale: 1,
          opacity: 1,
          duration: 0.3,
          ease: "back.out(1.7)"
        }
      );
    }
  }, [showModal]);

  // Handle deletion of the entire commande
  const handleDelete = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await api.delete(`/Commandes/${id}/`, { headers });
      setShowModal(false);
      router.push("/AchatsCommandes"); // Redirect to the commandes list after deletion
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      setError(error);
      setShowModal(false);
    }
  };

  // Open modal for deletion confirmation
  const openDeleteModal = () => {
    setShowModal(true);
  };

  // Calculate order totals
  const calculateOrderTotal = (products, order) => {
    return products
      .reduce((total, product) => {
        return total + order.quantite * parseFloat(product.prix_unitaire || 0);
      }, 0)
      .toFixed(2);
  };

  // Calculate grand total of all orders
  const calculateGrandTotal = () => {
    if (!data || !Array.isArray(data.Ordre_achats)) return "0.00";
    return data.Ordre_achats.reduce((total, order) => {
      if (!Array.isArray(order.produits)) return total;
      const orderTotal = order.produits.reduce((subTotal, product) => {
        return subTotal + order.quantite * parseFloat(product.prix_unitaire || 0);
      }, 0);
      return total + orderTotal;
    }, 0).toFixed(2);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative">
            <Spinner size="xl" className="text-indigo-600 dark:text-indigo-400" />
            <div className="absolute inset-0 animate-ping">
              <Spinner size="xl" className="text-indigo-600/30 dark:text-indigo-400/30" />
            </div>
          </div>
          <span className="text-lg font-medium text-gray-700 dark:text-gray-300 animate-pulse">
            Chargement des données...
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    if (error.response?.status === 401) {
      router.push("/login");
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20">
          <div className="p-6 mx-4 max-w-md bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-yellow-200 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200 rounded-2xl shadow-xl">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-yellow-100 dark:bg-yellow-800/50 rounded-full flex items-center justify-center">
                <ShoppingCart className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Accès non autorisé</h3>
              <p>Redirection vers la page de connexion...</p>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20">
        <div className="p-6 mx-4 max-w-md bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-red-200 dark:border-red-700 text-red-800 dark:text-red-200 rounded-2xl shadow-xl">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 dark:bg-red-800/50 rounded-full flex items-center justify-center">
              <Package className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Erreur de chargement</h3>
            <p>Impossible de charger les données : {error.message}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
        <div className="p-6 mx-4 max-w-md bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-blue-200 dark:border-blue-700 text-blue-800 dark:text-blue-200 rounded-2xl shadow-xl">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 dark:bg-blue-800/50 rounded-full flex items-center justify-center">
              <ShoppingCart className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Aucune donnée</h3>
            <p>Aucune donnée de commande disponible</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navbar_Dashboard link="" logout="" />
      
      <div ref={containerRef} className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-6xl mx-auto">
          
          {/* Back Button */}
          <button
            className="group mb-8 px-4 py-3 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm text-gray-700 dark:text-gray-300 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center hover:bg-white dark:hover:bg-gray-800 hover:shadow-lg transition-all duration-300 hover:scale-105"
            onClick={() => router.push("/AchatsCommandes")}
          >
            <ArrowLeft className="w-5 h-5 mr-3 transition-transform duration-300 group-hover:-translate-x-1" />
            <span className="font-medium">Retour aux commandes</span>
          </button>

          {/* Header Section */}
          <div ref={headerRef} className="mb-12">
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-6">
              
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900 dark:from-white dark:via-gray-200 dark:to-white bg-clip-text text-transparent">
                  Détails de la Commande
                </h1>
                
                <div className="flex flex-wrap items-center gap-3">
                  <div className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full text-sm font-semibold shadow-lg">
                    <ShoppingCart className="w-4 h-4 inline mr-2" />
                    #{data.nom_commande || data.id || "N/A"}
                  </div>
                  
                  {data.Fournisseur?.société && (
                    <div className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-full text-sm font-semibold shadow-lg">
                      <Building2 className="w-4 h-4 inline mr-2" />
                      {data.Fournisseur.société}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                  onClick={() => router.push(`/AchatsCommandes/modify/${id}`)}
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  Modifier
                </Button>
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                  onClick={openDeleteModal}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Supprimer
                </Button>
              </div>
            </div>
          </div>

          {/* Orders Section */}
          {Array.isArray(data.Ordre_achats) && data.Ordre_achats.length > 0 ? (
            <div className="space-y-8">
              
              {data.Ordre_achats.map((order, index) => (
                <Card
                  key={order.id}
                  ref={el => cardsRef.current[index] = el}
                  className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-500 rounded-2xl overflow-hidden group hover:scale-[1.02]"
                >
                  
                  {/* Order Header */}
                  <div className="bg-gradient-to-r from-slate-50 to-gray-50 dark:from-gray-700 dark:to-gray-800 p-6 border-b border-gray-100 dark:border-gray-700">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                          <Package className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                            Ordre d&apos;Achat #{order.id}
                          </h2>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Créé le {new Date(order.date_creation).toLocaleDateString("fr-FR", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(order.date_creation).toLocaleDateString("fr-FR")}</span>
                      </div>
                    </div>
                  </div>

                  {/* Products Table */}
                  {Array.isArray(order.produits) && order.produits.length > 0 ? (
                    <div className="p-6">
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                              <th className="text-left py-4 px-2 font-semibold text-gray-700 dark:text-gray-300 text-sm uppercase tracking-wider">Produit</th>
                              <th className="text-left py-4 px-2 font-semibold text-gray-700 dark:text-gray-300 text-sm uppercase tracking-wider hidden sm:table-cell">Référence</th>
                              <th className="text-center py-4 px-2 font-semibold text-gray-700 dark:text-gray-300 text-sm uppercase tracking-wider">Quantité</th>
                              <th className="text-right py-4 px-2 font-semibold text-gray-700 dark:text-gray-300 text-sm uppercase tracking-wider hidden md:table-cell">Prix Unit.</th>
                              <th className="text-right py-4 px-2 font-semibold text-gray-700 dark:text-gray-300 text-sm uppercase tracking-wider">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {order.produits.map((product) => (
                              <tr
                                key={product.id}
                                className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                              >
                                <td className="py-4 px-2">
                                  <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                                      <Package className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                      <div className="font-medium text-gray-900 dark:text-white">
                                        {product.nom}
                                      </div>
                                      <div className="text-sm text-gray-500 dark:text-gray-400 sm:hidden">
                                        Réf: {product.Référence}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-2 text-gray-700 dark:text-gray-300 hidden sm:table-cell">
                                  {product.Référence}
                                </td>
                                <td className="py-4 px-2 text-center">
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 dark:bg-blue-800/50 text-blue-800 dark:text-blue-200">
                                    {order.quantite} {order.quantite > 1 ? "Unités" : "Unité"}
                                  </span>
                                </td>
                                <td className="py-4 px-2 text-right text-gray-700 dark:text-gray-300 hidden md:table-cell">
                                  {parseFloat(product.prix_unitaire).toFixed(2)} MAD
                                </td>
                                <td className="py-4 px-2 text-right">
                                  <span className="font-bold text-lg text-gray-900 dark:text-white">
                                    {(order.quantite * parseFloat(product.prix_unitaire || 0)).toFixed(2)} MAD
                                  </span>
                                  <div className="text-sm text-gray-500 dark:text-gray-400 md:hidden">
                                    {parseFloat(product.prix_unitaire).toFixed(2)} MAD/unité
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      
                      {/* Order Total */}
                      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-center">
                          <span className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                            Total Ordre d&apos;Achat
                          </span>
                          <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                            {calculateOrderTotal(order.produits, order)} MAD
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center">
                      <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 dark:bg-blue-800/50 rounded-full flex items-center justify-center">
                        <Package className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                      </div>
                      <p className="text-gray-500 dark:text-gray-400">
                        Aucun produit dans cet ordre d&apos;achat
                      </p>
                    </div>
                  )}
                </Card>
              ))}

              {/* Grand Total Card */}
              <Card
                ref={totalCardRef}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 border-0 shadow-2xl rounded-2xl overflow-hidden transform hover:scale-105 transition-all duration-500"
              >
                <div className="p-8 text-center text-white">
                  <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                        <ShoppingCart className="w-8 h-8 text-white" />
                      </div>
                      <div className="text-left">
                        <h3 className="text-2xl font-bold">Montant Total</h3>
                        <p className="text-indigo-100">de la Commande</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-4xl font-bold">
                        {calculateGrandTotal()} MAD
                      </div>
                      <p className="text-indigo-200 text-sm">
                        {data.Ordre_achats?.length || 0} ordre{(data.Ordre_achats?.length || 0) > 1 ? 's' : ''} d&apos;achat
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-24 h-24 mx-auto mb-6 bg-blue-100 dark:bg-blue-800/50 rounded-full flex items-center justify-center">
                <ShoppingCart className="w-12 h-12 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Aucun ordre d&apos;achat
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                Cette commande ne contient aucun ordre d&apos;achat
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal show={showModal} onClose={() => setShowModal(false)} size="md" popup>
        <ModalHeader />
        <ModalBody>
          <div ref={modalRef} className="text-center p-6">
            <div className="w-16 h-16 mx-auto mb-6 bg-red-100 dark:bg-red-800/50 rounded-full flex items-center justify-center">
              <Trash2 className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="mb-6 text-xl font-semibold text-gray-700 dark:text-gray-300">
              Confirmer la suppression
            </h3>
            <p className="mb-8 text-gray-500 dark:text-gray-400">
              Êtes-vous sûr de vouloir supprimer la commande <br />
              <span className="font-semibold text-gray-700 dark:text-gray-300">
                #{data.nom_commande || data.id || "N/A"}
              </span> ?
            </p>
            <div className="flex justify-center gap-4">
              <Button
                className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                onClick={handleDelete}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Confirmer
              </Button>
              <Button
                color="gray"
                className="hover:shadow-lg transition-all duration-300 hover:scale-105"
                onClick={() => setShowModal(false)}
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

export default CommandeAchat;