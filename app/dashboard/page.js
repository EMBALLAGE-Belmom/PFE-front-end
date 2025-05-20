'use client';

import { useEffect, useState } from 'react';
import { getStocks, getProfile, logout } from '../lib/api';
import { useRouter } from 'next/navigation';
import { Card } from 'flowbite-react';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import dynamic from 'next/dynamic';
import "@/app/dashboard/page.css";    
import 'simple-datatables/dist/style.css';
// Dynamically import ApexCharts (SSR-safe)
const ApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

export default function Dashboard() {
  const [stocks, setStocks] = useState([]);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Function to check if dark mode is active based on system preference and/or class
    const checkDarkMode = () => {
      // Check for system preference
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      // Check if the page has .dark class (for manual override)
      const pageHasDarkClass = document.documentElement.classList.contains('dark');
      
      // Set dark mode if either system prefers it or page has the class
      setIsDarkMode(systemPrefersDark || pageHasDarkClass);
    };

    // Initial check
    checkDarkMode();

    // Listen for system preference changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => checkDarkMode();
    mediaQuery.addEventListener('change', handleChange);

    // Also set up mutation observer to watch for dark mode class changes
    const observer = new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        if (mutation.attributeName === 'class') {
          checkDarkMode();
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });

    // Clean up listeners on component unmount
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const stockData = await getStocks();
        console.log('Stock Data:', stockData)
        const profileData = await getProfile();
        setStocks(stockData);
        setProfile(profileData);
      } catch (err) {
        setError('Failed to load data');
        router.push('/login');
      }
    };
    fetchData();
  }, [router]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Generate chart categories (Référence) and series (quantité)
  const chartCategories = stocks.map((stock) => stock.Produit?.Référence ?? 'Unknown');
  const chartSeries = [
    {
      name: 'Stock Quantity',
      data: stocks.map((stock) => stock.quantite),
      color: isDarkMode ? '#60A5FA' : '#1A56DB', // Blue-400 for dark mode, Blue-700 for light mode
    },
  ];

  const chartOptions = {
    chart: {
      height: '100%',
      maxWidth: '100%',
      type: 'area',
      fontFamily: 'Inter, sans-serif',
      dropShadow: {
        enabled: false,
      },
      toolbar: {
        show: false,
      },
      background: 'transparent', // Use transparent to inherit from container
    },
    tooltip: {
      enabled: true,
      x: {
        show: false,
      },
      theme: isDarkMode ? 'dark' : 'light',
    },
    fill: {
      type: 'gradient',
      gradient: {
        opacityFrom: 0.55,
        opacityTo: 0,
        shade: isDarkMode ? '#60A5FA' : '#1C64F2', // Blue-400 for dark mode
        gradientToColors: [isDarkMode ? '#60A5FA' : '#1C64F2'],
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      width: 6,
      curve: 'smooth',
      colors: [isDarkMode ? '#60A5FA' : '#1C64F2'], // Match with series color
    },
    grid: {
      show: true,
      strokeDashArray: 4,
      padding: {
        left: 2,
        right: 2,
        top: 0,
      },
      borderColor: isDarkMode ? '#374151' : '#E5E7EB', // Gray-700 for dark mode, Gray-200 for light
    },
    xaxis: {
      categories: chartCategories,
      labels: {
        show: true,
        style: {
          colors: isDarkMode ? '#D1D5DB' : '#6B7280', // Gray-300 for dark mode, Gray-500 for light
          fontSize: '12px',
        },
        rotateAlways: false,
        hideOverlappingLabels: true,
        trim: true,
        maxHeight: 120,
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: true,
      },
    },
    yaxis: {
      show: true,
      labels: {
        style: {
          colors: isDarkMode ? '#D1D5DB' : '#6B7280', // Gray-300 for dark mode, Gray-500 for light
        },
      },
    },
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen dark:bg-gray-900 dark:text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-300">
      <Navbar_Dashboard link="" logout={handleLogout} />

      <div className="flex justify-between items-center p-4">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-2xl mb-6">
          Welcome, <span className="font-semibold">{profile.username}</span>!
        </p>
      </div>

      {/* 📈 ApexCharts Area Chart */}
      <div className='w-full place-content-center place-items-center'>
      <Card className="p-6 shadow-md bg-white dark:bg-gray-800 mb-6 card-chart">
        <div className="mb-4">
          <h5 className="text-lg font-semibold text-gray-900 dark:text-white">
            Stock Quantities Over Products
          </h5>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Visual representation of product quantities
          </p>
        </div>
        <div className="h-64">
          <ApexChart options={chartOptions} series={chartSeries} type="area" height="100%" />
        </div>
      </Card>

     </div>


     
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
    <Card href="#" className="max-w-sm w-full">
      <h5 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
       Gestion de Produits
      </h5>
      <p className="font-normal text-gray-700 dark:text-gray-400">
        Here are the biggest enterprise technology acquisitions of 2021 so far, in reverse chronological order.
      </p>
    </Card>  
    <Card href="#" className="max-w-sm">
      <h5 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
       Gestion de stock
      </h5>
      <p className="font-normal text-gray-700 dark:text-gray-400">
        Here are the biggest enterprise technology acquisitions of 2021 so far, in reverse chronological order.
      </p>
    </Card>  <Card href="#" className="max-w-sm">
      <h5 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
       Gestion de commandes de ventes
      </h5>
      <p className="font-normal text-gray-700 dark:text-gray-400">
        Here are the biggest enterprise technology acquisitions of 2021 so far, in reverse chronological order.
      </p>
    </Card> 
     <Card href="#" className="max-w-sm">
      <h5 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
       Gestion de commandes d&apos;achats
      </h5>
      <p className="font-normal text-gray-700 dark:text-gray-400">
        Here are the biggest enterprise technology acquisitions of 2021 so far, in reverse chronological order.
      </p>
    </Card>  
    <Card href="#" className="max-w-sm">
      <h5 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
       Gestion de Fabrications
      </h5>
      <p className="font-normal text-gray-700 dark:text-gray-400">
        Here are the biggest enterprise technology acquisitions of 2021 so far, in reverse chronological order.
      </p>
    </Card>  

    <Card href='#' onClick={()=>{return router.push('/Clients')}} className="max-w-sm">
      <h5 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
       Gestion des clients 
      </h5>
      <p className="font-normal text-gray-700 dark:text-gray-400">
        Here are the biggest enterprise technology acquisitions of 2021 so far, in reverse chronological order.
      </p>
    </Card>
    <Card href="#" className="max-w-sm">
      <h5 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
       Gestion des Fournisseurs
      </h5>
      <p className="font-normal text-gray-700 dark:text-gray-400">
        Here are the biggest enterprise technology acquisitions of 2021 so far, in reverse chronological order.
      </p>
    </Card>
        <Card href="#" className="max-w-sm">
      <h5 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
       Gestion des déchets
      </h5>
      <p className="font-normal text-gray-700 dark:text-gray-400">
        Here are the biggest enterprise technology acquisitions of 2021 so far, in reverse chronological order.
      </p>
    </Card>

      </div>
    </div>
  );
}