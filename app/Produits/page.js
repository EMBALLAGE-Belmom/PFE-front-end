"use client"
import { useState, useEffect } from 'react';
import { Search, Plus } from 'lucide-react';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import axios from 'axios';
import { useRouter } from 'next/navigation';

// ProductCard Component
const ProductCard = ({ product }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 hover:shadow-lg transition-all duration-300 h-40 flex flex-col justify-between">
      <div>
        <div className="mb-2 flex justify-between items-start">
          <h3 className="text-lg font-semibold truncate text-gray-900 dark:text-white">{product.nom}</h3>
          <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 text-xs px-2 py-1 rounded">
            {product.Type.nom}
          </span>
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-300 mb-3">Ref: {product.Référence}</div>
      </div>
      <div className="flex justify-between items-center">
        <div className={`text-sm px-2 py-1 rounded ${
          product.quantite > 10000 
            ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100' 
            : product.quantite > 1000 
            ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-100'
            : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-100'
        }`}>
          Stock: {product.quantite.toLocaleString()}
        </div>
      </div>
    </div>
  );
};

// Main ProductList Component
const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  // Fetch products function
  const fetchProducts = async () => {
    const accessToken = localStorage.getItem('accessToken');
    
    if (!accessToken) {
      router.push('/login');
      return;
    }

    try {
      const response = await axios.get('http://127.0.0.1:8000/api/produits/', {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });
      setProducts(response.data);
      setFilteredProducts(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('accessToken');
        router.push('/login');
      }
    }
  };

  // Initial fetch and polling setup
  useEffect(() => {
    fetchProducts();
    const intervalId = setInterval(fetchProducts, 5000); // Poll every 5 seconds

    return () => clearInterval(intervalId); // Cleanup polling on unmount
  }, [router]);

  // Configure dark theme
  useEffect(() => {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    const darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleDarkModeChange = (e) => {
      document.documentElement.classList.toggle('dark', e.matches);
    };

    darkModeMediaQuery.addEventListener('change', handleDarkModeChange);
    return () => darkModeMediaQuery.removeEventListener('change', handleDarkModeChange);
  }, []);

  // Filter products based on search query
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredProducts(products);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = products.filter(product => 
      [
        product.Type.nom,
        product.Référence,
        product.nom,
        product.description,
        product.quantite.toString(),
      ].some(field => 
        field && field.toLowerCase().includes(query)
      )
    );
    
    setFilteredProducts(filtered);
  }, [searchQuery, products]);

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  // Handle add product
  const handleAddProduct = () => {
    alert("Ouverture du formulaire d'ajout de produit");
  };

  return (
    <>
          <Navbar_Dashboard link="" logout=""/>
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Catalogue de Produits
          </h1>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Rechercher par référence, nom, type..."
                className="pl-10 pr-4 py-2 border bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-blue-500"
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>
            <button
              onClick={handleAddProduct}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-300 md:w-auto w-full"
            >
              <Plus className="h-5 w-5" />
              Ajouter Produit
            </button>
          </div>
        </div>
        <div className="mb-4 text-sm text-gray-600 dark:text-gray-300">
          Affichage de {filteredProducts.length} sur {products.length} produits
        </div>
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product) => (
              <div key={product.id} className="cursor-pointer">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-yellow-50 dark:bg-yellow-900 border-l-4 border-yellow-400 dark:border-yellow-800 text-yellow-700 dark:text-yellow-100 p-4 rounded">
            <p>Aucun produit trouvé correspondant à vos critères de recherche.</p>
          </div>
        )}
      </div>
    </div>
    </>

  );
};

export default ProductList;