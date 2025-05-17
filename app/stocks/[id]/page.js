'use client';
import { useEffect, useState } from 'react';
import { getStockById, logout } from '../../lib/api';
import { useRouter, useParams } from 'next/navigation';
import {Button} from "flowbite-react"
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { Card } from "flowbite-react";

export default function StockDetail() {
  const [stock, setStock] = useState(null);
  const [error, setError] = useState('');
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const [loading, setLoading] = useState(true);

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

  const handleLogout = () => {
    logout();
    router.push('/login');
  };
 if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        {/* Replaced Spinner with simple loading text */}
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!stock) return <div>No stock available</div>;

  return (
    <div>
      <Navbar_Dashboard link="/dashboard" logout={handleLogout}/>
            <Button  onClick={() => router.push('/stocks')} pill>Retournez à liste des transactions</Button>
        <div className="max-w-4xl mx-auto p-4">
      <Card>
        
      <h1>Stock Details</h1>
      <p><strong>Product:</strong> {stock.Produit.Référence}</p>
      <p><strong>Product:</strong> {stock.Produit.prix_unitaire} MAD </p>
      <p><strong>Product:</strong> {stock.Produit.cost} MAD </p>
      <p><strong>Movement:</strong> {stock.Movement}</p>
      <p><strong>Quantity:</strong> {stock.quantite}</p>
      <p><strong>Type:</strong> {stock.Type.nom}</p>
      <p><strong>Date:</strong> {new Date(stock.date_mouvement).toLocaleString()}</p>
      <p><strong>Cost:</strong> {stock.cost} MAD </p>
      {stock.linked_command_name && (
        <p><strong>Linked Command:</strong> {stock.linked_command_name}</p>
      )}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      </Card></div>
      
    </div>
  );
}