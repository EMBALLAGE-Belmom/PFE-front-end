'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import { Button, Label, TextInput, Card, Alert } from 'flowbite-react'; // Ensure Alert is imported
import { HiOutlineExclamationCircle, HiOutlinePencil } from 'react-icons/hi';
import SearchableSelect from '@/components/SearchableSelect';
import "@/app/fabrications/modify/[id]/page.css";
import { logout } from "@/app/lib/api";
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import Link from 'next/link';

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
  const [errorMessage, setErrorMessage] = useState(''); // Renamed for clarity
  const [showErrorAlert, setShowErrorAlert] = useState(false); // State for error alert visibility
  const [successMessage, setSuccessMessage] = useState(''); // Renamed for clarity
  const [showSuccessAlert, setShowSuccessAlert] = useState(false); // State for success alert visibility
  const [isLoading, setIsLoading] = useState(false);

  // Options for Type field
  const typeOptions = [
    { value: '', label: 'Sélectionner un type' },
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
        setErrorMessage('Échec de la récupération des produits.'); // Set error message
        setShowErrorAlert(true); // Show error alert
        if(err.response?.status === 401) {
          router.push('/login');
        }
      }
    };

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
        setErrorMessage('Échec de la récupération des données de fabrication.'); // Set error message
        setShowErrorAlert(true); // Show error alert
        if(err.response?.status === 401) {
          router.push('/login');
        }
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
    setErrorMessage(''); // Clear previous error
    setShowErrorAlert(false); // Hide previous error alert
    setSuccessMessage(''); // Clear previous success
    setShowSuccessAlert(false); // Hide previous success alert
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
      
      // Set success message and show alert
      setSuccessMessage('Fabrication mise à jour avec succès !');
      setShowSuccessAlert(true);

      // Automatically hide the success alert after 3 seconds and then navigate
      setTimeout(() => {
        setShowSuccessAlert(false);
        setSuccessMessage('');
        router.push('/fabrications'); // Redirect to fabrications list or desired route
      }, 3000); // 3 seconds
      
    } catch (err) {
      // Set error message and show alert
      setErrorMessage(err.response?.data?.detail || 'Échec de la mise à jour de la fabrication.');
      setShowErrorAlert(true);
      // Don't navigate on error, let the user see the error message
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div>
      <Navbar_Dashboard link="" logout={handleLogout} />
      <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-md shadow-lg">
          <Link href={`/fabrications`}> {/* Changed link to go to the main list */}
            <Button>Retourner à la liste des fabrications</Button>
          </Link>
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Modifier la Fabrication
            </h2>

            {/* Error Alert */}
            {showErrorAlert && (
              <Alert color="failure" onDismiss={() => { setErrorMessage(''); setShowErrorAlert(false); }} className="p-3">
                <HiOutlineExclamationCircle className="mr-2 h-5 w-5" />
                <span>{errorMessage}</span>
              </Alert>
            )}

            {/* Success Alert */}
            {showSuccessAlert && (
              <Alert color="success" withBorderAccent onDismiss={() => { setSuccessMessage(''); setShowSuccessAlert(false); }} className="p-3">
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
                    <span>Mise à jour en cours...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <HiOutlinePencil className="mr-2 h-5 w-5" />
                    <span>Mettre à jour la Fabrication</span>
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