"use client";
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import Papa from 'papaparse';
import { gsap } from 'gsap';
import Link from 'next/link';
import { 
  Search, 
  Filter, 
  Download, 
  Calendar,
  Package,
  ArrowLeft,
  Plus,
  Eye,
  Edit,
  Trash2,
  AlertTriangle,
  Activity,
  TrendingUp,
  DollarSign
} from 'lucide-react';

const formatDate = (date) => {
  const d = new Date(date);
  return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export default function DechetsList() {
  const [dechets, setDechets] = useState([]);
  const [filteredDechets, setFilteredDechets] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [dechetToDelete, setDechetToDelete] = useState(null);
  
  const containerRef = useRef(null);
  const headerRef = useRef(null);
  const filtersRef = useRef(null);
  const tableRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const fetchDechets = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          router.push('/login');
          return;
        }
        const response = await axios.get('http://127.0.0.1:8000/api/déchets/', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDechets(response.data);
        setFilteredDechets(response.data);
      } catch (error) {
        if (error.response?.status === 401) {
          router.push('/login');
        } else {
          setError('Échec de la récupération des déchets');
          setTimeout(() => setError(''), 3000);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDechets();
  }, [router]);

  useEffect(() => {
    if (!loading && dechets.length > 0) {
      const tl = gsap.timeline();
      tl.fromTo(headerRef.current, { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" })
        .fromTo(filtersRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, "-=0.4")
        .fromTo(tableRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, "-=0.3");
      
      gsap.fromTo(".table-row", { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.05, ease: "power2.out", delay: 0.5 });
      gsap.fromTo(".stats-card", { opacity: 0, scale: 0.9, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "back.out(1.7)", delay: 0.3 });
    }
  }, [loading, dechets]);

  useEffect(() => {
    let filtered = [...dechets];
    if (searchTerm) {
      filtered = filtered.filter((dechet) =>
        (dechet.Produit.nom?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (dechet.Produit.Référence?.toLowerCase() || '').includes(searchTerm.toLowerCase())
      );
    }
    
    const matchesStartDate = startDate ? new Date(startDate) : null;
    const matchesEndDate = endDate ? new Date(endDate) : null;
    
    if (matchesStartDate || matchesEndDate) {
      filtered = filtered.filter((dechet) => {
        const creationDate = new Date(dechet.date_de_création);
        const endDateAdjusted = matchesEndDate ? new Date(matchesEndDate) : null;
        if (endDateAdjusted) endDateAdjusted.setHours(23, 59, 59, 999);
        return (!matchesStartDate || creationDate >= matchesStartDate) && (!endDateAdjusted || creationDate <= endDateAdjusted);
      });
    }
    setFilteredDechets(filtered);
  }, [searchTerm, startDate, endDate, dechets]);

  const handleDelete = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }
      await axios.delete(`http://127.0.0.1:8000/api/déchets/${dechetToDelete}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDechets(dechets.filter(dechet => dechet.id !== dechetToDelete));
      setSuccess('Déchet supprimé avec succès!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.detail || 'Échec de la suppression du déchet');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
      setDechetToDelete(null);
    }
  };

  const handleExport = async () => {
    if (filteredDechets.length === 0) {
      setError('Aucune donnée à exporter');
      setTimeout(() => setError(''), 3000);
      return;
    }
    setLoading(true);
    try {
      const csvData = filteredDechets.map((dechet) => ({
        ID: dechet.id,
        'Nom du Produit': dechet.Produit?.nom || 'N/A',
        Référence: dechet.Produit?.Référence || 'N/A',
        Quantité: dechet.quantite ?? 0,
        'Prix Unitaire': dechet.Produit?.prix_unitaire ?? 'N/A',
        Coût: dechet.Produit?.prix_unitaire * dechet.quantite ?? 'N/A',
        'Date de Création': formatDate(dechet.date_de_création) || 'N/A',
      }));
      const csv = Papa.unparse(csvData, { quotes: true, delimiter: ',', header: true, encoding: 'utf-8' });
      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `dechets_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (err) {
      setError(`Échec de l'export CSV: ${err.message}`);
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const totalDechets = filteredDechets.length;
  const totalQuantity = filteredDechets.reduce((sum, dechet) => sum + (dechet.quantite || 0), 0);
  const totalCost = filteredDechets.reduce((sum, dechet) => sum + (dechet.Produit?.prix_unitaire * dechet.quantite || 0), 0);

  if (loading && !dechets.length) {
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
      <Navbar_Dashboard link="" logout="" />
      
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
              <Link href="/dashboard">
                <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-300 hover:scale-105 group">
                  <ArrowLeft className="w-4 h-4 text-gray-500 group-hover:text-blue-500 transition-colors" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Retour</span>
                </button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Liste des Déchets
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Gérez et suivez tous vos déchets</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={() => router.push('/dechets/create')}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 hover:from-blue-600 hover:to-purple-700"
              >
                <Plus className="w-4 h-4" />
                <span className="font-medium">Nouveau Déchet</span>
              </button>
              
              <button 
                disabled={loading}
                onClick={handleExport}
                className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105 disabled:opacity-50"
              >
                <Download className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {loading ? 'Export...' : 'Exporter'}
                </span>
              </button>
            </div>
          </div>

          {/* Error/Success Alerts */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="font-medium text-red-700 dark:text-red-300">Erreur !</span>
                <span className="text-red-600 dark:text-red-400">{error}</span>
              </div>
            </div>
          )}
          
          {success && (
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-medium text-green-700 dark:text-green-300">Succès !</span>
                <span className="text-green-600 dark:text-green-400">{success}</span>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="stats-card bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total Déchets</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{totalDechets}</p>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <Activity className="w-6 h-6 text-blue-500" />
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

            <div className="stats-card bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Coût Total</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{totalCost.toFixed(2)} MAD</p>
                </div>
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                  <DollarSign className="w-6 h-6 text-green-500" />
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
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher..."
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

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
          {filteredDechets.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-blue-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Aucun déchet trouvé</h3>
              <p className="text-gray-500 dark:text-gray-400">Aucun déchet ne correspond à vos critères de recherche.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Produit</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Quantité</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Prix</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredDechets.map((dechet) => (
                    <tr key={dechet.id} className="table-row hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-all duration-300 group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{dechet.Produit?.Référence || 'N/A'}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{dechet.Produit?.nom || 'Produit inconnu'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900 dark:text-white">{dechet.quantite}</span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">unités</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="font-medium text-gray-900 dark:text-white">{dechet.quantite * dechet.Produit?.prix_unitaire ?? 'N/A'} MAD</p>
                          <p className="text-gray-500 dark:text-gray-400">Unit: {dechet.Produit?.prix_unitaire ?? 'N/A'} MAD</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="font-medium text-gray-900 dark:text-white">{formatDate(dechet.date_de_création)}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => router.push(`/dechets/modify/${dechet.id}`)}
                            className="flex items-center gap-1 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all duration-300 hover:scale-105"
                          >
                            <Edit className="w-3 h-3" />
                            <span className="text-xs font-medium">Modifier</span>
                          </button>
                          <button 
                            onClick={() => { setDechetToDelete(dechet.id); setShowDeleteModal(true); }}
                            className="flex items-center gap-1 px-3 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-all duration-300 hover:scale-105"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span className="text-xs font-medium">Supprimer</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-2xl max-w-md w-full mx-4">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Confirmer la suppression</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">Êtes-vous sûr de vouloir supprimer ce déchet? Cette action est irréversible.</p>
              <div className="flex gap-3 justify-center">
                <button 
                  onClick={handleDelete}
                  className="px-6 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all duration-300 hover:scale-105 font-medium"
                >
                  Oui, supprimer
                </button>
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-300 hover:scale-105 font-medium"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}