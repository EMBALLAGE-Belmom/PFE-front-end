'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Button, Label, TextInput, Card, Alert } from 'flowbite-react'; // Import Alert here
import { HiOutlineExclamationCircle, HiOutlinePlus } from 'react-icons/hi';
import SearchableSelect from '@/components/SearchableSelect';
import "@/app/fabrications/create/page.css";
import { logout } from "@/app/lib/api";
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import Link from 'next/link';

export default function FabricationForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    Produit: '',
    Produit_Fabriqué: '',
    Quantité: '',
    Type: ''
  });
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  // State for success alert
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Options for Type field
  const typeOptions = [
    { value: '', label: 'Sélectionner un type' },
    { value: 'Produit Semi-Fini', label: 'Produit Semi-Fini' },
    { value: 'Matière Première', label: 'Matière Première' }
  ];

  // Check authentication and fetch products on mount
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
        // Transform products into options format for SearchableSelect
        const productOptions = response.data.map(product => ({
          value: product.id.toString(),
          label: product.name || `${product.Référence}`
        }));
        setProducts(productOptions);
      } catch (err) {
        setError('Échec de la récupération des produits');
        if (err.response?.status === 401) {
          router.push('/login');
        }
      }
    };

    fetchProducts();
  }, [router]);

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
    setShowSuccessAlert(false); // Hide any previous alerts
    setIsLoading(true);

    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      await axios.post(
        'http://127.0.0.1:8000/api/fabrications/',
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
      // Reset form after successful submission
      setFormData({
        Produit: '',
        Produit_Fabriqué: '',
        Quantité: '',
        Type: ''
      });
      
      // Set success message and show alert
      setSuccessMessage('Fabrication créée avec succès !');
      setShowSuccessAlert(true);

      // Automatically hide the success alert after 3 seconds
      setTimeout(() => {
        setShowSuccessAlert(false);
        setSuccessMessage(''); // Clear message
        router.push('/fabrications'); // Navigate after the alert is shown for a moment
      }, 3000); // 3 seconds
      
    } catch (err) {
      setError(err.response?.data?.detail || 'Échec de la création de la fabrication');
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
          <Link href="/fabrications">
            <Button>Retourner à la liste des fabrications</Button> {/* Changed text for clarity */}
          </Link>
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Créer une Fabrication
            </h2>

            {/* Error Alert */}
            {error && (
              <Alert color="failure" onDismiss={() => setError('')} className="p-3"> {/* Added onDismiss for manual close */}
                <HiOutlineExclamationCircle className="mr-2 h-5 w-5" />
                <span>{error}</span>
              </Alert>
            )}

            {/* Success Alert - Conditionally rendered based on state */}
            {showSuccessAlert && (
              <Alert color="success" withBorderAccent onDismiss={() => setShowSuccessAlert(false)} className="p-3">
                <span>
                  <span className="font-medium">Succès !</span> {successMessage}
                </span>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="Produit" value="Produit" className="text-gray-700 dark:text-gray-300" />
                <div className="mt-1">
                  <SearchableSelect
                    id="Produit"
                    name="Produit"
                    tooltipContent="Sélectionner un produit depuis lequel on peut fabriquer"
                    value={formData.Produit}
                    onChange={handleInputChange}
                    options={products}
                    placeholder="Sélectionner un produit"
                    required
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="Produit_Fabriqué" value="Produit Fabriqué" className="text-gray-700 dark:text-gray-300" />
                <div className="mt-1">
                  <SearchableSelect
                    id="Produit_Fabriqué"
                    name="Produit_Fabriqué"
                    value={formData.Produit_Fabriqué}
                    onChange={handleInputChange}
                    options={products}
                    tooltipContent="Sélectionner un produit à fabriquer"
                    placeholder="Sélectionner un produit fabriqué"
                    required
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="Quantité" value="Quantité" className="text-gray-700 dark:text-gray-300" />
                <div className="mt-1">
                  <TextInput
                    id="Quantité"
                    name="Quantité"
                    type="number"
                    value={formData.Quantité}
                    onChange={handleInputChange}
                    required
                    min="1"
                    placeholder="Entrez la quantité"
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
                    placeholder="Sélectionner un type"
                    tooltipContent="Sélectionner le type de produit depuis lequel on va fabriquer"
                    required
                    className="w-full"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                color="blue"
                className="w-full transition-all duration-200"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    <span>Création en cours...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <HiOutlinePlus className="mr-2 h-5 w-5" />
                    <span>Créer la Fabrication</span>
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