"use client";

import axios from "axios";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button, Card, Modal, Spinner,ModalHeader,ModalBody } from "flowbite-react";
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
  baseURL: process.env.NEXT_PUBLIC_API_URL || "https://exotic-collie-alive.ngrok-free.app/api",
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
      <div className="flex justify-center items-center h-screen bg-gray-100 dark:bg-gray-900">
        <Spinner size="xl" className="text-blue-600 dark:text-blue-400" />
        <span className="ml-2 text-sm sm:text-lg font-medium text-gray-700 dark:text-gray-300">
          Chargement...
        </span>
      </div>
    );
  }

  if (error) {
    if (error.response?.status === 401) {
      router.push("/login");
      return (
        <div className="p-4 mx-auto w-full sm:max-w-lg bg-yellow-100 dark:bg-yellow-900/80 text-yellow-800 dark:text-yellow-200 rounded-lg shadow-md">
          Non autorisé. Redirection vers la page de connexion...
        </div>
      );
    }
    return (
      <div className="p-4 mx-auto w-full sm:max-w-lg bg-red-100 dark:bg-red-900/80 text-red-800 dark:text-red-200 rounded-lg shadow-md">
        Erreur ! Impossible de charger les données : {error.message}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-4 mx-auto w-full sm:max-w-lg bg-blue-100 dark:bg-blue-900/80 text-blue-800 dark:text-blue-200 rounded-lg shadow-md">
        Aucune donnée de commande disponible
      </div>
    );
  }

  return (
    <div className=" bg-gray-100 dark:bg-gray-900 min-h-screen">
      <Navbar_Dashboard link="" logout="" />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="max-w-5xl mx-auto">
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

          <div className="mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-100">
                Détails de la Commande
              </h1>
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  color="blue"
                  onClick={() => router.push(`/AchatsCommandes/modify/${id}`)}
                >
                  Modifier
                </Button>
                <Button
                  size="sm"
                  color="failure"
                  onClick={openDeleteModal}
                >
                  Supprimer
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
              <span className="px-2 sm:px-3 py-1 sm:py-1.5 bg-blue-100 dark:bg-blue-800/80 text-blue-800 dark:text-blue-200 rounded-full text-xs sm:text-sm font-medium">
                Commande #{data.nom_commande || data.id || "N/A"}
              </span>
              {data.Fournisseur?.société && (
                <span className="px-2 sm:px-3 py-1 sm:py-1.5 bg-green-100 dark:bg-green-800/80 text-green-800 dark:text-green-200 rounded-full text-xs sm:text-sm font-medium">
                  {data.Fournisseur.société}
                </span>
              )}
            </div>
          </div>

          {Array.isArray(data.Ordre_achats) && data.Ordre_achats.length > 0 ? (
            <div className="space-y-6 sm:space-y-8">
              {data.Ordre_achats.map((order) => (
                <Card
                  key={order.id}
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md p-4 sm:p-6"
                >
                  <div className="border-b border-gray-200 dark:border-gray-700 pb-3 sm:pb-4 mb-3 sm:mb-4">
                    <div className="flex items-center">
                      <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-100">
                        Ordre d'Achat #{order.id}
                      </h2>
                      <span className="ml-2 sm:ml-3 px-2 py-1 bg-purple-100 dark:bg-purple-800/80 text-purple-800 dark:text-purple-200 rounded-full text-xs font-medium">
                        {new Date(order.date_creation).toLocaleDateString("fr-FR", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  {Array.isArray(order.produits) && order.produits.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-gray-800 dark:text-gray-200">
                        <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hidden sm:table-header-group">
                          <tr>
                            <th className="px-3 sm:px-6 py-2 sm:py-3 font-semibold">Produit</th>
                            <th className="px-3 sm:px-6 py-2 sm:py-3 font-semibold">Référence</th>
                            <th className="px-3 sm:px-6 py-2 sm:py-3 font-semibold">Quantité</th>
                            <th className="px-3 sm:px-6 py-2 sm:py-3 font-semibold">Prix Unitaire</th>
                            <th className="px-3 sm:px-6 py-2 sm:py-3 font-semibold">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {order.produits.map((product) => (
                            <tr
                              key={product.id}
                              className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 flex flex-col sm:table-row"
                            >
                              <td className="px-3 sm:px-6 py-2 sm:py-4 font-medium text-gray-900 dark:text-gray-100 sm:table-cell">
                                <span className="sm:hidden font-semibold">Produit : </span>
                                {product.nom}
                              </td>
                              <td className="px-3 sm:px-6 py-2 sm:py-4 text-gray-700 dark:text-gray-300 sm:table-cell">
                                <span className="sm:hidden font-semibold">Référence : </span>
                                {product.Référence}
                              </td>
                              <td className="px-3 sm:px-6 py-2 sm:py-4 text-gray-700 dark:text-gray-300 sm:table-cell">
                                <span className="sm:hidden font-semibold">Quantité : </span>
                                {order.quantite} Unité{order.quantite > 1 ? "s" : ""}
                              </td>
                              <td className="px-3 sm:px-6 py-2 sm:py-4 text-gray-700 dark:text-gray-300 sm:table-cell">
                                <span className="sm:hidden font-semibold">Prix Unitaire : </span>
                                {parseFloat(product.prix_unitaire).toFixed(2)} MAD
                              </td>
                              <td className="px-3 sm:px-6 py-2 sm:py-4 font-medium text-gray-900 dark:text-gray-100 sm:table-cell">
                                <span className="sm:hidden font-semibold">Total : </span>
                                {(order.quantite * parseFloat(product.prix_unitaire || 0)).toFixed(2)} MAD
                              </td>
                            </tr>
                          ))}
                          <tr className="bg-gray-50 dark:bg-gray-700 flex flex-col sm:table-row">
                            <td
                              colSpan={4}
                              className="px-3 sm:px-6 py-2 sm:py-4 text-right font-semibold text-gray-800 dark:text-gray-100 sm:table-cell"
                            >
                              Total Ordre d'Achat
                            </td>
                            <td className="px-3 sm:px-6 py-2 sm:py-4 font-bold text-blue-600 dark:text-blue-400 sm:table-cell">
                              {calculateOrderTotal(order.produits, order)} MAD
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-3 sm:p-4 bg-blue-100 dark:bg-blue-900/80 text-blue-800 dark:text-blue-200 rounded-lg text-sm sm:text-base">
                      Aucun produit dans cet ordre d'achat
                    </div>
                  )}
                </Card>
              ))}

              <Card className="mt-6 sm:mt-8 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-2">
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-100">
                    Montant Total de la Commande
                  </h3>
                  <div className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {calculateGrandTotal()} MAD
                  </div>
                </div>
              </Card>
            </div>
          ) : (
            <div className="p-3 sm:p-4 bg-blue-100 dark:bg-blue-900/80 text-blue-800 dark:text-blue-200 rounded-lg shadow-md text-sm sm:text-base">
              Aucun ordre d'achat dans cette commande
            </div>
          )}
        </div>
      </div>

      <Modal show={showModal} onClose={() => setShowModal(false)} size="md" popup>
        <ModalHeader />
        <ModalBody>
          <div className="text-center">
            <h3 className="mb-5 text-lg font-normal text-gray-500 dark:text-gray-400">
              Êtes-vous sûr de vouloir supprimer la commande #{data.nom_commande || data.id || "N/A"} ?
            </h3>
            <div className="flex justify-center gap-4">
              <Button color="failure" onClick={handleDelete}>
                Confirmer
              </Button>
              <Button color="gray" onClick={() => setShowModal(false)}>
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
