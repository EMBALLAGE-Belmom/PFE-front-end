'use client';

import { getStocks, getProfile, logout } from '../lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Button, Dropdown, DropdownItem } from 'flowbite-react';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Papa from 'papaparse';

export default function Stocks() {
  const [stocks, setStocks] = useState([]);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [movementFilter, setMovementFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const stockData = await getStocks();
        const profileData = await getProfile();
        setStocks(stockData);
        setProfile(profileData);
      } catch (err) {
        setError('Failed to load data');
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [router]);

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login');
    } catch (err) {
      setError('Failed to logout');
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
      setError('No data to export');
      setTimeout(() => setError(''), 3000); // Clear error after 3 seconds
      return;
    }

    setLoading(true); // Show loading state
    try {
      if (format === 'csv') {
        const csvData = filteredStocks.map((stock) => ({
          Référence: stock.Produit?.Référence || 'N/A',
          Nom: stock.Produit?.nom || 'N/A',
          Mouvement: stock.Movement || 'N/A',
          Quantité: stock.quantite ?? 0,
          Date: new Date(stock.date_mouvement).toLocaleDateString() || 'N/A',
          Heure: new Date(stock.date_mouvement).toLocaleTimeString() || 'N/A',
          Commande: stock.linked_command_name || '',
          Cost: stock.Produit?.cost ?? 'N/A', // Updated to use Produit.cost
          'Quantité du stock': stock.Produit?.quantite ?? 'N/A', // Produit Quantité
        }));

        const csv = Papa.unparse(csvData, {
          quotes: true, // Ensure fields with commas are quoted
          delimiter: ',', // Standard CSV delimiter
          header: true, // Include headers
          encoding: 'utf-8', // Support special characters
        });

        const BOM = '\uFEFF'; // UTF-8 BOM for Excel compatibility
        const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `stocks_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(link.href); // Clean up
      } else if (format === 'pdf') {
        const doc = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4',
        });

        // Set default font (Helvetica supports basic Latin characters)
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(14);
        doc.text('Stock Transactions', 14, 10);

        const rows = filteredStocks.map((stock) => [
          stock.Produit?.Référence || 'N/A',
          stock.Produit?.nom || 'N/A',
          stock.Movement || 'N/A',
          stock.quantite ?? 0,
          new Date(stock.date_mouvement).toLocaleDateString() || 'N/A',
          stock.linked_command_name || '',
          stock.Produit?.cost ?? 'N/A', // Updated to use Produit.cost
          stock.Produit?.quantite ?? 'N/A', // Produit Quantité
        ]);

        doc.autoTable({
          head: [['Référence', 'Nom', 'Mouvement', 'Quantité', 'Date', 'Commande', 'Cost', 'Quantité du stock']], // Updated headers
          body: rows,
          startY: 20,
          styles: { fontSize: 8, cellPadding: 2, overflow: 'linebreak' }, // Prevent text overflow
          columnStyles: {
            0: { cellWidth: 25 }, // Référence
            1: { cellWidth: 40 }, // Nom (wider for long names)
            2: { cellWidth: 20 }, // Mouvement
            3: { cellWidth: 15 }, // Quantité
            4: { cellWidth: 20 }, // Date
            5: { cellWidth: 25 }, // Commande
            6: { cellWidth: 15 }, // Cost
            7: { cellWidth: 20 }, // Quantité du stock
          },
          margin: { top: 20, left: 14, right: 14 },
          didParseCell: (data) => {
            // Normalize Unicode characters
            data.cell.text = data.cell.text.map((text) =>
              text.normalize('NFC')
            );
          },
        });

        doc.save(`stocks_${new Date().toISOString().split('T')[0]}.pdf`);
      }
    } catch (err) {
      setError(`Failed to export ${format.toUpperCase()}: ${err.message}`);
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false); // Hide loading state
    }
  };

  if (loading && !stocks.length) {
    return (
      <div className="flex justify-center items-center h-screen dark:bg-gray-900 dark:text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
      <Navbar_Dashboard link="/dashboard" logout={handleLogout} />
      <div className="max-w-6xl mx-auto p-4">
        {loading && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        )}
        <div className="p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
          {error && (
            <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 dark:bg-red-900 dark:text-red-200 rounded-lg" role="alert">
              <span className="font-medium">Error!</span> {error}
            </div>
          )}
          <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
            <Button onClick={() => router.push('/dashboard')} pill>
              Back to Dashboard
            </Button>
            <h1 className="text-2xl font-bold">Stock Transactions</h1>
            <Dropdown label={loading ? 'Exporting...' : 'Export'} pill disabled={loading}>
              <DropdownItem onClick={() => handleExport('csv')}>Export as CSV</DropdownItem>
              <DropdownItem onClick={() => handleExport('pdf')}>Export as PDF</DropdownItem>
            </Dropdown>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <input
              type="text"
              placeholder="Search by product, reference, or movement"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-lg text-sm text-gray-900 dark:text-white"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              value={movementFilter}
              onChange={(e) => setMovementFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-lg text-sm text-gray-900 dark:text-white"
            >
              <option value="">All Movements</option>
              <option value="Entrée">Entrée</option>
              <option value="Sortie">Sortie</option>
            </select>
            <input
              type="date"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-lg text-sm text-gray-900 dark:text-white"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <input
              type="date"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-lg text-sm text-gray-900 dark:text-white"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          {/* Table */}
          {filteredStocks.length === 0 ? (
            <div className="p-4 mb-4 text-sm text-blue-700 bg-blue-100 dark:bg-blue-900 dark:text-blue-200 rounded-lg" role="alert">
              No stock transactions match your filters.
            </div>
          ) : (
            <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
              <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-300">
                  <tr>
                    <th className="px-6 py-3">Product</th>
                    <th className="px-6 py-3">Movement</th>
                    <th className="px-6 py-3">Quantity</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStocks.map((stock) => (
                    <tr key={stock.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600">
                      <td className="px-6 py-4">{stock.Produit?.Référence || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            stock.Movement === 'Sortie'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {stock.Movement}
                        </span>
                      </td>
                      <td className="px-6 py-4">{stock.quantite} units</td>
                      <td className="px-6 py-4">{new Date(stock.date_mouvement).toLocaleDateString()}</td>
                      <td className="px-6 py-4">
                        <Link href={`/stocks/${stock.id}`}>
                          <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-1 px-3 rounded-full text-xs">
                            View Details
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