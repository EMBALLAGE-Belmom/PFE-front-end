'use client';
import { useEffect, useState } from 'react';
import { getFabricationById, logout } from '../../lib/api';
import { useRouter, useParams } from 'next/navigation';
import { Card, Button, Spinner, Alert, Badge } from 'flowbite-react';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';

export default function FabricationDetail() {
  const [fabrication, setFabrication] = useState(null);
  const [error, setError] = useState('');
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  useEffect(() => {
    const fetchFabrication = async () => {
      try {
        const fabricationData = await getFabricationById(id);
        setFabrication(fabricationData);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Fabrication not found');
        } else {
          setError('Failed to load fabrication details');
          router.push('/login');
        }
      }
    };
    fetchFabrication();
  }, [id, router]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (!fabrication && !error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner aria-label="Loading fabrication details" size="xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <Alert color="failure" >
          <span className="font-medium">Error!</span> {error}
        </Alert>
      </div>
    );
  }

  return (
    <div>
    <Navbar_Dashboard link="" logout={handleLogout}/>
    <div className="max-w-4xl mx-auto p-4">
      <Card className="shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Fabrication Details
          </h1>
          
        </div>
        <div className="space-y-4">
          <div className="flex items-center">
            <Badge color="info" className="mr-2">ID</Badge>
            <span className="text-lg text-gray-700 dark:text-gray-300">{fabrication.id}</span>
          </div>
          <div className="flex items-center">
            <Badge color="info" className="mr-2">Product</Badge>
            <span className="text-lg text-gray-700 dark:text-gray-300">
              {fabrication.Produit?.Référence || 'N/A'}
            </span>
          </div>
          <div className="flex items-center">
            <Badge color="info" className="mr-2">Manufactured Product</Badge>
            <span className="text-lg text-gray-700 dark:text-gray-300">
              {fabrication.Produit_Fabriqué?.Référence || 'N/A'}
            </span>
          </div>
          <div className="flex items-center">
            <Badge color="info" className="mr-2">Quantity</Badge>
            <span className="text-lg text-gray-700 dark:text-gray-300">{fabrication.Quantité}</span>
          </div>
          <div className="flex items-center">
            <Badge color="info" className="mr-2">Date</Badge>
            <span className="text-lg text-gray-700 dark:text-gray-300">
              {new Date(fabrication.date_de_fabrication).toLocaleDateString()}
            </span>
          </div>
          {fabrication.Type && (
            <div className="flex items-center">
              <Badge color="info" className="mr-2">Type</Badge>
              <span className="text-lg text-gray-700 dark:text-gray-300">{fabrication.Type}</span>
            </div>
          )}
        </div>
        <div className="flex justify-end mt-6">
          <Button
            color="blue"
            onClick={() => router.push('/dashboard')}
            pill
            className="flex items-center"
          >
            Back to Dashboard
          </Button>
        </div>
      </Card>
    </div>
    </div>
  );
}