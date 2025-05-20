"use client";

import axios from "axios";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Card, 
  Spinner, 
  Button, 
  Alert

} from 'flowbite-react';

import { HiPlus } from "react-icons/hi2";

import { 
  FaShoppingCart, 
  FaCalendarAlt, 
  FaStore, 
  FaExclamationCircle,
  FaBox,
  FaEye,
  FaMoneyBillWave
} from 'react-icons/fa';
import Navbar_Dashboard from "@/components/Navbar_Dashboard";
// Create a single Axios instance for your API
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api",
  withCredentials: false,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
  },
});

function CommandeAchats() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        const response = await api.get("/Commandes/", {
          headers: {
            ...api.defaults.headers.common,
            Authorization: token ? `Bearer ${token}` : "",
          },
        });
        setData(response.data);
      } catch (error) {
        setError(error);
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Get total value of a purchase order
  const calculateOrderTotal = (order) => {
    if (!order || !order.produits) return 0;
    
    return order.produits.reduce((total, product) => {
      return total + (parseFloat(product.prix_unitaire) * order.quantite);
    }, 0).toFixed(2);
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="xl" />
        <span className="ml-2 text-gray-700 dark:text-gray-300">Chargement des commandes...</span>
      </div>
    );
  }

  // Error handling
  if (error) {
    if (error.response && error.response.status === 401) {
      setTimeout(() => {
        router.push("/login");
      }, 2000);
      
      return (
        <Alert color="warning" icon={FaExclamationCircle}>
          <span className="font-medium">Non autorisé.</span> Redirection vers la page de connexion...
        </Alert>
      );
    } else {
      return (
        <Alert color="failure" icon={FaExclamationCircle}>
          <span className="font-medium">Erreur!</span> Impossible de charger les données: {error.message}
        </Alert>
      );
    }
  }

  // No data
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <Alert color="info" icon={FaShoppingCart}>
        <span className="font-medium">Information:</span> Aucune commande disponible
      </Alert>
    );
  }

  return (
    <>
    <div className="dark:bg-gray-900">
    <Navbar_Dashboard link="" logout="" />

    <div className="container mx-auto px-4 py-8 bg-dark-800">
     
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
<h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center">
          <FaShoppingCart className="mr-2" />
          Commandes d&apos;Achats
        </h1>
        <div className="flex space-x-2">
        <Button onClick={()=>router.push("/AchatsCommandes/create")}>
          <HiPlus className="mx-2" />
    
         Ajouter Commande d&apos;achat
        </Button>
              </div>
            </div>


      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map(commande => {
          return (
            <Card key={commande.id} className="hover:shadow-lg transition-shadow duration-300 border border-gray-200 dark:border-gray-700">
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 dark:text-gray-400">Commande #{commande.id}</span>
                <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">{commande.nom_commande}</h2>
              </div>
              
              <div className="mt-4 space-y-3">
                <div className="flex items-center">
                  <FaStore className="w-4 h-4 text-gray-500 dark:text-gray-400 mr-2" />
                  <p className="text-gray-700 dark:text-gray-300">
                    {commande.Fournisseur?.société || "Fournisseur non spécifié"}
                  </p>
                </div>
                
                <div className="flex items-center">
                  <FaCalendarAlt className="w-4 h-4 text-gray-500 dark:text-gray-400 mr-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {new Date(commande.date_creation).toLocaleDateString('fr-FR')}
                  </p>
                </div>

                <div className="flex items-center">
                  <FaBox className="w-4 h-4 text-gray-500 dark:text-gray-400 mr-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {commande.Ordre_achats.length} ordre{commande.Ordre_achats.length !== 1 ? 's' : ''} d&apos;achat
                  </p>
                </div>

                {commande.Ordre_achats.length > 0 && (
                  <div className="flex items-center">
                    <FaMoneyBillWave className="w-4 h-4 text-gray-500 dark:text-gray-400 mr-2" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Total estimé: {commande.Ordre_achats.reduce((acc, order) => {
                        return acc + parseFloat(calculateOrderTotal(order));
                      }, 0).toFixed(2)} Dh
                    </p>
                  </div>
                )}
                
                <div className="mt-4">
                  <Button 
                    size="sm" 
                    color="light" 
                    className="w-full flex items-center justify-center"
                    onClick={() => router.push(`/AchatsCommandes/${commande.id}`)}
                  >
                    <FaEye className="mr-2" />
                    Voir les détails
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
    </div>
    </>
  );
}

export default CommandeAchats;