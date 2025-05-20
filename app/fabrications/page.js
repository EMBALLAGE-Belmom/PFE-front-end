'use client';
import { Button } from 'flowbite-react';
import Component from '@/components/Navbar';
import { Cards } from '@/components/Card';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getFabrications, logout } from '../lib/api';
import { useRouter } from 'next/navigation';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import "@/app/fabrications/page.css";
import { HiPlus } from 'react-icons/hi';

export default function Fabrications() {
  const [fabrications, setFabrications] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredFabrications, setFilteredFabrications] = useState([]);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const fetchFabrications = async () => {
      try {
        const data = await getFabrications();
        setFabrications(data);
        setFilteredFabrications(data);
      } catch (err) {
        if (err.response?.status === 401) {
          setError('Session expired. Please log in.');
          router.push('/login');
        } else {
          setError('Failed to load fabrications');
          console.error('Error fetching fabrications:', err);
        }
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-800">
      <Navbar_Dashboard link="" logout={handleLogout}/>
      <div className="mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-500 rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <div className="flex items-center mb-4 md:mb-0">
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Liste des fabrications</h1>
              <Button 
                color="blue" 
                className="ml-4"
                onClick={handleAddFabrication}
                size="sm"
              >
                <HiPlus className="mr-2 h-5 w-5" />
                Nouvelle Fabrication
              </Button>
            </div>
            <div className="relative w-full md:w-64">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z"/>
                </svg>
              </div>
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="block w-full p-2.5 pl-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
              />
            </div>
          </div>
          
          {error && <p className="text-red-500 mb-4 p-4 bg-red-100 dark:bg-red-900 rounded-md">{error}</p>}
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFabrications.length > 0 ? (
              filteredFabrications.map((fab) => (
                <Link key={fab.id} href={`/fabrications/${fab.id}`} className="transform transition-transform hover:scale-105">
                  <Cards
                    title={`${fab.Produit?.Référence || 'N/A'} ➡️ ${fab.Produit_Fabriqué?.Référence || 'N/A'}`}
                    desc={fab.date_de_fabrication}
                  />
                </Link>
              ))
            ) : filteredFabrications.length === 0 && fabrications.length > 0 ? (
              <div className="col-span-full text-center py-10">
                <p className="text-gray-500 dark:text-gray-400">Aucun résultat trouvé.</p>
              </div>
            ) : (
              <div className="col-span-full text-center py-10">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-white"></div>
                <p className="mt-2 text-gray-500 dark:text-gray-400">Chargement...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}