  'use client';

  import { useEffect, useState, useRef } from 'react';
  import { useRouter } from 'next/navigation';
  import axios from 'axios';
  import { gsap } from 'gsap';
  import { ScrollTrigger } from 'gsap/ScrollTrigger';
  import { Table, Spinner, Alert, Button, Modal, TableRow, TableHead, TableBody, TableHeadCell, TableCell, ModalBody, ModalHeader } from 'flowbite-react';
  import { HiExclamationCircle, HiOutlineExclamationCircle, HiCheckCircle, HiPlus, HiPencil, HiTrash, HiOfficeBuilding } from 'react-icons/hi';
  import { Building2, Mail, Phone, MapPin, Calendar, Users } from 'lucide-react';
  import { logout } from '@/app/lib/api';
  import Navbar_Dashboard from '@/components/Navbar_Dashboard';

  // Register GSAP plugins
  gsap.registerPlugin(ScrollTrigger);

  export default function FournisseursPage() {
    const [fournisseurs, setFournisseurs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedFournisseur, setSelectedFournisseur] = useState(null);
    const router = useRouter();

    // Refs for animations
    const heroRef = useRef(null);
    const statsRef = useRef(null);
    const tableRef = useRef(null);
    const cardsRef = useRef(null);
    const buttonRef = useRef(null);

    useEffect(() => {
      // Check for accessToken in localStorage
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        router.push('/login');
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
            localStorage.removeItem('accessToken');
            router.push('/login');
            return;
          }
          setError(err.response?.data?.message || 'Échec de la récupération des fournisseurs. Veuillez réessayer plus tard.');
          setLoading(false);
        }
      };

      fetchFournisseurs();
    }, [router]);

    // Animation effects
    useEffect(() => {
      if (!loading && fournisseurs.length > 0) {
        // Hero section animation
        gsap.fromTo(heroRef.current, 
          { opacity: 0, y: -50 },
          { opacity: 1, y: 0, duration: 1, ease: "power3.out" }
        );

        // Stats cards animation
        gsap.fromTo(statsRef.current?.children || [], 
          { opacity: 0, y: 30, scale: 0.9 },
          { 
            opacity: 1, 
            y: 0, 
            scale: 1, 
            duration: 0.8, 
            stagger: 0.2, 
            ease: "back.out(1.7)",
            delay: 0.3
          }
        );

        // Table animation
        gsap.fromTo(tableRef.current,
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay: 0.5 }
        );

        // Table rows stagger animation
        gsap.fromTo(".table-row",
          { opacity: 0, x: -30 },
          { 
            opacity: 1, 
            x: 0, 
            duration: 0.6, 
            stagger: 0.1, 
            ease: "power2.out",
            delay: 0.8
          }
        );

        // Floating animation for create button
        gsap.to(buttonRef.current, {
          y: -5,
          duration: 2,
          ease: "power2.inOut",
          yoyo: true,
          repeat: -1
        });
      }
    }, [loading, fournisseurs]);

    // Success message animation
    useEffect(() => {
      if (success) {
        gsap.fromTo(".success-alert",
          { opacity: 0, scale: 0.8, y: -20 },
          { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(1.7)" }
        );
      }
    }, [success]);

    const handleDeleteFournisseur = (fournisseur) => {
      setSelectedFournisseur(fournisseur);
      setShowModal(true);
      
      // Modal animation
      setTimeout(() => {
        gsap.fromTo(".modal-content",
          { opacity: 0, scale: 0.8 },
          { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.7)" }
        );
      }, 100);
    };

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
          localStorage.removeItem('accessToken');
          router.push('/login');
          return;
        }
        setError(err.response?.data?.message || 'Échec de la suppression du fournisseur. Veuillez réessayer.');
      } finally {
        setLoading(false);
        setSelectedFournisseur(null);
      }
    };

    const handleCreateFournisseur = () => {
      // Button click animation
      gsap.to(buttonRef.current, {
        scale: 0.95,
        duration: 0.1,
        yoyo: true,
        repeat: 1,
        ease: "power2.inOut",
        onComplete: () => router.push('/Fournisseurs/create')
      });
    };

    const handleModifyFournisseur = (id) => {
      router.push(`/Fournisseurs/modify/${id}`);
    };

    const handleLogout = () => {
      logout();
      router.push('/login');
    };

    if (loading) {
      return (
        <div className="flex flex-col justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900">
          <div className="relative">
            <Spinner size="xl" className="text-blue-600 dark:text-blue-400" />
            <div className="absolute inset-0 animate-ping rounded-full bg-blue-400 opacity-20"></div>
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 animate-pulse">Chargement des fournisseurs...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 dark:from-gray-900 dark:via-red-900 dark:to-pink-900">
          <Alert 
            color="failure" 
            icon={HiExclamationCircle} 
            className="max-w-md w-full mx-4 p-6 rounded-2xl shadow-2xl backdrop-blur-sm bg-white/80 dark:bg-gray-800/80 border border-red-200 dark:border-red-800"
          >
            <span className="font-medium">Erreur!</span> {error}
          </Alert>
        </div>
      );
    }

    const stats = [
      {
        icon: Users,
        label: "Total Fournisseurs",
        value: fournisseurs.length,
        color: "from-blue-500 to-cyan-500",
        bgColor: "bg-blue-50 dark:bg-blue-900/20"
      },
      {
        icon: Building2,
        label: "Sociétés Actives",
        value: fournisseurs.filter(f => f.société).length,
        color: "from-green-500 to-emerald-500",
        bgColor: "bg-green-50 dark:bg-green-900/20"
      },
      {
        icon: Mail,
        label: "Contacts Email",
        value: fournisseurs.filter(f => f.email).length,
        color: "from-purple-500 to-pink-500",
        bgColor: "bg-purple-50 dark:bg-purple-900/20"
      }
    ];

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900 transition-all duration-500">
        <Navbar_Dashboard link="" logout={handleLogout} />
        
        {/* Animated Background Elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-pink-400/20 to-yellow-400/20 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-r from-green-400/20 to-blue-400/20 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-4000"></div>
        </div>

        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Success Alert */}
          {success && (
            <div className="success-alert mb-6">
              <Alert color="success" icon={HiCheckCircle} className="max-w-md mx-auto rounded-2xl shadow-lg backdrop-blur-sm bg-green-50/80 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                <span className="font-medium">Succès!</span> {success}
              </Alert>
            </div>
          )}

          {/* Hero Section */}
          <div ref={heroRef} className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl mb-6 shadow-lg">
              <HiOfficeBuilding className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-4">
              Gestion des Fournisseurs
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Gérez efficacement vos partenaires commerciaux avec notre interface intuitive
            </p>
          </div>

          {/* Stats Cards */}
          <div ref={statsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {stats.map((stat, index) => (
              <div key={index} className={`${stat.bgColor} rounded-2xl p-6 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 border border-white/20 dark:border-gray-700/20`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${stat.color} shadow-lg mb-3`}>
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.label}</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Header with Create Button */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Liste des Fournisseurs
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                {fournisseurs.length} fournisseur{fournisseurs.length !== 1 ? 's' : ''} enregistré{fournisseurs.length !== 1 ? 's' : ''}
              </p>
            </div>
            <Button
              ref={buttonRef}
              onClick={handleCreateFournisseur}
              className="mt-4 sm:mt-0 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0 rounded-2xl px-8 py-3 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <HiPlus className="w-5 h-5 mr-2" />
              Créer un Fournisseur
            </Button>
          </div>

          {/* Enhanced Table */}
          <div ref={tableRef} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-white/20 dark:border-gray-700/20">
            <div className="overflow-x-auto">
              <Table hoverable className="w-full min-w-[900px]">
                <TableHead>
                  <TableHeadCell className="px-6 py-4 text-sm font-bold text-gray-700 dark:text-gray-200  bg-gray-100 dark:bg-gray-700 w-[80px]">
                    ID
                  </TableHeadCell>
                  <TableHeadCell className="px-6 py-4 text-sm font-bold  text-gray-700 dark:text-gray-200  bg-gray-100 dark:bg-gray-700 w-[150px]">
                    <div className="flex items-center">
                      <Building2 className="w-4 h-4 mr-2" />
                      Société
                    </div>
                  </TableHeadCell>
                  <TableHeadCell className="px-6 py-4 text-sm font-bold  text-gray-700 dark:text-gray-200  bg-gray-100 dark:bg-gray-700 w-[200px]">
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 mr-2" />
                      Email
                    </div>
                  </TableHeadCell>
                  <TableHeadCell className="px-6 py-4 text-sm font-bold  text-gray-700 dark:text-gray-200  bg-gray-100 dark:bg-gray-700 w-[120px]">
                    <div className="flex items-center">
                      <Phone className="w-4 h-4 mr-2" />
                      Téléphone
                    </div>
                  </TableHeadCell>
                  <TableHeadCell className="px-6 py-4 text-sm font-bold  text-gray-700 dark:text-gray-200  bg-gray-100 dark:bg-gray-700 w-[250px]">
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-2" />
                      Adresse
                    </div>
                  </TableHeadCell>
                  <TableHeadCell className="px-6 py-4 text-sm font-bold text-gray-700 dark:text-gray-200  bg-gray-100 dark:bg-gray-700 w-[120px]">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2" />
                      Date de Création
                    </div>
                  </TableHeadCell>
                  <TableHeadCell className="px-6 py-4 text-sm font-bold text-gray-700 dark:text-gray-200  bg-gray-100 dark:bg-gray-700 w-[150px]">
                    Actions
                  </TableHeadCell>
                </TableHead>
                <TableBody className="divide-y bg-gray-300 dark:bg-gray-800">
                  {fournisseurs.map((fournisseur, index) => (
                    <TableRow 
                      key={fournisseur.id} 
                      className="table-row bg-white/50 dark:bg-gray-800/50 hover:bg-blue-50/80 dark:hover:bg-blue-900/20 transition-all duration-300 hover:shadow-lg"
                    >
                      <TableCell className="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-white w-[80px]">
                        <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full text-white text-xs font-bold">
                          {fournisseur.id}
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white w-[150px]">
                        <div className="flex items-center">
                          <div className="w-2 h-2 bg-green-400 rounded-full mr-3 animate-pulse"></div>
                          {fournisseur.société}
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm text-blue-600 dark:text-blue-400 w-[200px] hover:underline cursor-pointer">
                        {fournisseur.email}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm text-gray-900 dark:text-white w-[120px] font-mono">
                        {fournisseur.telephone}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm text-gray-900 dark:text-white w-[250px] whitespace-normal">
                        <div className="max-w-xs truncate" title={fournisseur.adresse}>
                          {fournisseur.adresse}
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm text-gray-900 dark:text-white w-[120px]">
                        <div className="bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full text-xs font-medium">
                          {new Date(fournisseur.date_creation).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm w-[150px]">
                        <div className="flex space-x-2">
                          <Button
                            onClick={() => handleModifyFournisseur(fournisseur.id)}
                            size="xs"
                            className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 border-0 rounded-xl px-3 py-2 text-white shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
                          >
                            <HiPencil className="w-3 h-3 mr-1" />
                            Modifier
                          </Button>
                          <Button
                            onClick={() => handleDeleteFournisseur(fournisseur)}
                            size="xs"
                            className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 border-0 rounded-xl px-3 py-2 text-white shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
                          >
                            <HiTrash className="w-3 h-3 mr-1" />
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

        {/* Enhanced Confirmation Modal */}
        <Modal show={showModal} onClose={() => setShowModal(false)} size="md" popup className="backdrop-blur-sm">
          <div className="modal-content">
            <ModalHeader />
            <ModalBody>
              <div className="text-center p-6">
                <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-gradient-to-r from-red-100 to-pink-100 dark:from-red-900/20 dark:to-pink-900/20 mb-6">
                  <HiOutlineExclamationCircle className="h-10 w-10 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="mb-6 text-xl font-bold text-gray-900 dark:text-white">
                  Confirmer la suppression
                </h3>
                <p className="mb-8 text-gray-600 dark:text-gray-400">
                  Êtes-vous sûr de vouloir supprimer le fournisseur{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    &apos;{selectedFournisseur?.société}&apos;
                  </span>{' '}
                  ? Cette action est irréversible.
                </p>
                <div className="flex justify-center gap-4">
                  <Button
                    onClick={confirmDeleteFournisseur}
                    className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 border-0 rounded-xl px-6 py-3 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                  >
                    <HiTrash className="w-4 h-4 mr-2" />
                    Oui, supprimer
                  </Button>
                  <Button
                    onClick={() => setShowModal(false)}
                    className="bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 border-0 rounded-xl px-6 py-3 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                  >
                    Annuler
                  </Button>
                </div>
              </div>
            </ModalBody>
          </div>
        </Modal>

        <style jsx>{`
          @keyframes blob {
            0% {
              transform: translate(0px, 0px) scale(1);
            }
            33% {
              transform: translate(30px, -50px) scale(1.1);
            }
            66% {
              transform: translate(-20px, 20px) scale(0.9);
            }
            100% {
              transform: translate(0px, 0px) scale(1);
            }
          }
          .animate-blob {
            animation: blob 7s infinite;
          }
          .animation-delay-2000 {
            animation-delay: 2s;
          }
          .animation-delay-4000 {
            animation-delay: 4s;
          }
        `}</style>
      </div>
    );
  }