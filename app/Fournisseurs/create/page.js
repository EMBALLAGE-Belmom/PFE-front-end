'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Button, Label, TextInput, Textarea, Spinner, Alert } from 'flowbite-react';
import { HiExclamationCircle, HiCheckCircle } from 'react-icons/hi';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { logout } from '@/app/lib/api';

export default function CreateFournisseurPage() {
  const [formData, setFormData] = useState({
    société: '',
    email: '',
    telephone: '',
    adresse: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const router = useRouter();

  useEffect(() => {
    // Check for accessToken in localStorage
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      router.push('/login'); // Redirect to login if not authenticated
    }
  }, [router]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    // Basic client-side validation
    if (!formData.société || !formData.email || !formData.telephone || !formData.adresse) {
      setError('Veuillez remplir tous les champs obligatoires.');
      setLoading(false);
      return;
    }

    try {
      const accessToken = localStorage.getItem('accessToken');
      await axios.post(
        'http://127.0.0.1:8000/api/clients/fournisseurs/',
        formData,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      setSuccess('Fournisseur créé avec succès !');
      setFormData({ société: '', email: '', telephone: '', adresse: '' }); // Reset form
      setTimeout(() => router.push('/fournisseurs'), 2000); // Redirect after 2 seconds
    } catch (err) {
      setError(err.response?.data?.message || 'Échec de la création du fournisseur. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleBack = () => {
    router.push('/Fournisseurs');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-300">
      <Navbar_Dashboard link="" logout={handleLogout} />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Créer un Fournisseur
          </h1>
          <Button
            onClick={handleBack}
            color="gray"
            className="mt-4 sm:mt-0 bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500 transition-colors duration-150"
          >
            Retour
          </Button>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 max-w-2xl mx-auto">
          {error && (
            <Alert color="failure" icon={HiExclamationCircle} className="mb-4">
              {error}
            </Alert>
          )}
          {success && (
            <Alert color="success" icon={HiCheckCircle} className="mb-4">
              {success}
            </Alert>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="société" value="Société" className="text-gray-900 dark:text-white" />
              <TextInput
                id="société"
                name="société"
                value={formData.société}
                onChange={handleInputChange}
                placeholder="Nom de la société"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="email" value="Email" className="text-gray-900 dark:text-white" />
              <TextInput
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="exemple@domaine.com"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="telephone" value="Téléphone" className="text-gray-900 dark:text-white" />
              <TextInput
                id="telephone"
                name="telephone"
                type="tel"
                value={formData.telephone}
                onChange={handleInputChange}
                placeholder="+33 123 456 789"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="adresse" value="Adresse" className="text-gray-900 dark:text-white" />
              <Textarea
                id="adresse"
                name="adresse"
                value={formData.adresse}
                onChange={handleInputChange}
                placeholder="Adresse complète"
                required
                rows={4}
                className="mt-1"
              />
            </div>
            <div className="flex justify-end space-x-4">
              <Button
                type="submit"
                color="blue"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors duration-150"
              >
                {loading ? <Spinner size="sm" className="mr-2" /> : 'Créer'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}