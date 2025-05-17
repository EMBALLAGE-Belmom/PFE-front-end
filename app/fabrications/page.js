'use client';
import { Button } from 'flowbite-react';
import Component from '@/components/Navbar';
import { Cards } from '@/components/Card';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getFabrications, logout } from '../lib/api';
import { useRouter } from 'next/navigation';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import "@/app/fabrications/page.css"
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

  return (
    <div>
      <Navbar_Dashboard link="" logout={handleLogout}/>
      <div className="dark:bg-gray-900 p-4 height-100">
        <div className="mb-4 flex gap-4 items-center">
          <input
            type="text"
            placeholder="Search by Reference, Product, or Date..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
       
        </div>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredFabrications.length > 0 ? (
            filteredFabrications.map((fab) => (
              <Link key={fab.id} href={`/fabrications/${fab.id}`}>
                <Cards
                  title={`${fab.Produit?.Référence || 'N/A'} ➡️ ${fab.Produit_Fabriqué?.Référence || 'N/A'}`}
                  desc={fab.date_de_fabrication}
                />
              </Link>
            ))
          ) : filteredFabrications.length === 0 && fabrications.length > 0 ? (
            <p>No results found.</p>
          ) : (
            <p>Loading...</p>
          )}
        </div>
      </div>
    </div>
  );
}