"use client";

import axios from "axios";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { 
  Card, 
  Spinner, 
  Button, 
  Alert,
  Badge
} from 'flowbite-react';

import { 
  Plus,
  ShoppingCart,
  Calendar,
  Store,
  AlertCircle,
  Package,
  Eye,
  DollarSign,
  ArrowLeft,
  TrendingUp,
  Search
} from "lucide-react";

import Navbar_Dashboard from "@/components/Navbar_Dashboard";

// Register GSAP plugins (ScrollTrigger removed as it's unused)
gsap.registerPlugin();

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
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const router = useRouter();
  
  // Refs for animations
  const containerRef = useRef(null);
  const headerRef = useRef(null);
  const cardsRef = useRef(new Map()); // Use Map for better reference management
  const statsRef = useRef(null);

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
        setFilteredData(response.data);
      } catch (error) {
        setError(error);
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Filter data based on search term
  useEffect(() => {
    if (!data) return;
    
    const filtered = data.filter(commande =>
      commande.nom_commande.toLowerCase().includes(searchTerm.toLowerCase()) ||
      commande.Fournisseur?.société?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredData(filtered);
  }, [searchTerm, data]);

  // GSAP Animations
  useEffect(() => {
    if (!loading && !error && data) {
      const ctx = gsap.context(() => {
        // Initialize elements
        gsap.set(headerRef.current, { opacity: 1 });
        gsap.set(statsRef.current?.children || [], { opacity: 1 });
        
        // Batch set initial state for cards
        gsap.set(Array.from(cardsRef.current.values()), { 
          opacity: 1,
          y: 20 // Optional: slight offset for entrance animation if desired
        });

      }, containerRef);

      return () => ctx.revert();
    }
  }, [loading, error, data]);

  // Interactive card animations
  const handleCardHover = (cardElement, isEntering) => {
    if (!cardElement) return;
    
    gsap.to(cardElement, {
      scale: isEntering ? 1.05 : 1,
      y: isEntering ? -10 : 0,
      rotationY: isEntering ? 5 : 0,
      rotationX: isEntering ? 2 : 0,
      duration: 0.4,
      ease: "power2.out",
      transformOrigin: "50% 50%" // More dynamic transform origin
    });

    // Animate card shadow and glow effect
    const cardInner = cardElement.querySelector('.card-inner');
    if (cardInner) {
      gsap.to(cardInner, {
        boxShadow: isEntering 
          ? "0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 30px rgba(59, 130, 246, 0.3)"
          : "0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
        duration: 0.4,
        ease: "power2.out"
      });
    }

    // Animate content sections with stagger
    const contentSections = cardElement.querySelectorAll('.content-section');
    gsap.to(contentSections, {
      x: isEntering ? 5 : 0,
      backgroundColor: isEntering 
        ? gsap.utils.mapRange(0, contentSections.length, 
            'rgba(59, 130, 246, 0.1)', 
            'rgba(156, 163, 175, 0.1)'
          )
        : 'rgba(156, 163, 175, 0.05)',
      duration: 0.3,
      stagger: 0.05,
      ease: "power2.out"
    });
  };

  const handleCardClick = (cardElement, commandeId) => {
    if (!cardElement) return;
    
    // Click animation sequence
    const tl = gsap.timeline({
      onComplete: () => {
        router.push(`/AchatsCommandes/${commandeId}`);
      }
    });
    
    // Pulse effect
    tl.to(cardElement, {
      scale: 0.95,
      duration: 0.1,
      ease: "power2.out"
    })
    .to(cardElement, {
      scale: 1.02,
      duration: 0.15,
      ease: "back.out(2)"
    })
    .to(cardElement, {
      scale: 1,
      duration: 0.1,
      ease: "power2.out"
    });

    // Ripple effect
    const ripple = document.createElement('div');
    ripple.className = 'absolute inset-0 bg-blue-400 opacity-20 rounded-2xl animate-ping pointer-events-none';
    cardElement.appendChild(ripple);
    
    setTimeout(() => {
      ripple.remove();
    }, 300);
  };

  // Get total value of a purchase order
  const calculateOrderTotal = (order) => {
    if (!order || !order.produits) return 0;
    
    return order.produits.reduce((total, product) => {
      return total + (parseFloat(product.prix_unitaire) * order.quantite);
    }, 0).toFixed(2);
  };

  // Calculate stats
  const getStats = () => {
    if (!data || data.length === 0) return { total: 0, totalValue: 0, avgValue: 0 };
    
    const totalValue = data.reduce((acc, commande) => {
      return acc + commande.Ordre_achats.reduce((orderAcc, order) => {
        return orderAcc + parseFloat(calculateOrderTotal(order));
      }, 0);
    }, 0);

    return {
      total: data.length,
      totalValue: totalValue.toFixed(2),
      avgValue: (totalValue / data.length).toFixed(2)
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="relative">
              <Spinner size="xl" className="w-16 h-16" />
              <div className="absolute inset-0 w-16 h-16 border-4 border-blue-200 dark:border-blue-800 rounded-full animate-pulse"></div>
            </div>
            <div className="mt-6 space-y-2">
              <p className="text-xl font-semibold text-gray-700 dark:text-gray-300">
                Chargement des commandes...
              </p>
              <div className="flex items-center justify-center space-x-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>
          </div>
        </div>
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
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 dark:from-red-900 dark:to-orange-900 flex items-center justify-center p-4">
          <Alert color="warning" icon={AlertCircle} className="max-w-md animate-pulse">
            <span className="font-medium">Non autorisé.</span> Redirection vers la page de connexion...
          </Alert>
        </div>
      );
    } else {
      return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 dark:from-red-900 dark:to-orange-900 flex items-center justify-center p-4">
          <Alert color="failure" icon={AlertCircle} className="max-w-md">
            <span className="font-medium">Erreur!</span> Impossible de charger les données: {error.message}
          </Alert>
        </div>
      );
    }
  }

  // No data
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
        <Navbar_Dashboard link="" logout="" />
        <div className="flex items-center justify-center h-[calc(100vh-80px)] p-4">
          <div className="text-center max-w-md">
            <div className="mb-6">
              <ShoppingCart className="w-24 h-24 mx-auto text-blue-300 dark:text-blue-600" />
            </div>
            <Alert color="info" icon={ShoppingCart} className="border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <span className="font-medium">Information:</span> Aucune commande disponible
            </Alert>
            <Button 
              className="mt-4" 
              onClick={() => router.push("/AchatsCommandes/create")}
            >
              <Plus className="mr-2 w-4 h-4" />
              Créer votre première commande
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const stats = getStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900" ref={containerRef}>
      <Navbar_Dashboard link="" logout="" />

      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <button
          className="group mb-6 px-4 py-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm text-gray-700 dark:text-gray-200 rounded-xl flex items-center hover:bg-white dark:hover:bg-gray-800 transition-all duration-300 shadow-lg hover:shadow-xl border border-white/20 dark:border-gray-700/20"
          onClick={() => router.push("/dashboard")}
        >
          <ArrowLeft className="h-5 w-5 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
          <span className="font-medium">Retour au tableau de bord</span>
        </button>

        {/* Header Section */}
        <div ref={headerRef} className="mb-8">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent flex items-center mb-2">
                <ShoppingCart className="mr-3 text-blue-600 dark:text-blue-400" />
                Commandes d&apos;Achats
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Gérez et suivez toutes vos commandes d&apos;achat
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Rechercher une commande..."
                  className="pl-10 pr-4 py-2 w-full sm:w-64 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-700/20 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <Button 
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                onClick={() => router.push("/AchatsCommandes/create")}
              >
                <Plus className="mr-2 w-5 h-5" />
                Nouvelle Commande
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div ref={statsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 dark:border-gray-700/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Commandes</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                <ShoppingCart className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 dark:border-gray-700/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Valeur Totale</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalValue} Dh</p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl">
                <DollarSign className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 dark:border-gray-700/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Valeur Moyenne</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.avgValue} Dh</p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
                <TrendingUp className="w-8 h-8 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredData.map((commande) => {
            const orderTotal = commande.Ordre_achats.reduce((acc, order) => {
              return acc + parseFloat(calculateOrderTotal(order));
            }, 0);

            return (
              <div
                key={commande.id}
                ref={el => {
                  if (el) {
                    cardsRef.current.set(commande.id, el);
                  } else {
                    cardsRef.current.delete(commande.id);
                  }
                }}
                className="group cursor-pointer"
                onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
                onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
                onClick={(e) => handleCardClick(e.currentTarget, commande.id)}
              >
                <Card className="card-inner h-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-700/20 shadow-lg transition-all duration-300 overflow-hidden relative">
                  {/* Card Header */}
                  <div className="relative">
                    <div className="absolute top-4 right-4 z-10">
                      <Badge color="blue" className="text-xs">
                        #{commande.id}
                      </Badge>
                    </div>
                    <div className="pt-2">
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1 pr-16">
                        {commande.nom_commande}
                      </h2>
                      <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-300"></div>
                    </div>
                  </div>
                  
                  {/* Card Content */}
                  <div className="mt-6 space-y-4 flex-1">
                    <div className="content-section supplier flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg transition-all duration-300">
                      <Store className="w-5 h-5 text-blue-500 mr-3 flex-shrink-0 transition-colors duration-300" />
                      <p className="text-gray-700 dark:text-gray-300 font-medium truncate">
                        {commande.Fournisseur?.société || "Fournisseur non spécifié"}
                      </p>
                    </div>
                    
                    <div className="content-section date flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg transition-all duration-300">
                      <Calendar className="w-5 h-5 text-indigo-500 mr-3 flex-shrink-0 transition-colors duration-300" />
                      <p className="text-gray-600 dark:text-gray-400">
                        {new Date(commande.date_creation).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </p>
                    </div>

                    <div className="content-section orders flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg transition-all duration-300">
                      <Package className="w-5 h-5 text-green-500 mr-3 flex-shrink-0 transition-colors duration-300" />
                      <p className="text-gray-600 dark:text-gray-400">
                        {commande.Ordre_achats.length} ordre{commande.Ordre_achats.length !== 1 ? 's' : ''} d&apos;achat
                      </p>
                    </div>

                    {orderTotal > 0 && (
                      <div className="content-section total flex items-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg border border-green-200 dark:border-green-800 transition-all duration-300">
                        <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400 mr-3 flex-shrink-0 transition-colors duration-300" />
                        <div>
                          <p className="text-sm text-green-600 dark:text-green-400 font-medium">Total estimé</p>
                          <p className="text-lg font-bold text-green-700 dark:text-green-300">
                            {orderTotal.toFixed(2)} Dh
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Card Action */}
                  <div className="mt-6">
                    <div className="w-full p-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center justify-center font-medium transition-all duration-300 hover:from-blue-600 hover:to-indigo-600">
                      <Eye className="mr-2 w-4 h-4" />
                      Voir les détails
                    </div>
                  </div>
                </Card>
              </div>
            );
          })}
        </div>

        {/* No Results Message */}
        {filteredData.length === 0 && data.length > 0 && (
          <div className="text-center py-12">
            <Search className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
              Aucun résultat trouvé
            </h3>
            <p className="text-gray-500 dark:text-gray-500">
              Essayez de modifier vos critères de recherche
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default CommandeAchats;