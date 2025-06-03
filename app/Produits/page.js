"use client"
import { useState, useEffect, useRef } from 'react';
import { Search, Plus, Package, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { gsap } from 'gsap';

// ProductCard Component with Enhanced Design
const ProductCard = ({ product, index }) => {
  const cardRef = useRef(null);

  useEffect(() => {
    const card = cardRef.current;
    
    // Initial animation
    gsap.fromTo(card, 
      { 
        y: 60, 
        opacity: 0, 
        scale: 0.9,
        rotationX: 15 
      },
      { 
        y: 0, 
        opacity: 1, 
        scale: 1,
        rotationX: 0,
        duration: 0.8, 
        delay: index * 0.1,
        ease: "power3.out"
      }
    );

    // Hover animations
    const handleMouseEnter = () => {
      gsap.to(card, {
        y: -8,
        scale: 1.02,
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
        duration: 0.3,
        ease: "power2.out"
      });
    };

    const handleMouseLeave = () => {
      gsap.to(card, {
        y: 0,
        scale: 1,
        boxShadow: "0 10px 25px -3px rgba(0, 0, 0, 0.1)",
        duration: 0.3,
        ease: "power2.out"
      });
    };

    card.addEventListener('mouseenter', handleMouseEnter);
    card.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      card.removeEventListener('mouseenter', handleMouseEnter);
      card.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [index]);

  const getStockIcon = () => {
    if (product.quantite > 10000) return <TrendingUp className="w-4 h-4" />;
    if (product.quantite > 1000) return <Minus className="w-4 h-4" />;
    return <TrendingDown className="w-4 h-4" />;
  };

  const getStockColor = () => {
    if (product.quantite > 10000) return 'from-emerald-500 to-teal-600';
    if (product.quantite > 1000) return 'from-amber-500 to-orange-600';
    return 'from-rose-500 to-red-600';
  };

  return (
    <div 
      ref={cardRef}
      className="group relative bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-200/50 dark:border-gray-700/50"
    >
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Content */}
      <div className="relative p-6 h-48 flex flex-col justify-between">
        {/* Header */}
        <div className="space-y-3">
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg shadow-lg">
                <Package className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-lg font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                {product.Référence}
              </h3>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/50 dark:to-indigo-900/50 text-blue-800 dark:text-blue-200 border border-blue-200/50 dark:border-blue-800/50">
              {product.Type.nom}
            </span>
          </div>
          
          <div className="space-y-1">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {product.nom}
            </p>
          </div>
        </div>

        {/* Stock Status */}
        <div className="flex justify-between items-center">
          <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r ${getStockColor()} text-white shadow-lg transform group-hover:scale-105 transition-transform duration-300`}>
            {getStockIcon()}
            <span className="text-sm font-semibold">
              {product.quantite.toLocaleString()}
            </span>
          </div>
          
          {/* Animated indicator */}
          <div className="flex space-x-1">
            {[...Array(3)].map((_, i) => (
              <div 
                key={i}
                className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${getStockColor()} opacity-60 group-hover:opacity-100 transition-opacity duration-300`}
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Hover effect border */}
      <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-gradient-to-r group-hover:from-blue-500/20 group-hover:to-purple-500/20 transition-all duration-500" />
    </div>
  );
};

// Main ProductList Component
const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  
  const headerRef = useRef(null);
  const searchRef = useRef(null);
  const statsRef = useRef(null);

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
      setIsLoading(false);
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('accessToken');
        router.push('/login');
      }
      setIsLoading(false);
    }
  };

  // Initial fetch and polling setup
  useEffect(() => {
    fetchProducts();
    const intervalId = setInterval(fetchProducts, 5000);
    return () => clearInterval(intervalId);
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

  // Initial animations
  useEffect(() => {
    if (!isLoading) {
      const tl = gsap.timeline();
      
      tl.fromTo(headerRef.current,
        { y: -50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }
      )
      .fromTo(searchRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
        "-=0.4"
      )
      .fromTo(statsRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: "power2.out" },
        "-=0.3"
      );
    }
  }, [isLoading]);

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
  };

  if (isLoading) {
    return (
      <>
        <Navbar_Dashboard link="" logout=""/>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50 dark:from-gray-900 dark:via-blue-900/10 dark:to-indigo-900/20 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
            <p className="text-gray-600 dark:text-gray-300 font-medium">Chargement des produits...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar_Dashboard link="" logout=""/>
      <div className="min-h-screen bg-gray-50 dark:bg-gradient-to-l dark:bg-gray-900 dark:via-blue-900/10 dark:to-indigo-900/20 transition-all duration-500">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-purple-400/10 to-pink-400/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div ref={headerRef} className="text-center space-y-4">
              <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent">
                Catalogue de Produits
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                Découvrez notre collection de produits avec une interface moderne et intuitive
              </p>
            </div>

            {/* Search and Add Button */}
            <div ref={searchRef} className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-grow group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-300" />
                </div>
                <input
                  type="text"
                  placeholder="Rechercher par référence, nom, type..."
                  className="pl-12 pr-4 py-4 border-2 bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl border-gray-200/50 dark:border-gray-700/50 text-gray-900 dark:text-white rounded-2xl w-full focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300 shadow-lg hover:shadow-xl"
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
              </div>
              
              <Link href={`/Produits/create`}>
                <button
                  onClick={handleAddProduct}
                  className="group flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-2xl transition-all duration-300 lg:w-auto w-full shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <Plus className="h-5 w-5 group-hover:rotate-90 transition-transform duration-300" />
                  Ajouter Produit
                </button>
              </Link>
            </div>

            {/* Stats */}
            <div ref={statsRef} className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
                    <Package className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Produits affichés</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {filteredProducts.length}
                      <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-2">
                        sur {products.length}
                      </span>
                    </p>
                  </div>
                </div>
                
                {searchQuery && (
                  <div className="text-right">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Recherche active</p>
                    <p className="text-sm font-medium text-blue-600 dark:text-blue-400 truncate max-w-xs">
                      &apos;{searchQuery}&apos;
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Products Grid */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product, index) => (
                  <Link key={product.id} href={`/Produits/${product.id}`}>
                    <div className="cursor-pointer">
                      <ProductCard product={product} index={index} />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="max-w-md mx-auto">
                  <div className="mb-6">
                    <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                      Aucun produit trouvé
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Aucun produit ne correspond à vos critères de recherche.
                    </p>
                  </div>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-300"
                    >
                      Effacer la recherche
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductList;