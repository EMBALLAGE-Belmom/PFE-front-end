'use client';
import { useEffect, useState } from 'react';
import { getStockById, logout } from '../../lib/api';
import { useRouter, useParams } from 'next/navigation';
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "flowbite-react";
 import { HiCube } from "react-icons/hi2";
 import { HiMiniCurrencyDollar } from "react-icons/hi2";

import { Card, Badge, Tooltip } from 'flowbite-react';
import { HiCheckCircle, HiXCircle, HiArrowLeft, HiTrash, HiInformationCircle, HiCurrencyDollar, HiPencil } from 'react-icons/hi';
import axios from 'axios';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';

// Log imports to debug
console.log('Imported components:', { Button, Card, Modal, HiCheckCircle, HiXCircle });

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://exotic-collie-alive.ngrok-free.app/api',
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('accessToken') : ''}`,
    'ngrok-skip-browser-warning': 'true',
  },
});

export default function StockDetail() {
  const [stock, setStock] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState({ success: false, error: false, message: '' });
  const [openModal, setOpenModal] = useState(false);
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  console.log('Rendering StockDetail with id:', id);

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const stockData = await getStockById(id);
        setStock(stockData);
      } catch (err) {
        setError('Failed to load stock details');
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };
    fetchStock();
  }, [id, router]);

  const handleDelete = () => {
    console.log('Opening delete confirmation modal for stock ID:', id);
    setOpenModal(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/stocks/${id}/`);
      setStatus({ success: true, error: false, message: 'Stock transaction deleted successfully!' });
      setOpenModal(false);
      setTimeout(() => router.push('/stocks'), 2000);
    } catch (err) {
      const errorMessage = err.response?.data?.detail || 'Failed to delete stock transaction';
      setStatus({ success: false, error: true, message: errorMessage });
      setOpenModal(false);
      if (err.response?.status === 401) {
        setTimeout(() => router.push('/login'), 2000);
      }
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading stock details...</p>
        </div>
      </div>
    );
  }

  if (!stock) return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
      <HiInformationCircle className="w-16 h-16 text-blue-600 mb-4" />
      <h2 className="text-xl font-semibold text-gray-800 dark:text-white">No stock available</h2>
      <Button color="blue" onClick={() => router.push('/stocks')} className="mt-4">
        Return to Stock List
      </Button>
    </div>
  );

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      <Navbar_Dashboard link="/dashboard" logout={handleLogout} />
      
      <div className="max-w-4xl mx-auto p-6 my-8">
        <div className="flex items-center justify-between mb-6">
          <Button 
            color="light" 
            onClick={() => router.push('/stocks')} 
            className="flex items-center gap-2 hover:bg-gray-200 transition-colors"
          >
            <HiArrowLeft className="w-5 h-5" />
            <span>Retournez à liste des transactions</span>
          </Button>
          
          <div className="flex gap-3">
                          <Button 
              color="info" 
              onClick={() => router.push(`/stocks/modify/${id}`)} 
              className="flex items-center gap-2"
              pill
            >
              <HiPencil className="w-5 h-5" />
              <span>Modify</span>
            </Button>
            
            <Button 
              color="failure" 
              onClick={handleDelete} 
              className="flex items-center gap-2"
              pill
            >
              <HiTrash className="w-5 h-5" />
              <span>Delete</span>
            </Button>
          </div>
        </div>
        
        <Card className="overflow-hidden shadow-lg border-none">
          <div className="border-b pb-4 mb-4">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Stock Transaction
              </h1>
              <Badge 
                color={stock.Movement === 'Entrée' ? 'failure' : 'success'} 
                size="lg"
                className="px-3 py-1.5 text-sm font-medium"
              >
                {stock.Movement}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">ID: {id}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center">
                <span className="font-medium text-gray-600 dark:text-gray-300 w-32">Produit:</span>
                <span className="text-gray-800 dark:text-white">{stock.Produit.Référence}</span>
              </div>
              
              <div className="flex items-center">
                <span className="font-medium text-gray-600 dark:text-gray-300 w-32">Prix:</span>
                <span className="flex items-center text-gray-800 dark:text-white">
                  <HiCurrencyDollar className="text-green-500 mr-1" />
                  {stock.Produit.prix_unitaire} MAD
                </span>
              </div>
              
              <div className="flex items-center">
                <span className="font-medium text-gray-600 dark:text-gray-300 w-32">Coût du Produit:</span>
                <span className="flex items-center text-gray-800 dark:text-white">
                  <HiCurrencyDollar className="text-amber-500 mr-1" />
                  {stock.Produit.cost} MAD
                </span>
              </div>
              <div className="flex items-center">
                <span className="font-medium text-gray-600 dark:text-gray-300 w-32">Stock:</span>
                <span className="flex items-center text-gray-800 dark:text-white">
                  <HiCube className="text-orange-300 mr-1" />
                {stock.Produit.quantite} Unités
                </span>
              </div>
              
              <div className="flex items-center">
                <span className="font-medium text-gray-600 dark:text-gray-300 w-32">Type:</span>
                <Badge color="indigo" className="font-normal">
                  {stock.Type.nom}
                </Badge>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center">
                <span className="font-medium text-gray-600 dark:text-gray-300 w-32">Quantité:</span>
                <span className="text-gray-800 dark:text-white font-semibold">{stock.quantite}</span>
              </div>
              
              <div className="flex items-center">
                <span className="font-medium text-gray-600 dark:text-gray-300 w-32">Date:</span>
                <span className="text-gray-800 dark:text-white">
                  {new Date(stock.date_mouvement).toLocaleString()}
                </span>
              </div>
              
               <div className="flex items-center">
                <span className="font-medium text-gray-600 dark:text-gray-300 w-32">Coût du Produit:</span>
                <span className="flex items-center text-gray-800 dark:text-white">
                  <HiCurrencyDollar className="text-red-400 mr-1" />
                  {stock.cost} MAD
                </span> 
              </div>
              
              {stock.linked_command_name && (
                <div className="flex items-center">
                  <span className="font-medium text-gray-600 dark:text-gray-300 w-32">Commande lié:</span>
                  <Badge color="purple">
                    {stock.linked_command_name}
                  </Badge>
                </div>
              )}
            </div>
          </div>
          
          {error && (
            <div className="mt-4 bg-red-50 text-red-600 p-3 rounded-lg border border-red-200">
              <div className="flex items-center">
                <HiXCircle className="w-5 h-5 mr-2" />
                {error}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Modern Modal for delete confirmation */}
      <Modal 
        show={openModal} 
        onClose={() => setOpenModal(false)} 
        size="md" 
        popup
        theme={{
          root: {
            base: "fixed top-0 right-0 left-0 z-50 h-modal h-screen overflow-y-auto overflow-x-hidden md:inset-0 md:h-full",
            show: {
              on: "flex bg-gray-900 bg-opacity-50 dark:bg-opacity-80 backdrop-blur-sm"
            }
          },
          content: {
            base: "relative h-full w-full p-4 md:h-auto",
            inner: "relative rounded-lg bg-white shadow dark:bg-gray-800 flex flex-col max-h-[90vh]"
          }
        }}
      >
        <ModalHeader className="border-b border-gray-200 !p-6 dark:border-gray-700" />
        <ModalBody className="p-6">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 p-2 dark:bg-red-900/20 mb-5">
              <HiXCircle className="h-10 w-10 text-red-500 dark:text-red-400" />
            </div>
            <h3 className="mb-4 text-xl font-medium text-gray-900 dark:text-white">
              Delete Stock Transaction
            </h3>
            <p className="text-base text-gray-600 dark:text-gray-400">
              Are you sure you want to delete this stock transaction (ID: {id})?
            </p>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              This action cannot be undone.
            </p>
          </div>
        </ModalBody>
        <ModalFooter className="flex justify-center space-x-2 p-6 border-t border-gray-200 dark:border-gray-700">
          <Button
            color="failure"
            onClick={confirmDelete}
            className="w-full sm:w-auto"
          >
            Yes, delete
          </Button>
          <Button
            color="gray"
            onClick={() => setOpenModal(false)}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
        </ModalFooter>
      </Modal>

      {/* Toast Notifications */}
      {status.success && (
        <div className="fixed bottom-4 right-4 max-w-sm bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg shadow-lg animate-slide-in flex items-center z-50">
          <HiCheckCircle className="w-6 h-6 mr-2 text-green-500" />
          <div>
            <p className="font-medium">{status.message}</p>
            <p className="text-sm text-green-600">Redirecting to stock list...</p>
          </div>
        </div>
      )}
      
      {status.error && (
        <div className="fixed bottom-4 right-4 max-w-sm bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg shadow-lg animate-slide-in flex items-center z-50">
          <HiXCircle className="w-6 h-6 mr-2 text-red-500" />
          <div>
            <p className="font-medium">{status.message}</p>
            <p className="text-sm text-red-600">Please try again later</p>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes slideIn {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}