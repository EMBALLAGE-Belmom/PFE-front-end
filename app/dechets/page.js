"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Table, TextInput, Dropdown, DropdownItem, TableBody, TableCell, TableRow, TableHead, TableHeadCell, Modal,ModalHeader,ModalBody } from 'flowbite-react';
import axios from 'axios';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import Papa from 'papaparse';
import { HiPencilAlt, HiTrash, HiExclamationCircle } from 'react-icons/hi';

// Custom date formatting function
const formatDate = (date) => {
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${month}/${day}/${year} ${hours}:${minutes}`;
};

export default function DechetsList() {
  const [dechets, setDechets] = useState([]);
  const [filteredDechets, setFilteredDechets] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [theme, setTheme] = useState('system');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [dechetToDelete, setDechetToDelete] = useState(null);
  const router = useRouter();

  // Handle theme toggle
  useEffect(() => {
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.toggle('dark', prefersDark);
    } else {
      document.documentElement.classList.toggle('dark', theme === 'dark');
    }
  }, [theme]);

  // Fetch déchets data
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
          setError('Failed to fetch déchets');
          setTimeout(() => setError(''), 3000);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDechets();
  }, [router]);

  // Handle search and date filtering
  useEffect(() => {
    let filtered = [...dechets];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter((dechet) =>
        (dechet.Produit.nom?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (dechet.Produit.Référence?.toLowerCase() || '').includes(searchTerm.toLowerCase())
      );
    }

    // Filter by date range
    const matchesStartDate = startDate ? new Date(startDate) : null;
    const matchesEndDate = endDate ? new Date(endDate) : null;

    if (matchesStartDate || matchesEndDate) {
      filtered = filtered.filter((dechet) => {
        const creationDate = new Date(dechet.date_de_création);
        const endDateAdjusted = matchesEndDate ? new Date(matchesEndDate) : null;
        if (endDateAdjusted) {
          endDateAdjusted.setHours(23, 59, 59, 999);
        }
        return (
          (!matchesStartDate || creationDate >= matchesStartDate) &&
          (!endDateAdjusted || creationDate <= endDateAdjusted)
        );
      });
    }

    setFilteredDechets(filtered);
  }, [searchTerm, startDate, endDate, dechets]);

  // Handle delete confirmation modal
  const confirmDelete = (dechetId) => {
    setDechetToDelete(dechetId);
    setShowDeleteModal(true);
  };

  // Handle delete déchet
  const handleDelete = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      await axios.delete(`http://127.0.0.1:8000/api/déchets/${dechetToDelete}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Update local state
      setDechets(dechets.filter(dechet => dechet.id !== dechetToDelete));
      setSuccess('Déchet deleted successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to delete déchet');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
      setDechetToDelete(null);
    }
  };

  // Handle modify déchet
  const handleModify = (id) => {
    router.push(`/dechets/modify/${id}`);
  };

  // Handle CSV export
  const handleExport = async (format) => {
    if (filteredDechets.length === 0) {
      setError('No data to export');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setLoading(true);
    try {
      if (format === 'csv') {
        const csvData = filteredDechets.map((dechet) => ({
          ID: dechet.id,
          'Product Name': dechet.Produit?.nom || 'N/A',
          Reference: dechet.Produit?.Référence || 'N/A',
          Quantity: dechet.quantite ?? 0,
          'Unit Price': dechet.Produit?.prix_unitaire ?? 'N/A',
          Cost: dechet.Produit?.cost ?? 'N/A',
          'Creation Date': formatDate(dechet.date_de_création) || 'N/A',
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
        link.download = `dechets_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
      }
    } catch (err) {
      setError(`Failed to export CSV: ${err.message}`);
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
      <Navbar_Dashboard link="" logout="" />
      <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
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
          {success && (
            <div className="p-4 mb-4 text-sm text-green-700 bg-green-100 dark:bg-green-900 dark:text-green-200 rounded-lg" role="alert">
              <span className="font-medium">Success!</span> {success}
            </div>
          )}
          <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
            <Button
              color="blue"
              onClick={() => router.push('/dechets/create')}
            >
              Create New Déchet
            </Button>
            <h1 className="text-2xl font-bold">Déchets List</h1>
            <Dropdown label={loading ? 'Exporting...' : 'Export'} pill disabled={loading}>
              <DropdownItem onClick={() => handleExport('csv')}>Export as CSV</DropdownItem>
            </Dropdown>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <TextInput
              type="text"
              placeholder="Search by name or reference..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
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
          {filteredDechets.length === 0 ? (
            <div className="p-4 mb-4 text-sm text-blue-700 bg-blue-100 dark:bg-blue-900 dark:text-blue-200 rounded-lg" role="alert">
              No déchets match your filters.
            </div>
          ) : (
            <div className="relative overflow-x-auto shadow-md rounded-lg">
              <Table hoverable className="w-full">
                <TableHead>
                  <TableHeadCell className="bg-gray-200 dark:bg-gray-700">ID</TableHeadCell>
                  <TableHeadCell className="bg-gray-200 dark:bg-gray-700">Product Name</TableHeadCell>
                  <TableHeadCell className="bg-gray-200 dark:bg-gray-700">Reference</TableHeadCell>
                  <TableHeadCell className="bg-gray-200 dark:bg-gray-700">Quantity</TableHeadCell>
                  <TableHeadCell className="bg-gray-200 dark:bg-gray-700">Unit Price</TableHeadCell>
                  <TableHeadCell className="bg-gray-200 dark:bg-gray-700">Cost</TableHeadCell>
                  <TableHeadCell className="bg-gray-200 dark:bg-gray-700">Creation Date</TableHeadCell>
                  <TableHeadCell className="bg-gray-200 dark:bg-gray-700">Actions</TableHeadCell>
                </TableHead>
                <TableBody className="divide-y">
                  {filteredDechets.map((dechet) => (
                    <TableRow key={dechet.id} className="bg-white dark:bg-gray-800">
                      <TableCell>{dechet.id}</TableCell>
                      <TableCell>{dechet.Produit?.nom || 'N/A'}</TableCell>
                      <TableCell>{dechet.Produit?.Référence || 'N/A'}</TableCell>
                      <TableCell>{dechet.quantite ?? 0}</TableCell>
                      <TableCell>{dechet.Produit?.prix_unitaire ?? 'N/A'} MAD</TableCell>
                      <TableCell>{dechet.Produit?.cost ?? 'N/A'} MAD</TableCell>
                      <TableCell>{formatDate(dechet.date_de_création)}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            size="xs"
                            color="blue"
                            onClick={() => handleModify(dechet.id)}
                            className="px-2 py-1"
                          >
                            <HiPencilAlt className="mr-1 h-4 w-4" />
                            Modify
                          </Button>
                          <Button
                            size="xs"
                            color="failure"
                            onClick={() => confirmDelete(dechet.id)}
                            className="px-2 py-1"
                          >
                            <HiTrash className="mr-1 h-4 w-4" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} size="md" popup>
        <ModalHeader />
        <ModalBody>
          <div className="text-center">
            <HiExclamationCircle className="mx-auto mb-4 h-14 w-14 text-gray-400 dark:text-gray-200" />
            <h3 className="mb-5 text-lg font-normal text-gray-500 dark:text-gray-400">
              Are you sure you want to delete this déchet?
            </h3>
            <div className="flex justify-center gap-4">
              <Button color="failure" onClick={handleDelete}>
                Yes, I'm sure
              </Button>
              <Button color="gray" onClick={() => setShowDeleteModal(false)}>
                No, cancel
              </Button>
            </div>
          </div>
        </ModalBody>
      </Modal>
    </div>
  );
}