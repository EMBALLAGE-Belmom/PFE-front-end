'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import { Button, Label, TextInput, Card } from 'flowbite-react';
import { HiOutlineExclamationCircle, HiOutlinePencil } from 'react-icons/hi';
import SearchableSelect from '@/components/SearchableSelect';
import "@/app/fabrications/modify/[id]/page.css";
import { logout } from "@/app/lib/api";
import Navbar_Dashboard from '@/components/Navbar_Dashboard';

export default function FabricationModifyForm() {
  const router = useRouter();
  const { id } = useParams(); // Get fabrication ID from URL
  const [formData, setFormData] = useState({
    Produit: '',
    Produit_Fabriqué: '',
    Quantité: '',
    Type: ''
  });
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Options for Type field
  const typeOptions = [
    { value: '', label: 'Select a type' },
    { value: 'Produit Semi-Fini', label: 'Produit Semi-Fini' },
    { value: 'Matière Première', label: 'Matière Première' }
  ];

  // Check authentication and fetch products and fabrication data on mount
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }

    // Fetch products
    const fetchProducts = async () => {
      try {
        const response = await axios.get('http://127.0.0.1:8000/api/produits/', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const productOptions = response.data.map(product => ({
          value: product.id.toString(),
          label: product.name || `${product.Référence}`
        }));
        setProducts(productOptions);
      } catch (err) {
        setError('Failed to fetch products');
      }
    };

    // Fetch fabrication data
    const fetchFabrication = async () => {
      try {
        const response = await axios.get(`http://127.0.0.1:8000/api/fabrications/${id}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFormData({
          Produit: response.data.Produit.id.toString(),
          Produit_Fabriqué: response.data.Produit_Fabriqué.id.toString(),
          Quantité: response.data.Quantité.toString(),
          Type: response.data.Type
        });
      } catch (err) {
        setError('Failed to fetch fabrication data');
      }
    };

    fetchProducts();
    fetchFabrication();
  }, [router, id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      await axios.put(
        `http://127.0.0.1:8000/api/fabrications/${id}/`,
        {
          Produit: parseInt(formData.Produit),
          Produit_Fabriqué: parseInt(formData.Produit_Fabriqué),
          Quantité: parseInt(formData.Quantité),
          Type: formData.Type
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      setSuccess('Fabrication updated successfully!');
      router.push('/fabrications'); // Redirect to fabrications list or desired route
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update fabrication');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    return router.push("/login");
  };

  return (
    <div>
      <Navbar_Dashboard link="" logout={handleLogout} />
      <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-md shadow-lg">
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Modify Fabrication
            </h2>

            {error && (
              <div className="p-3 text-sm text-red-700 bg-red-100 rounded-lg dark:bg-red-900/30 dark:text-red-400 flex items-center">
                <HiOutlineExclamationCircle className="mr-2 h-5 w-5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 text-sm text-green-700 bg-green-100 rounded-lg dark:bg-green-900/30 dark:text-green-400 flex items-center">
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="Produit" value="Product" className="text-gray-700 dark:text-gray-300" />
                <div className="mt-1">
                  <SearchableSelect
                    id="Produit"
                    name="Produit"
                    value={formData.Produit}
                    onChange={handleInputChange}
                    options={products}
                    placeholder="Select a product"
                    required
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="Produit_Fabriqué" value="Manufactured Product" className="text-gray-700 dark:text-gray-300" />
                <div className="mt-1">
                  <SearchableSelect
                    id="Produit_Fabriqué"
                    name="Produit_Fabriqué"
                    value={formData.Produit_Fabriqué}
                    onChange={handleInputChange}
                    options={products}
                    placeholder="Select a manufactured product"
                    required
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="Quantité" value="Quantity" className="text-gray-700 dark:text-gray-300" />
                <div className="mt-1">
                  <TextInput
                    id="Quantité"
                    name="Quantité"
                    type="number"
                    value={formData.Quantité}
                    onChange={handleInputChange}
                    required
                    min="1"
                    placeholder="Enter quantity"
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="Type" value="Type" className="text-gray-700 dark:text-gray-300" />
                <div className="mt-1">
                  <SearchableSelect
                    id="Type"
                    name="Type"
                    value={formData.Type}
                    onChange={handleInputChange}
                    options={typeOptions}
                    placeholder="Select a type"
                    required
                    className="w-full"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                color="cyan"
                className="w-full transition-all duration-200"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    <span>Updating...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <HiOutlinePencil className="mr-2 h-5 w-5" />
                    <span>Update Fabrication</span>
                  </div>
                )}
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}