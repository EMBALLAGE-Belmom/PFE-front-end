'use client';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Card, Spinner, Button } from 'flowbite-react';
import { HiOutlineDocumentText, HiPlus, HiSearch, HiFilter } from 'react-icons/hi';
import { FaShoppingCart, FaCalendarAlt, FaEye } from 'react-icons/fa';
import { ShoppingBag, TrendingUp, Calendar, ArrowLeft, Plus, Search, Filter } from 'lucide-react';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { useRouter } from 'next/navigation';
import { logout } from '@/app/lib/api';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Create Axios instance with default configuration
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    ...(process.env.NODE_ENV !== 'production' && { 'ngrok-skip-browser-warning': 'true' }),
  },
});

export default function CommandesVentes() {
  const [commandes, setCommandes] = useState([]);
  const [filteredCommandes, setFilteredCommandes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const router = useRouter();
  
  // Refs for animations
  const containerRef = useRef(null);
  const headerRef = useRef(null);
  const statsRef = useRef(null);
  const cardsRef = useRef(null);
  const searchRef = useRef(null);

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
          throw new Error('Aucun jeton d\'authentification trouvé');
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    return () => {
      api.interceptors.request.eject(requestInterceptor);
    };
  }, []);

  // Fetch all Commande_Vente records
  useEffect(() => {
    const fetchCommandes = async () => {
      try {
        setLoading(true);
        const response = await api.get('/CommandesV/');
        setCommandes(response.data);
        setFilteredCommandes(response.data);
      } catch (err) {
        if (err.response?.status === 401) {
          setError('Non autorisé : Veuillez vous connecter ou actualiser votre jeton');
          setTimeout(() => {
            router.push('/login');
          }, 4000);
        } else {
          setError('Échec de la récupération des commandes : ' + (err.response?.data?.detail || err.message));
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCommandes();
  }, [router]);

  // Search functionality
  useEffect(() => {
    const filtered = commandes.filter(commande =>
      commande.nom_commande.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCommandes(filtered);
  }, [searchTerm, commandes]);

  // GSAP Animations - Trigger only once
  useEffect(() => {
    if (!loading && containerRef.current && commandes.length > 0) {
      const tl = gsap.timeline();
      
      // Header animation
      tl.fromTo(headerRef.current, 
        { y: -50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }
      );

      // Stats animation
      tl.fromTo(statsRef.current?.children || [], 
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out" },
        "-=0.4"
      );

      // Search bar animation
      tl.fromTo(searchRef.current,
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.7)" },
        "-=0.3"
      );

      // Cards animation - only on initial load
      if (cardsRef.current?.children) {
        tl.fromTo(cardsRef.current.children,
          { y: 50, opacity: 0, scale: 0.9 },
          { 
            y: 0, 
            opacity: 1, 
            scale: 1, 
            duration: 0.6, 
            stagger: 0.1, 
            ease: "power2.out" 
          },
          "-=0.2"
        );
      }
    }
  }, [loading]); // Remove filteredCommandes dependency to prevent re-triggering

  // Hover animations for cards
  const handleCardHover = (e) => {
    gsap.to(e.currentTarget, {
      y: -8,
      scale: 1.02,
      duration: 0.3,
      ease: "power2.out"
    });
  };

  const handleCardLeave = (e) => {
    gsap.to(e.currentTarget, {
      y: 0,
      scale: 1,
      duration: 0.3,
      ease: "power2.out"
    });
  };

  // Click animation for cards
  const handleCardClick = (e) => {
    gsap.to(e.currentTarget, {
      scale: 0.95,
      duration: 0.1,
      ease: "power2.out",
      yoyo: true,
      repeat: 1
    });
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Get stats
  const getStats = () => {
    const today = new Date();
    const thisMonth = commandes.filter(c => {
      const date = new Date(c.date_creation);
      return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
    });
    
    return {
      total: commandes.length,
      thisMonth: thisMonth.length,
      recent: commandes.filter(c => {
        const date = new Date(c.date_creation);
        const diffTime = Math.abs(today - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 7;
      }).length
    };
  };

  const stats = getStats();

  return (
    <div 
      ref={containerRef}
      className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950 transition-all duration-500"
    >
      <Navbar_Dashboard link="" logout={handleLogout} />
      
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Back Button with enhanced styling */}
        <button
          className="group mb-6 px-4 py-2.5 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 rounded-xl flex items-center hover:bg-white dark:hover:bg-gray-800 hover:shadow-lg transition-all duration-300 hover:scale-105"
          onClick={() => router.push("/dashboard")}
        >
          <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
          <span className="font-medium">Retour</span>
        </button>

        {/* Header Section */}
        <div ref={headerRef} className="mb-8">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent flex items-center">
                <ShoppingBag className="mr-3 h-10 w-10 text-blue-600" />
                Commandes de ventes
              </h1>
              <p className="text-gray-600 dark:text-gray-300 text-lg">
                Gérez et suivez toutes vos commandes de vente
              </p>
            </div>
            
            <Button 
              className="group bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 border-0 shadow-lg hover:shadow-xl transition-all duration-300"
              onClick={() => router.push("/CommandesVentes/create")}
            >
              <Plus className="mr-2 h-4 w-4 group-hover:rotate-90 transition-transform duration-300" />
              Nouvelle commande
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div ref={statsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total des commandes</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                <ShoppingBag className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Ce mois</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.thisMonth}</p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Cette semaine</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.recent}</p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div ref={searchRef} className="mb-8">
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className={`h-5 w-5 transition-colors duration-300 ${
                isSearchFocused ? 'text-blue-500' : 'text-gray-400'
              }`} />
            </div>
            <input
              type="text"
              placeholder="Rechercher une commande..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              className="w-full pl-10 pr-4 py-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-4 mb-6 text-sm text-red-800 rounded-xl bg-red-50/80 dark:bg-red-900/20 backdrop-blur-sm border border-red-200 dark:border-red-800 shadow-lg">
            <span className="font-medium">Erreur !</span> {error}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="flex justify-center items-center p-12">
            <div className="relative">
              <Spinner size="xl" className="text-blue-600" />
              <div className="absolute inset-0 animate-ping rounded-full bg-blue-400 opacity-20"></div>
            </div>
            <span className="ml-4 text-lg text-gray-900 dark:text-white font-medium">
              Chargement des commandes...
            </span>
          </div>
        ) : (
          /* Commands Grid */
          <div ref={cardsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCommandes.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-xl text-gray-500 dark:text-gray-400 font-medium">
                  {searchTerm ? 'Aucune commande trouvée pour votre recherche' : 'Aucune commande de vente trouvée'}
                </p>
                <p className="text-gray-400 dark:text-gray-500 mt-2">
                  {!searchTerm && 'Commencez par créer votre première commande'}
                </p>
              </div>
            ) : (
              filteredCommandes.map((commande, index) => (
                <Link href={`/CommandesVentes/${commande.id}`} key={commande.id}>
                  <Card 
                    className="group relative overflow-hidden bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-shadow duration-500 cursor-pointer h-full"
                    onMouseEnter={handleCardHover}
                    onMouseLeave={handleCardLeave}
                    onClick={handleCardClick}
                  >
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    
                    {/* Card content */}
                    <div className="relative p-6 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="p-3 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-xl group-hover:scale-110 transition-transform duration-300">
                          <HiOutlineDocumentText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <FaEye className="h-4 w-4 text-gray-400" />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300 line-clamp-2">
                          {commande.nom_commande}
                        </h3>
                        
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                          <FaCalendarAlt className="h-3 w-3 mr-2" />
                          {formatDate(commande.date_creation)}
                        </div>
                      </div>
                    </div>

                    {/* Hover effect border */}
                    <div className="absolute inset-0 border-2 border-transparent group-hover:border-blue-500/30 rounded-lg transition-colors duration-300"></div>
                  </Card>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}