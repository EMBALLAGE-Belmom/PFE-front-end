'use client';
import { Button } from 'flowbite-react';
import Component from '@/components/Navbar';
import { Cards } from '@/components/Card';
import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';
import { getFabrications, logout } from '../lib/api';
import { useRouter } from 'next/navigation';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import "@/app/fabrications/page.css";
import { HiPlus, HiSearch, HiViewGrid, HiViewList } from 'react-icons/hi';
import { Search, Plus, Grid3X3, List, Loader2, AlertCircle } from 'lucide-react';

export default function Fabrications() {
  const [fabrications, setFabrications] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredFabrications, setFilteredFabrications] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const router = useRouter();
  const containerRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    const fetchFabrications = async () => {
      try {
        setIsLoading(true);
        const data = await getFabrications();
        setFabrications(data);
        setFilteredFabrications(data);
        
        // Animate cards in
        setTimeout(() => {
          cardsRef.current.forEach((card, index) => {
            if (card) {
              card.style.opacity = '0';
              card.style.transform = 'translateY(20px)';
              card.style.transition = `all 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.1}s`;
              
              setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
              }, 50);
            }
          });
        }, 100);
        
      } catch (err) {
        if (err.response?.status === 401) {
          setError('Session expired. Please log in.');
          router.push('/login');
        } else {
          setError('Failed to load fabrications');
          console.error('Error fetching fabrications:', err);
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchFabrications();
  }, [router]);

  useEffect(() => {
    const filtered = fabrications.filter((fab) =>
      [
        fab.Référence,
        fab.Produit?.Référence,
        fab.Produit_Fabriqué?.Référence,
        fab.Produit?.nom,
        fab.Produit_Fabriqué?.nom,
        fab.date_de_fabrication,
      ].some((field) =>
        field?.toString().toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
    setFilteredFabrications(filtered);
  }, [searchQuery, fabrications]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleAddFabrication = () => {
    router.push('/fabrications/create');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <Navbar_Dashboard link="" logout={handleLogout}/>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="relative overflow-hidden bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 dark:from-blue-400/5 dark:to-purple-400/5"></div>
            <div className="relative p-8">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                {/* Title and Add Button */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                      <Grid3X3 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                        Fabrications
                      </h1>
                      <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                        Gérez vos processus de fabrication
                      </p>
                    </div>
                  </div>
                  
                  <Button 
                    color="blue" 
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                    onClick={handleAddFabrication}
                    size="sm"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Nouvelle Fabrication
                  </Button>
                </div>

                {/* Search and View Controls */}
                <div className="flex items-center gap-4">
                  {/* Search Bar */}
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                      <Search className="w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors duration-200" />
                    </div>
                    <input
                      type="text"
                      placeholder="Rechercher fabrications..."
                      value={searchQuery}
                      onChange={handleSearchChange}
                      className="w-full lg:w-80 pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-700/50 border border-slate-200/50 dark:border-slate-600/50 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all duration-300 text-slate-700 dark:text-slate-200 placeholder-slate-400 backdrop-blur-sm"
                    />
                  </div>

                  {/* View Mode Toggle */}
                  <div className="flex items-center bg-white/50 dark:bg-slate-700/50 rounded-xl p-1 border border-slate-200/50 dark:border-slate-600/50">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-lg transition-all duration-200 ${
                        viewMode === 'grid' 
                          ? 'bg-blue-500 text-white shadow-md' 
                          : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                      }`}
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-lg transition-all duration-200 ${
                        viewMode === 'list' 
                          ? 'bg-blue-500 text-white shadow-md' 
                          : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-xl flex items-center gap-3 text-red-700 dark:text-red-300">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Content Section */}
        <div ref={containerRef} className="relative">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-slate-200 dark:border-slate-700 rounded-full"></div>
                <div className="absolute top-0 left-0 w-16 h-16 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
              </div>
              <p className="mt-4 text-slate-500 dark:text-slate-400 font-medium">Chargement des fabrications...</p>
            </div>
          ) : filteredFabrications.length > 0 ? (
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                : 'grid-cols-1'
            }`}>
              {filteredFabrications.map((fab, index) => (
                <div
                  key={fab.id}
                  ref={(el) => (cardsRef.current[index] = el)}
                  className="group"
                >
                  <Link href={`/fabrications/${fab.id}`}>
                    <div className="relative overflow-hidden bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-slate-700/50 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-[1.02] hover:-translate-y-1">
                      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      <div className="relative p-6">
                        <div className="space-y-3">
                         
                          
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                              <span>Produit: {fab.Produit?.Référence || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                              <span>Fabriqué: {fab.Produit_Fabriqué?.Référence || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
                              <span>Date: {fab.date_de_fabrication}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="relative mx-auto w-24 h-24 mb-6">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 rounded-2xl transform rotate-6"></div>
                <div className="relative bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-center w-full h-full">
                  <Search className="w-8 h-8 text-slate-400" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-2">
                {fabrications.length === 0 ? 'Aucune fabrication' : 'Aucun résultat'}
              </h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {fabrications.length === 0 
                  ? 'Commencez par créer votre première fabrication'
                  : 'Essayez de modifier votre recherche ou de supprimer certains filtres'
                }
              </p>
              {fabrications.length === 0 && (
                <Button 
                  color="blue" 
                  className="mt-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                  onClick={handleAddFabrication}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Créer une fabrication
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}