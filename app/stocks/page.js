'use client';

import { getStocks, getProfile, logout } from '@/app/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { Button, Dropdown, DropdownItem } from 'flowbite-react';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import Papa from 'papaparse';
import { gsap } from 'gsap';
import { 
  Search, 
  Filter, 
  Download, 
  TrendingUp, 
  TrendingDown, 
  Calendar,
  Package,
  ArrowLeft,
  Plus,
  Eye,
  BarChart3,
  Activity
} from 'lucide-react';

export default function Stocks() {
  const [stocks, setStocks] = useState([]);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [movementFilter, setMovementFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  const containerRef = useRef(null);
  const headerRef = useRef(null);
  const filtersRef = useRef(null);
  const tableRef = useRef(null);
  const cardsRef = useRef([]);
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const stockData = await getStocks();
        const profileData = await getProfile();
        setStocks(stockData);
        setProfile(profileData);
      } catch (err) {
        setError('Échec du chargement des données');
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [router]);

  useEffect(() => {
    if (!loading && stocks.length > 0) {
      // Initial page animations
      const tl = gsap.timeline();
      
      tl.fromTo(headerRef.current, 
        { opacity: 0, y: -30 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }
      )
      .fromTo(filtersRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "-=0.4"
      )
      .fromTo(tableRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
        "-=0.3"
      );

      // Animate table rows
      gsap.fromTo(".table-row",
        { opacity: 0, x: -20 },
        { 
          opacity: 1, 
          x: 0, 
          duration: 0.5,
          stagger: 0.05,
          ease: "power2.out",
          delay: 0.5
        }
      );

      // Animate stats cards
      gsap.fromTo(".stats-card",
        { opacity: 0, scale: 0.9, y: 20 },
        { 
          opacity: 1, 
          scale: 1, 
          y: 0, 
          duration: 0.6,
          stagger: 0.1,
          ease: "back.out(1.7)",
          delay: 0.3
        }
      );
    }
  }, [loading, stocks]);

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login');
    } catch (err) {
      setError('Échec de la déconnexion');
    }
  };

  const filteredStocks = stocks.filter((stock) => {
    const date = new Date(stock.date_mouvement);
    const matchesSearch =
      stock.Produit?.Référence?.toLowerCase().includes(search.toLowerCase()) ||
      stock.Produit?.nom?.toLowerCase().includes(search.toLowerCase()) ||
      stock.Movement?.toLowerCase().includes(search.toLowerCase());

    const matchesMovement = movementFilter
      ? stock.Movement.toLowerCase() === movementFilter.toLowerCase()
      : true;

    const matchesStartDate = startDate ? date >= new Date(startDate) : true;
    const matchesEndDate = endDate ? date <= new Date(endDate) : true;

    return matchesSearch && matchesMovement && matchesStartDate && matchesEndDate;
  });

  const handleExport = async (format) => {
    if (filteredStocks.length === 0) {
      setError('Aucune donnée à exporter');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setLoading(true);
    try {
      if (format === 'csv') {
        const csvData = filteredStocks.map((stock) => ({
          Référence: stock.Produit?.Référence || 'N/A',
          Nom: stock.Produit?.nom || 'N/A',
          Mouvement: stock.Movement || 'N/A',
          Quantité: stock.quantite ?? 0,
          Date: new Date(stock.date_mouvement).toLocaleDateString('fr-FR') || 'N/A',
          Heure: new Date(stock.date_mouvement).toLocaleTimeString('fr-FR') || 'N/A',
          Commande: stock.linked_command_name || '',
          Coût: stock.Produit?.cost ?? 'N/A',
          'Quantité du stock': stock.Produit?.quantite ?? 'N/A',
        }));

        const csv = Papa.unparse(csvData, {
          quotes: true,
          delimiter: ',',
          header: true,
          encoding: 'utf-8',
        });

        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `mouvements_stock_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
      }
    } catch (err) {
      setError(`Échec de l'exportation CSV : ${err.message}`);
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  // Calculate stats
  const totalMovements = filteredStocks.length;
  const entries = filteredStocks.filter(s => s.Movement === 'Entrée').length;
  const exits = filteredStocks.filter(s => s.Movement === 'Sortie').length;
  const totalQuantity = filteredStocks.reduce((sum, stock) => sum + (stock.quantite || 0), 0);

  if (loading && !stocks.length) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-slate-200 border-t-blue-500 dark:border-gray-600 dark:border-t-blue-400"></div>
          <div className="absolute inset-0 rounded-full h-16 w-16 border-4 border-transparent border-r-purple-500 animate-spin animation-delay-150"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900" ref={containerRef}>
      <Navbar_Dashboard link="/dashboard" logout={handleLogout} />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading && (
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-2xl">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-blue-500 mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-300 text-center">Chargement...</p>
            </div>
          </div>
        )}

        {/* Header Section */}
        <div ref={headerRef} className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => router.push('/dashboard')}
                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-300 hover:scale-105 group"
              >
                <ArrowLeft className="w-4 h-4 text-gray-500 group-hover:text-blue-500 transition-colors" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Retour</span>
              </button>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Mouvements de Stock
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Gérez et suivez tous vos mouvements</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Link href="/stocks/create">
                <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 hover:from-blue-600 hover:to-purple-700">
                  <Plus className="w-4 h-4" />
                  <span className="font-medium">Nouveau mouvement</span>
                </button>
              </Link>
              
              <div className="relative">
                <Dropdown 
                  label=""
                  dismissOnClick={false}
                  renderTrigger={() => (
                    <button 
                      disabled={loading}
                      className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105 disabled:opacity-50"
                    >
                      <Download className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {loading ? 'Export...' : 'Exporter'}
                      </span>
                    </button>
                  )}
                >
                  <DropdownItem onClick={() => handleExport('csv')} className="flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    Exporter en CSV
                  </DropdownItem>
                </Dropdown>
              </div>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="font-medium text-red-700 dark:text-red-300">Erreur !</span>
                <span className="text-red-600 dark:text-red-400">{error}</span>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="stats-card bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total Mouvements</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{totalMovements}</p>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <Activity className="w-6 h-6 text-blue-500" />
                </div>
              </div>
            </div>

            <div className="stats-card bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Entrées</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{entries}</p>
                </div>
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                  <TrendingUp className="w-6 h-6 text-green-500" />
                </div>
              </div>
            </div>

            <div className="stats-card bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Sorties</p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{exits}</p>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
                  <TrendingDown className="w-6 h-6 text-red-500" />
                </div>
              </div>
            </div>

            <div className="stats-card bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Quantité Totale</p>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">{totalQuantity}</p>
                </div>
                <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                  <Package className="w-6 h-6 text-purple-500" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div ref={filtersRef} className="mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-gray-500" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Filtres</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher..."
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={movementFilter}
                onChange={(e) => setMovementFilter(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
              >
                <option value="">Tous les mouvements</option>
                <option value="Entrée">Entrée</option>
                <option value="Sortie">Sortie</option>
              </select>

              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div ref={tableRef} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {filteredStocks.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-blue-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Aucun mouvement trouvé</h3>
              <p className="text-gray-500 dark:text-gray-400">Aucun mouvement ne correspond à vos critères de recherche.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Produit
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Mouvement
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Quantité
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredStocks.map((stock, index) => (
                    <tr 
                      key={stock.id} 
                      className="table-row hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-all duration-300 group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {stock.Produit?.Référence || 'N/A'}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {stock.Produit?.nom || 'Produit inconnu'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                            stock.Movement === 'Sortie'
                              ? 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                              : 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                          }`}
                        >
                          {stock.Movement === 'Sortie' ? (
                            <TrendingDown className="w-3 h-3" />
                          ) : (
                            <TrendingUp className="w-3 h-3" />
                          )}
                          {stock.Movement}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900 dark:text-white">{stock.quantite}</span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">unités</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="font-medium text-gray-900 dark:text-white">
                            {new Date(stock.date_mouvement).toLocaleDateString('fr-FR')}
                          </p>
                          <p className="text-gray-500 dark:text-gray-400">
                            {new Date(stock.date_mouvement).toLocaleTimeString('fr-FR', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Link href={`/stocks/${stock.id}`}>
                          <button className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all duration-300 hover:scale-105 group-hover:shadow-md">
                            <Eye className="w-4 h-4" />
                            <span className="text-sm font-medium">Détails</span>
                          </button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}