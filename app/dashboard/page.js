'use client';

import { useEffect, useState } from 'react';
import { getStocks, getProfile, logout } from '../lib/api';
import { useRouter } from 'next/navigation';
import { Card } from 'flowbite-react';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import dynamic from 'next/dynamic';

import 'simple-datatables/dist/style.css';

// Dynamically import ApexCharts (SSR-safe)
const ApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

export default function Dashboard() {
  const [stocks, setStocks] = useState([]);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const router = useRouter();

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
      color: '#1A56DB', // Tailwind blue-700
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
    },
    tooltip: {
      enabled: true,
      x: {
        show: false,
      },
    },
    fill: {
      type: 'gradient',
      gradient: {
        opacityFrom: 0.55,
        opacityTo: 0,
        shade: '#1C64F2',
        gradientToColors: ['#1C64F2'],
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      width: 6,
      curve: 'smooth',
    },
    grid: {
      show: false,
      strokeDashArray: 4,
      padding: {
        left: 2,
        right: 2,
        top: 0,
      },
    },
    xaxis: {
      categories: chartCategories,
      labels: {
        show: false,
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },
    yaxis: {
      show: false,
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
      <Card className="p-6 shadow-md bg-white dark:bg-gray-800 mb-6">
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

      {/* 🧾 Stock Transactions */}
      <div className="p-4">
        <h2 className="text-xl font-semibold mb-2">Stock Transactions</h2>
        <ul className="space-y-2 mb-6">
          {stocks.map((stock) => (
            <li
              key={stock.id}
              className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg shadow-sm"
            >
              <span className="font-medium">{stock.Produit?.Référence ?? 'N/A'}</span> –{' '}
              {stock.Movement} – {stock.quantite} units
            </li>
          ))}
        </ul>

        {error && <p className="text-red-600 mt-4">{error}</p>}
      </div>
    </div>
  );
}
