'use client';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Card, Button, Label, Modal, Spinner, Badge, TextInput } from 'flowbite-react';
import { HiPencil, HiTrash, HiPlus, HiSearch, HiUser, HiOfficeBuilding, HiPhone, HiMail, HiLocationMarker, HiEye, HiRefresh } from 'react-icons/hi';
import { ArrowLeft, Users, Building2, Sparkles, Zap, TrendingUp } from 'lucide-react';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { useRouter } from 'next/navigation';
import { logout } from '@/app/lib/api';
import Image from 'next/image';
import { ModalBody, ModalFooter, ModalHeader } from 'flowbite-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// Axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api',
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    ...(process.env.NODE_ENV !== 'production' && { 'ngrok-skip-browser-warning': 'true' }),
  },
});

export default function ClientsPage() {
  // States
  const [clients, setClients] = useState([]);
  const [operateurs, setOperateurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [activeTab, setActiveTab] = useState('clients');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteType, setDeleteType] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Refs for animations
  const headerRef = useRef(null);
  const statsRef = useRef(null);
  const cardsRef = useRef(null);
  const tabsRef = useRef(null);
  const searchRef = useRef(null);
  const notificationsRef = useRef(null); // Ref for notifications

  const router = useRouter();

  // Get auth token
  const getAuthToken = () => {
    const token = localStorage.getItem('accessToken') || '';
    return token;
  };

  // Initial page load animations
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(headerRef.current, { y: -50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 })
        .fromTo(statsRef.current?.children || [], { y: 30, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.1, ease: "back.out(1.7)" }, "-=0.4")
        .fromTo(searchRef.current, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "power2.out" }, "-=0.3")
        .fromTo(tabsRef.current?.children || [], { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.1, ease: "power2.out" }, "-=0.2");
    }
  }, []);

  // Cards animation when data loads or tab changes
  useEffect(() => {
    if (!loading && cardsRef.current && typeof window !== 'undefined') {
      gsap.fromTo(cardsRef.current.children,
        { y: 50, opacity: 0, scale: 0.8 },
        { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.1, ease: "back.out(1.4)" }
      );
    }
  }, [loading, clients, operateurs, activeTab]);

  // Notification animations
  useEffect(() => {
    if (error && notificationsRef.current) {
      gsap.fromTo(notificationsRef.current, { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
      const timer = setTimeout(() => {
        gsap.to(notificationsRef.current, { opacity: 0, y: -20, duration: 0.5, ease: "power2.in", onComplete: () => setError(null) });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    if (success && notificationsRef.current) {
      gsap.fromTo(notificationsRef.current, { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
      const timer = setTimeout(() => {
        gsap.to(notificationsRef.current, { opacity: 0, y: -20, duration: 0.5, ease: "power2.in", onComplete: () => setSuccess(null) });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);


  // Fetch clients and operators
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const clientsResponse = await api.get('/clients/', {
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        });
        setClients(clientsResponse.data);

        const operateursResponse = await api.get('/clients/opérateurs/', {
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        });
        setOperateurs(operateursResponse.data);

      } catch (err) {
        console.error('Fetch Error:', {
          message: err.message,
          status: err.response?.status,
          data: err.response?.data,
        });

        if (err.response?.status === 401) {
          setError('Non autorisé : Veuillez vous connecter');
          setTimeout(() => router.push('/login'), 2000);
        } else {
          setError('Échec de la récupération des données : ' + (err.response?.data?.detail || err.message));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  // Refresh data function
  const refreshData = async () => {
    setIsRefreshing(true);
    try {
      const clientsResponse = await api.get('/clients/', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      setClients(clientsResponse.data);

      const operateursResponse = await api.get('/clients/opérateurs/', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      setOperateurs(operateursResponse.data);

      setSuccess('Données actualisées avec succès !');
    } catch (err) {
      setError('Erreur lors de l\'actualisation des données');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Handle client details view
  const viewClientDetails = (clientId) => {
    router.push(`/Clients/${clientId}`);
  };

  // Handle client edit
  const editClient = (clientId) => {
    router.push(`/Clients/modify/${clientId}`);
  };

  // Handle client delete initiation
  const initiateDeleteClient = (client) => {
    setSelectedClient(client);
    setDeleteType('client');
    setDeleteId(client.id);
    setShowDeleteModal(true);
  };

  // Handle operator delete initiation
  const initiateDeleteOperator = (operatorId) => {
    setDeleteType('operator');
    setDeleteId(operatorId);
    setShowDeleteModal(true);
  };

  // Handle delete confirmation
  const handleDelete = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = getAuthToken();
      if (!token) throw new Error('No authentication token found');

      if (deleteType === 'client') {
        await api.delete(`/clients/client/${deleteId}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setClients(clients.filter(client => client.id !== deleteId));
        setSuccess('Client supprimé avec succès !');
      } else if (deleteType === 'operator') {
        await api.delete(`/operateurs/${deleteId}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setOperateurs(operateurs.filter(op => op.id !== deleteId));
        setSuccess('Opérateur supprimé avec succès !');
      }

      setShowDeleteModal(false);
    } catch (err) {
      let errorMessage = 'Échec de la suppression';
      if (err.response) {
        if (err.response.status === 401) {
          errorMessage = 'Non autorisé : Veuillez vous connecter';
          setTimeout(() => router.push('/login'), 2000);
        } else {
          errorMessage = err.response.data?.detail || err.message;
        }
      } else {
        errorMessage = err.message;
      }
      setError(errorMessage);
      console.error('Delete Error:', {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      setShowDeleteModal(false);
    } finally {
      setLoading(false);
    }
  };

  // Handle logout
  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Tab switching with animation
  const handleTabSwitch = (tab) => {
    if (tab !== activeTab && typeof window !== 'undefined') {
      gsap.to(cardsRef.current?.children || [], {
        y: -20,
        opacity: 0,
        duration: 0.3,
        stagger: 0.05,
        ease: "power2.in",
        onComplete: () => {
          setActiveTab(tab);
        }
      });
    }
  };

  // Filter clients based on search term
  const filteredClients = clients.filter(client =>
    client.société.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter operators based on search term
  const filteredOperateurs = operateurs.filter(op =>
    `${op.prenom} ${op.nom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    op.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (op.client_societe && op.client_societe.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Stats calculations
  const totalOperators = operateurs.length;
  const totalClients = clients.length;
  const avgOperatorsPerClient = totalClients > 0 ? (totalOperators / totalClients).toFixed(1) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950 transition-all duration-500 font-sans">
      <Navbar_Dashboard link="" logout={handleLogout} />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Back Button */}
        <button
          ref={headerRef}
          className="mb-6 group px-4 py-2.5 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 rounded-xl flex items-center hover:bg-white dark:hover:bg-gray-800 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
          onClick={() => router.push("/dashboard")}
        >
          <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
          <span>Retour au Dashboard</span>
        </button>

        {/* Header Section with Gradient */}
        <div className="mb-8 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10 rounded-3xl blur-3xl animate-pulse-fade"></div>
          <div className="relative bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-white/20 dark:border-gray-700/20 shadow-xl">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-3 leading-tight">
                  Gestion Clients & Opérateurs
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  Gérez efficacement vos clients et leurs opérateurs associés
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  color="blue"
                  onClick={() => router.push('/Clients/create')}
                  className="group hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-blue-500/25 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                >
                  <HiPlus className="mr-2 h-5 w-5 group-hover:rotate-90 transition-transform duration-300" />
                  Nouveau Client
                </Button>

                <Button
                  color="light"
                  onClick={refreshData}
                  disabled={isRefreshing}
                  className="group hover:scale-105 transition-all duration-300 shadow-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                >
                  <HiRefresh className={`mr-2 h-5 w-5 transition-transform duration-300 ${isRefreshing ? 'animate-spin-slow' : 'group-hover:rotate-180'}`} />
                  Actualiser
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div ref={statsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="group bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white hover:shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 hover:scale-105 cursor-pointer transform origin-bottom">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Clients</p>
                <p className="text-3xl font-bold">{totalClients}</p>
              </div>
              <Building2 className="h-12 w-12 text-blue-200 opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-transform duration-300" />
            </div>
            <div className="flex items-center mt-4 text-blue-100">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span className="text-sm">Clients actifs</span>
            </div>
          </div>

          <div className="group bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-6 text-white hover:shadow-2xl hover:shadow-emerald-500/25 transition-all duration-300 hover:scale-105 cursor-pointer transform origin-bottom">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm font-medium">Total Opérateurs</p>
                <p className="text-3xl font-bold">{totalOperators}</p>
              </div>
              <Users className="h-12 w-12 text-emerald-200 opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-transform duration-300" />
            </div>
            <div className="flex items-center mt-4 text-emerald-100">
              <Zap className="h-4 w-4 mr-1" />
              <span className="text-sm">Opérateurs actifs</span>
            </div>
          </div>

          <div className="group bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white hover:shadow-2xl hover:shadow-purple-500/25 transition-all duration-300 hover:scale-105 cursor-pointer transform origin-bottom">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Moyenne/Client</p>
                <p className="text-3xl font-bold">{avgOperatorsPerClient}</p>
              </div>
              <Sparkles className="h-12 w-12 text-purple-200 opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-transform duration-300" />
            </div>
            <div className="flex items-center mt-4 text-purple-100">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span className="text-sm">Opérateurs/client</span>
            </div>
          </div>
        </div>

        {/* Notifications */}
        {error && (
          <div ref={notificationsRef} className="p-4 mb-6 text-sm text-red-800 rounded-xl bg-red-50 dark:bg-red-900/20 dark:text-red-400 border border-red-200 dark:border-red-800 shadow-lg animate-fade-in-down">
            <div className="flex items-center">
              <div className="w-2.5 h-2.5 bg-red-500 rounded-full mr-3 animate-pulse"></div>
              <span className="font-medium">Erreur!</span>
              <span className="ml-2">{error}</span>
            </div>
          </div>
        )}

        {success && (
          <div ref={notificationsRef} className="p-4 mb-6 text-sm text-green-800 rounded-xl bg-green-50 dark:bg-green-900/20 dark:text-green-400 border border-green-200 dark:border-green-800 shadow-lg animate-fade-in-down">
            <div className="flex items-center">
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full mr-3 animate-pulse"></div>
              <span className="font-medium">Succès!</span>
              <span className="ml-2">{success}</span>
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div ref={searchRef} className="mb-8">
          <div className="relative max-w-md">
            <TextInput
              id="search"
              type="text"
              placeholder="Rechercher par nom, email ou société..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={HiSearch}
              className="w-full [&>div>input]:bg-white/80 [&>div>input]:backdrop-blur-sm [&>div>input]:border-gray-200 [&>div>input]:dark:bg-gray-800/80 [&>div>input]:dark:border-gray-700 [&>div>input]:rounded-xl [&>div>input]:shadow-lg [&>div>input]:focus:shadow-xl [&>div>input]:focus:shadow-blue-500/20 [&>div>input]:transition-all [&>div>input]:duration-300 focus:outline-none focus:ring-0"
            />
          </div>
        </div>

        {/* Tab Navigation */}
        <div ref={tabsRef} className="flex mb-8 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-1 border border-gray-200 dark:border-gray-700 shadow-lg">
          <button
            className={`flex-1 py-3 px-6 text-center rounded-lg font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${
              activeTab === 'clients'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25 scale-105'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700/50'
            }`}
            onClick={() => handleTabSwitch('clients')}
          >
            <div className="flex items-center justify-center">
              <HiOfficeBuilding className="mr-2 h-5 w-5" />
              Clients ({totalClients})
            </div>
          </button>
          <button
            className={`flex-1 py-3 px-6 text-center rounded-lg font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${
              activeTab === 'operateurs'
                ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/25 scale-105'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700/50'
            }`}
            onClick={() => handleTabSwitch('operateurs')}
          >
            <div className="flex items-center justify-center">
              <HiUser className="mr-2 h-5 w-5" />
              Opérateurs ({totalOperators})
            </div>
          </button>
        </div>

        {/* Content Area */}
        <div className="min-h-[400px] flex items-center justify-center"> {/* Added min-height for consistent layout during loading */}
          {loading && (
            <div className="flex justify-center items-center p-12">
              <div className="text-center">
                <Spinner size="xl" className="mb-4 text-blue-500 animate-spin-slow" />
                <span className="text-lg text-gray-700 dark:text-gray-300 animate-pulse">Chargement des {activeTab === 'clients' ? 'clients' : 'opérateurs'}...</span>
              </div>
            </div>
          )}

          {!loading && activeTab === 'clients' && (
            filteredClients.length > 0 ? (
              <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full">
                {filteredClients.map((client) => (
                  <Card key={client.id} className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-200 dark:border-gray-700 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 hover:scale-[1.02] hover:-translate-y-1 relative overflow-hidden ring-1 ring-transparent group-hover:ring-blue-300 dark:group-hover:ring-blue-700">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                    <div className="relative z-10 flex flex-col h-full"> {/* Ensure content is above gradient */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center flex-1 min-w-0">
                          {client.image ? (
                            <div className="relative flex-shrink-0">
                              <Image
                                src={`http://localhost:8000${client.image}`}
                                alt={client.société}
                                width={60}
                                height={60}
                                className=" mr-4 object-cover  transition-shadow duration-300 border bg-white group-hover:bg-white border-gray-100 dark:border-gray-700"
                              />
                              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            </div>
                          ) : (
                            <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-xl mr-4 flex items-center justify-center w-16 h-16 shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110 flex-shrink-0">
                              <HiOfficeBuilding className="w-8 h-8 text-gray-500 dark:text-gray-400" />
                            </div>
                          )}
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300 truncate">{client.société}</h3>
                            <Badge color="purple" className="mt-1 shadow-md group-hover:shadow-lg transition-shadow duration-300 self-start">
                              {client.opérateurs?.length || 0} opérateurs
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3 mb-6 flex-grow">
                        <div className="flex items-center text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors duration-300">
                          <HiMail className="mr-3 h-5 w-5 text-blue-500 flex-shrink-0" />
                          <span className="text-sm truncate">{client.email}</span>
                        </div>

                        <div className="flex items-center text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors duration-300">
                          <HiPhone className="mr-3 h-5 w-5 text-emerald-500 flex-shrink-0" />
                          <span className="text-sm">{client.telephone || "Non spécifié"}</span>
                        </div>

                        <div className="flex items-start text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors duration-300">
                          <HiLocationMarker className="mr-3 h-5 w-5 mt-0.5 text-red-500 flex-shrink-0" />
                          <span className="text-sm line-clamp-2">{client.adresse || "Adresse non spécifiée"}</span>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 mt-auto pt-4 border-t border-gray-100 dark:border-gray-700">
                        <Button
                          color="light"
                          size="sm"
                          onClick={() => viewClientDetails(client.id)}
                          className="group/btn hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                        >
                          <HiEye className="h-4 w-4 mr-1 group-hover/btn:scale-110 transition-transform duration-300" />
                          Détails
                        </Button>
                        <Button
                          color="blue"
                          size="sm"
                          onClick={() => editClient(client.id)}
                          className="group/btn hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-blue-500/25 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                        >
                          <HiPencil className="h-4 w-4 group-hover/btn:rotate-12 transition-transform duration-300" />
                        </Button>
                        <Button
                          color="failure"
                          size="sm"
                          onClick={() => initiateDeleteClient(client)}
                          className="group/btn hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-red-500/25 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                        >
                          <HiTrash className="h-4 w-4 group-hover/btn:scale-110 transition-transform duration-300" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center p-12 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xl w-full max-w-md">
                <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6 shadow-lg animate-bounce-subtle">
                  <HiOfficeBuilding className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">Aucun client trouvé</h3>
                <p className="text-gray-500 dark:text-gray-400 text-lg">
                  {searchTerm ? "Aucun résultat pour cette recherche." : "Commencez par ajouter un client pour gérer votre réseau."}
                </p>
                {!searchTerm && (
                  <Button
                    color="blue"
                    onClick={() => router.push('/Clients/create')}
                    className="mt-6 group hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-blue-500/25 mx-auto"
                  >
                    <HiPlus className="mr-2 h-5 w-5 group-hover:rotate-90 transition-transform duration-300" />
                    Ajouter un nouveau client
                  </Button>
                )}
              </div>
            )
          )}

          {!loading && activeTab === 'operateurs' && (
            filteredOperateurs.length > 0 ? (
              <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full">
                {filteredOperateurs.map((op) => (
                  <Card key={op.id} className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-200 dark:border-gray-700 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-500 hover:scale-[1.02] hover:-translate-y-1 relative overflow-hidden ring-1 ring-transparent group-hover:ring-emerald-300 dark:group-hover:ring-emerald-700">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                    <div className="relative z-10 flex flex-col h-full">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors duration-300">
                            {op.prenom} {op.nom}
                          </h3>
                          {op.client_societe && (
                            <Badge color="blue" className="mt-1 shadow-md group-hover:shadow-lg transition-shadow duration-300 self-start">
                              {op.client_societe}
                            </Badge>
                          )}
                        </div>
                        <div className="bg-emerald-100 dark:bg-emerald-900 rounded-full p-2 shadow-md group-hover:shadow-lg transition-shadow duration-300 flex-shrink-0">
                          <HiUser className="h-6 w-6 text-emerald-600 dark:text-emerald-300" />
                        </div>
                      </div>

                      <div className="space-y-3 mb-6 flex-grow">
                        <div className="flex items-center text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors duration-300">
                          <HiMail className="mr-3 h-5 w-5 text-blue-500 flex-shrink-0" />
                          <span className="text-sm truncate">{op.email}</span>
                        </div>

                        <div className="flex items-center text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors duration-300">
                          <HiPhone className="mr-3 h-5 w-5 text-emerald-500 flex-shrink-0" />
                          <span className="text-sm">{op.telephone || "Non spécifié"}</span>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 mt-auto pt-4 border-t border-gray-100 dark:border-gray-700">
                        <Button
                          color="blue"
                          size="sm"
                          onClick={() => router.push(`/Operateurs/modify/${op.id}`)}
                          className="group/btn hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-blue-500/25 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                        >
                          <HiPencil className="h-4 w-4 group-hover/btn:rotate-12 transition-transform duration-300" />
                        </Button>
                        <Button
                          color="failure"
                          size="sm"
                          onClick={() => initiateDeleteOperator(op.id)}
                          className="group/btn hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-red-500/25 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                        >
                          <HiTrash className="h-4 w-4 group-hover/btn:scale-110 transition-transform duration-300" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center p-12 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xl w-full max-w-md">
                <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6 shadow-lg animate-bounce-subtle">
                  <HiUser className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">Aucun opérateur trouvé</h3>
                <p className="text-gray-500 dark:text-gray-400 text-lg">
                  {searchTerm ? "Aucun résultat pour cette recherche." : "Associez des opérateurs à vos clients pour une gestion complète."}
                </p>
              </div>
            )
          )}
        </div>

        {/* Delete Confirmation Modal */}
        <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} size="md" className="backdrop-blur-sm">
          <ModalHeader className="bg-white/90 dark:bg-gray-900/90 border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-xl font-semibold">Confirmer la Suppression</ModalHeader>
          <ModalBody className="bg-white/90 dark:bg-gray-900/90 py-6 px-6">
            <div className="text-center">
              <HiTrash className="mx-auto mb-4 h-14 w-14 text-red-600 dark:text-red-400 animate-bounce-in" />
              <h3 className="mb-5 text-lg font-normal text-gray-700 dark:text-gray-300">
                {deleteType === 'client' ? (
                  <>Êtes-vous sûr de vouloir supprimer ce client <span className="font-bold text-gray-900 dark:text-white">({selectedClient?.société})</span>? Cette action est irréversible et <span className="font-bold text-red-600 dark:text-red-400">supprimera également tous les opérateurs associés.</span></>
                ) : (
                  <>Êtes-vous sûr de vouloir supprimer cet opérateur? Cette action est irréversible.</>
                )}
              </h3>
            </div>
          </ModalBody>
          <ModalFooter className="bg-white/90 dark:bg-gray-900/90 border-t border-gray-200 dark:border-gray-700 flex justify-center gap-4 py-4">
            <Button
              color="failure"
              onClick={handleDelete}
              disabled={loading}
              className="hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-red-500/25 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
            >
              {loading ? <><Spinner size="sm" className="mr-2" /> Suppression...</> : 'Supprimer'}
            </Button>
            <Button
              color="gray"
              onClick={() => setShowDeleteModal(false)}
              disabled={loading}
              className="hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
            >
              Annuler
            </Button>
          </ModalFooter>
        </Modal>
      </div>
    </div>
  );
}