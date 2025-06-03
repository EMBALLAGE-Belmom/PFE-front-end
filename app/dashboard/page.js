'use client';

import { useEffect, useState, useRef } from 'react';
import { getProfile, logout } from '../lib/api';
import { useRouter } from 'next/navigation';
import { Card } from 'flowbite-react';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import dynamic from 'next/dynamic';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  ShoppingCart, 
  Package, 
  TrendingUp, 
  Users, 
  Truck, 
  Factory, 
  Trash2, 
  Phone,
  BarChart3,
  Activity,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import "@/app/dashboard/page.css";    
import 'simple-datatables/dist/style.css';
import Link from 'next/link';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// Dynamically import ApexCharts (SSR-safe)
const ApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

const managementCards = [
  {
    title: "Gestion de Produits",
    description: "Gérez votre catalogue produits avec une interface intuitive et des outils d'analyse avancés.",
    href: "Produits",
    icon: Package,
    gradient: "from-blue-500 to-purple-600",
    color: "blue"
  },
  {
    title: "Gestion de Stock",
    description: "Surveillez vos niveaux de stock en temps réel et optimisez votre inventaire.",
    href: "/stocks",
    icon: BarChart3,
    gradient: "from-green-500 to-teal-600",
    color: "green"
  },
  {
    title: "Commandes de Ventes",
    description: "Gérez efficacement vos commandes clients et suivez les performances de vente.",
    href: "CommandesVentes",
    icon: ShoppingCart,
    gradient: "from-orange-500 to-red-600",
    color: "orange"
  },
  {
    title: "Commandes d'Achats",
    description: "Optimisez vos achats fournisseurs et maîtrisez vos coûts d'approvisionnement.",
    href: "/AchatsCommandes",
    icon: TrendingUp,
    gradient: "from-purple-500 to-pink-600",
    color: "purple"
  },
  {
    title: "Gestion de Fabrications",
    description: "Planifiez et suivez vos processus de production en temps réel.",
    href: "/fabrications",
    icon: Factory,
    gradient: "from-indigo-500 to-blue-600",
    color: "indigo"
  },
  {
    title: "Gestion des Clients",
    description: "Centralisez vos relations clients et améliorez votre service.",
    href: "/Clients",
    icon: Users,
    gradient: "from-cyan-500 to-blue-600",
    color: "cyan"
  },
  {
    title: "Gestion des Fournisseurs",
    description: "Optimisez vos relations fournisseurs et votre chaîne d'approvisionnement.",
    href: "/Fournisseurs",
    icon: Truck,
    gradient: "from-emerald-500 to-green-600",
    color: "emerald"
  },
  {
    title: "Gestion des Déchets",
    description: "Suivez et optimisez la gestion de vos déchets industriels.",
    href: "/dechets",
    icon: Trash2,
    gradient: "from-yellow-500 to-orange-600",
    color: "yellow"
  },
  {
    title: "Contacts Liste",
    description: "Gérez votre carnet d'adresses professionnel de manière centralisée.",
    href: "/contacts",
    icon: Phone,
    gradient: "from-rose-500 to-pink-600",
    color: "rose"
  }
];

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [stockTransactions, setStockTransactions] = useState([]);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const router = useRouter();
  
  // Refs for animations
  const heroRef = useRef(null);
  const chartRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    // Monitor dark mode based on system preference or class
    const checkDarkMode = () => {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const pageHasDarkClass = document.documentElement.classList.contains('dark');
      setIsDarkMode(systemPrefersDark || pageHasDarkClass);
    };

    checkDarkMode();

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => checkDarkMode();
    mediaQuery.addEventListener('change', handleChange);

    const observer = new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        if (mutation.attributeName === 'class') {
          checkDarkMode();
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch products from /api/produits/
        const productsResponse = await fetch('http://127.0.0.1:8000/api/produits/', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization':`Bearer ${localStorage.getItem('accessToken')}`, // Use token from localStorage
            // Add authentication headers if required, e.g., 'Authorization': `Bearer ${token}`
          },
        });
        if (!productsResponse.ok) {
          throw new Error(`Failed to fetch products: ${productsResponse.status}`);
        }
        const productsData = await productsResponse.json();
        if (!Array.isArray(productsData)) {
          throw new Error('Products data is not an array');
        }

        // Fetch stock transactions from /api/stocks/
        const stocksResponse = await fetch('http://127.0.0.1:8000/api/stocks/', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization':`Bearer ${localStorage.getItem('accessToken')}`, // Use token from localStorage
          },
        });
        if (!stocksResponse.ok) {
          throw new Error(`Failed to fetch stock transactions: ${stocksResponse.status}`);
        }
        const stocksData = await stocksResponse.json();
        if (!Array.isArray(stocksData)) {
          throw new Error('Stock transactions data is not an array');
        }

        // Sort stock transactions by date (assuming data_ajout field) and take latest 15
        const latestStocks = stocksData
          .sort((a, b) => new Date(b.data_ajout || b.date) - new Date(a.data_ajout || a.date))
          .slice(0, 15);

        const profileData = await getProfile();
        setProducts(productsData);
        setStockTransactions(latestStocks);
        setProfile(profileData);
      } catch (err) {
        setError(err.message || 'Failed to load data');
        router.push('/login');
      }
    };
    fetchData();
  }, [router]);

  // GSAP Animations
  useEffect(() => {
    if (!profile || typeof window === 'undefined') return;

    const ctx = gsap.context(() => {
      // Hero section animation
      const tl = gsap.timeline();
      
      tl.from(heroRef.current?.children, {
        duration: 1.2,
        y: 60,
        opacity: 0,
        stagger: 0.2,
        ease: "power3.out"
      });

      // Floating animation for hero elements
      gsap.to(".hero-float", {
        y: -10,
        duration: 2,
        ease: "power2.inOut",
        yoyo: true,
        repeat: -1,
        stagger: 0.3
      });

      // Chart animation
      if (chartRef.current) {
        gsap.from(chartRef.current, {
          duration: 1.5,
          scale: 0.8,
          opacity: 0,
          ease: "back.out(1.7)",
          scrollTrigger: {
            trigger: chartRef.current,
            start: "top 80%",
            end: "bottom 20%",
            toggleActions: "play none none reverse"
          }
        });
      }

      // Cards staggered animation
      cardsRef.current.forEach((card, index) => {
        if (card) {
          gsap.set(card, { y: 100, opacity: 0 });
          
          gsap.to(card, {
            duration: 0.8,
            y: 0,
            opacity: 1,
            ease: "power3.out",
            delay: index * 0.1,
            scrollTrigger: {
              trigger: card,
              start: "top 85%",
              toggleActions: "play none none reverse"
            }
          });

          // Hover animations
          const cardElement = card;
          const icon = cardElement.querySelector('.card-icon');
          const chevron = cardElement.querySelector('.card-chevron');

          cardElement.addEventListener('mouseenter', () => {
            gsap.to(cardElement, { duration: 0.3, y: -8, scale: 1.02, ease: "power2.out" });
            gsap.to(icon, { duration: 0.3, translateX: 20, scale: 1.1, ease: "power2.out" });
            gsap.to(chevron, { duration: 0.3, x: 5, ease: "power2.out" });
          });

          cardElement.addEventListener('mouseleave', () => {
            gsap.to(cardElement, { duration: 0.3, y: 0, scale: 1, ease: "power2.out" });
            gsap.to(icon, { duration: 0.3, translateX: 0, scale: 1, ease: "power2.out" });
            gsap.to(chevron, { duration: 0.3, x: 0, ease: "power2.out" });
          });
        }
      });

      // Sparkle animations
      gsap.to(".sparkle", {
        rotation: 360,
        duration: 3,
        ease: "none",
        repeat: -1,
        stagger: 0.5
      });

      gsap.to(".sparkle", {
        scale: 1.2,
        duration: 1.5,
        ease: "power2.inOut",
        yoyo: true,
        repeat: -1,
        stagger: 0.3
      });
    });

    return () => ctx.revert();
  }, [profile]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Generate chart data from stock transactions
  const chartCategories = stockTransactions.map((stock) => 
    stock.Produit?.Référence ?? stock.reference ?? `Transaction ${stock.id ?? 'Unknown'}`
  );
  const chartSeries = [
    {
      name: 'Stock Quantity',
      data: stockTransactions.map((stock) => stock.quantite ?? 0),
      color: isDarkMode ? '#60A5FA' : '#1A56DB',
    },
  ];

  const chartOptions = {
    chart: {
      height: '100%',
      maxWidth: '100%',
      type: 'area',
      fontFamily: 'Inter, sans-serif',
      dropShadow: {
        enabled: true,
        color: isDarkMode ? '#60A5FA' : '#1A56DB',
        top: 0,
        left: 0,
        blur: 3,
        opacity: 0.1
      },
      toolbar: {
        show: false,
      },
      background: 'transparent',
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800,
        animateGradually: {
          enabled: true,
          delay: 150
        },
        dynamicAnimation: {
          enabled: true,
          speed: 350
        }
      }
    },
    tooltip: {
      enabled: true,
      x: {
        show: false,
      },
      theme: isDarkMode ? 'dark' : 'light',
    },
    fill: {
      type: 'gradient',
      gradient: {
        opacityFrom: 0.6,
        opacityTo: 0.1,
        shade: isDarkMode ? '#60A5FA' : '#1C64F2',
        gradientToColors: [isDarkMode ? '#60A5FA' : '#1C64F2'],
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      width: 3,
      curve: 'smooth',
      colors: [isDarkMode ? '#60A5FA' : '#1C64F2'],
    },
    grid: {
      show: true,
      strokeDashArray: 4,
      padding: {
        left: 2,
        right: 2,
        top: 0,
      },
      borderColor: isDarkMode ? '#374151' : '#E5E7EB',
    },
    xaxis: {
      categories: chartCategories,
      labels: {
        show: true,
        style: {
          colors: isDarkMode ? '#D1D5DB' : '#6B7280',
          fontSize: '12px',
        },
        rotateAlways: false,
        hideOverlappingLabels: true,
        trim: true,
        maxHeight: 120,
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: true,
      },
    },
    yaxis: {
      show: true,
      labels: {
        style: {
          colors: isDarkMode ? '#D1D5DB' : '#6B7280',
        },
      },
    },
  };

  // Calculate statistics from products
  const totalStock = products.reduce((acc, product) => acc + (product.quantite ?? 0), 0);
  const productCount = products.length;
  const avgStock = productCount > 0 ? Math.round(totalStock / productCount) : 0;

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
          <p className="text-gray-600 dark:text-gray-300 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 text-gray-900 dark:text-white transition-all duration-500">
      <Navbar_Dashboard link="" logout={handleLogout} />

      {/* Hero Section */}
      <div ref={heroRef} className="relative px-6 py-12 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-1000"></div>
          <div className="absolute -bottom-8 left-40 w-72 h-72 bg-pink-400 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-2000"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center justify-between">
            <div className="lg:w-1/2 space-y-6">
              <div className="hero-float">
                <h1 className="text-5xl lg:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent leading-tight">
                  Dashboard
                  <Sparkles className="inline-block ml-2 text-yellow-400 sparkle" size={40} />
                </h1>
              </div>
              
              <div className="hero-float">
                <p className="text-xl lg:text-2xl text-gray-600 dark:text-gray-300">
                  Bienvenue, <span className="font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{profile.username}</span>!
                </p>
              </div>

              <div className="hero-float flex flex-wrap gap-6 mt-8">
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                      <Activity className="text-blue-600 dark:text-blue-400" size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Total Stock</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalStock.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
                      <Package className="text-green-600 dark:text-green-400" size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Produits</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{productCount}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg">
                      <BarChart3 className="text-purple-600 dark:text-purple-400" size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Moyenne</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{avgStock}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="px-6 mb-12">
        <div className="max-w-7xl mx-auto">
          <div ref={chartRef} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Analyse des Stocks
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Visualisation des 15 dernières transactions de stock
              </p>
            </div>
            <div className="h-80">
              <ApexChart options={chartOptions} series={chartSeries} type="area" height="100%" />
            </div>
          </div>
        </div>
      </div>

      {/* Management Cards Grid */}
      <div className="px-6 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Modules de Gestion
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Accédez à tous vos outils de gestion d&apos;entreprise
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {managementCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  ref={el => cardsRef.current[index] = el}
                  className="group cursor-pointer"
                  onClick={() => router.push(card.href)}
                >
                  <div className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-500 overflow-hidden">
                    {/* Gradient Background */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>
                    
                    {/* Content */}
                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-6">
                        <div className={`p-4 bg-gradient-to-br ${card.gradient} rounded-2xl shadow-lg card-icon`}>
                          <Icon className="text-white" size={32} />
                        </div>
                        <ChevronRight className="text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors duration-300 card-chevron" size={24} />
                      </div>
                      
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 group-hover:bg-clip-text transition-all duration-300">
                        {card.title}
                      </h3>
                      
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                        {card.description}
                      </p>
                    </div>

                    {/* Decorative Elements */}
                    <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-white/10 to-white/5 rounded-full blur-xl"></div>
                    <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-br from-white/5 to-white/10 rounded-full blur-xl"></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}