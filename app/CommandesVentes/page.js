'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, Spinner, Button } from 'flowbite-react';
import { HiOutlineDocumentText,HiPlus } from 'react-icons/hi';
import { FaShoppingCart } from 'react-icons/fa';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { useRouter } from 'next/navigation';
import { logout } from '@/app/lib/api';
import Link from 'next/link';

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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();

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
          throw new Error('No authentication token found');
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
      } catch (err) {
        if (err.response?.status === 401) {
          setError('Unauthorized: Please log in or refresh your token');
          setTimeout(() => {
            router.push('/login');
          }, 4000);
        } else {
          setError('Failed to fetch orders: ' + (err.response?.data?.detail || err.message));
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCommandes();
  }, [router]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-fr', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
      <Navbar_Dashboard link="" logout={handleLogout} />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
<h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center">
          <FaShoppingCart className="mr-2" />
          Commandes de ventes
        </h1>
        <div className="flex space-x-2">
        <Button onClick={()=>router.push("/CommandesVentes/create")}>
          <HiPlus className="mx-2" />
    
         Ajouter Commande d&apos;achat
        </Button>
              </div>
            </div>
        {error && (
          <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-red-800/20 dark:text-red-400">
            <span className="font-medium">Error!</span> {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center p-4">
            <Spinner size="lg" />
            <span className="ml-2 text-gray-900 dark:text-white">Loading...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {commandes.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 col-span-full text-center">
                No sales orders found.
              </p>
            ) : (
              commandes.map((commande) => (
                <Link href={`/CommandesVentes/${commande.id}`} key={commande.id}>
                  <Card className="hover:shadow-lg transition-shadow duration-300">
                    <div className="flex items-center space-x-3">
                      <HiOutlineDocumentText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {commande.nom_commande}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {formatDate(commande.date_creation)}
                        </p>
                      </div>
                    </div>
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