// page.js
'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import {
  MessageCircle,
  X,
  Send,
  Bot,
  Sparkles,
  Zap,
  Brain,
  ArrowLeft,
  Mic,
  Image as ImageIcon,
  Settings,
  Star
} from 'lucide-react';
import { ChatMistralAI } from '@langchain/mistralai';
import { HumanMessage, SystemMessage, AIMessage } from '@langchain/core/messages';
import ReactMarkdown from 'react-markdown';

function getValidatedAccessToken(router) {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('login');
      return null;
    }
    return token;
  }
}
const TOKEN = getValidatedAccessToken();

// Enhanced navbar with glassmorphism and floating elements
function ChatbotNavbar({ onBack }) {
  const navRef = useRef(null);
  const logoRef = useRef(null);
  const sparkleRefs = useRef([]);

  useEffect(() => {
    gsap.fromTo(navRef.current, 
      { y: -100, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }
    );
    gsap.to(logoRef.current, {
      scale: 1.05,
      duration: 2,
      repeat: -1,
      yoyo: true,
      ease: "power2.inOut"
    });
    sparkleRefs.current.forEach((sparkle, index) => {
      if (sparkle) {
        gsap.to(sparkle, {
          y: -10,
          rotation: 360,
          duration: 3 + index * 0.5,
          repeat: -1,
          yoyo: true,
          ease: "power2.inOut",
          delay: index * 0.3
        });
      }
    });
  }, []);

  return (
    <nav 
      ref={navRef}
      className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 backdrop-blur-xl bg-opacity-90 p-6 shadow-2xl border-b border-white/10"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-yellow-400/20 to-pink-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>
      <div className="relative flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div 
            ref={logoRef}
            className="relative p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 shadow-lg"
          >
            <Brain className="text-white" size={32} />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center">
              Assistant IA
              {[...Array(3)].map((_, i) => (
                <Sparkles 
                  key={i}
                  ref={el => sparkleRefs.current[i] = el}
                  className="inline-block ml-2 text-yellow-300" 
                  size={16 + i * 2} 
                />
              ))}
            </h1>
            <p className="text-indigo-200 text-sm font-medium">Powered by Intelligence Avancée</p>
          </div>
        </div>
        {onBack && (
          <button
            onClick={onBack}
            className="group flex items-center space-x-2 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white rounded-2xl transition-all duration-300 border border-white/20 hover:border-white/30 shadow-lg hover:shadow-xl hover:scale-105"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-300" />
            <span className="font-medium">Dashboard</span>
          </button>
        )}
      </div>
    </nav>
  );
}

// Floating particles component
function FloatingParticles() {
  const particlesRef = useRef([]);

  useEffect(() => {
    particlesRef.current.forEach((particle, index) => {
      if (particle) {
        gsap.to(particle, {
          y: -20,
          x: Math.sin(index) * 10,
          rotation: 360,
          duration: 4 + Math.random() * 2,
          repeat: -1,
          ease: "power2.inOut",
          delay: index * 0.2
        });
      }
    });
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          ref={el => particlesRef.current[i] = el}
          className={`absolute w-2 h-2 rounded-full ${
            i % 3 === 0 ? 'bg-blue-400/30' : 
            i % 3 === 1 ? 'bg-purple-400/30' : 'bg-pink-400/30'
          }`}
          style={{
            left: `${10 + i * 15}%`,
            top: `${20 + (i % 3) * 20}%`,
          }}
        />
      ))}
    </div>
  );
}

// Enhanced message bubble with animations and Markdown support
function MessageBubble({ message, isBot }) {
  const bubbleRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true);
          gsap.fromTo(bubbleRef.current,
            { 
              scale: 0.8, 
              opacity: 0, 
              y: 20,
              x: isBot ? -20 : 20 
            },
            { 
              scale: 1, 
              opacity: 1, 
              y: 0, 
              x: 0,
              duration: 0.5, 
              ease: "back.out(1.2)",
              delay: 0.1
            }
          );
        }
      },
      { threshold: 0.1 }
    );

    if (bubbleRef.current) {
      observer.observe(bubbleRef.current);
    }

    return () => observer.disconnect();
  }, [isBot, isVisible]);

  return (
    <div
      ref={bubbleRef}
      className={`flex ${isBot ? 'justify-start' : 'justify-end'} mb-6`}
    >
      <div className={`flex items-end space-x-3 max-w-[80%] ${isBot ? '' : 'flex-row-reverse space-x-reverse'}`}>
        {isBot && (
          <div className="relative">
            <div className="p-2 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg">
              <Bot size={20} className="text-white" />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          </div>
        )}
        <div className={`relative group ${isBot ? '' : 'flex flex-col items-end'}`}>
          <div
            className={`px-6 py-4 rounded-3xl shadow-lg backdrop-blur-sm border transition-all duration-300 group-hover:shadow-xl ${
              isBot 
                ? 'bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-700 border-gray-200/50 dark:border-gray-600/50 text-gray-800 dark:text-gray-100 rounded-bl-lg' 
                : 'bg-gradient-to-br from-indigo-500 to-purple-600 border-indigo-300/50 text-white rounded-br-lg shadow-indigo-500/25'
            }`}
          >
            {isBot ? (
              <div className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                <ReactMarkdown
                  components={{
                    p: ({ node, ...props }) => <p className="mb-2" {...props} />,
                    strong: ({ node, ...props }) => <strong className="font-bold" {...props} />,
                    em: ({ node, ...props }) => <em className="italic" {...props} />,
                    ul: ({ node, ...props }) => <ul className="list-disc list-inside ml-2 mb-2" {...props} />,
                    ol: ({ node, ...props }) => <ol className="list-decimal list-inside ml-2 mb-2" {...props} />,
                    li: ({ node, ...props }) => <li className="mb-1" {...props} />,
                    h1: ({ node, ...props }) => <h1 className="text-2xl font-bold mb-2" {...props} />,
                    h2: ({ node, ...props }) => <h2 className="text-xl font-bold mb-2" {...props} />,
                    h3: ({ node, ...props }) => <h3 className="text-lg font-bold mb-2" {...props} />,
                    code: ({ node, inline, ...props }) => (
                      inline ? 
                        <code className="bg-gray-200 dark:bg-gray-600 px-1 rounded" {...props} /> :
                        <code className="block bg-gray-200 dark:bg-gray-600 p-2 rounded my-2" {...props} />
                    ),
                    a: ({ node, ...props }) => <a className="text-indigo-500 dark:text-indigo-300 underline hover:text-indigo-700 dark:hover:text-indigo-400" {...props} />
                  }}
                >
                  {message.text}
                </ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                {message.text}
              </p>
            )}
            <p className={`text-xs mt-2 text-right opacity-70 ${
              isBot ? 'text-gray-500 dark:text-gray-400' : 'text-indigo-100'
            }`}>
              {message.timestamp.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <div className={`mt-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${isBot ? '' : 'flex-row-reverse'}`}>
            {isBot && (
              <>
                <button className="p-1 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                  <Star size={12} className="text-gray-500" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Enhanced typing indicator
function TypingIndicator() {
  const containerRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(containerRef.current,
      { scale: 0.8, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(1.2)" }
    );
  }, []);

  return (
    <div ref={containerRef} className="flex justify-start mb-6">
      <div className="flex items-end space-x-3">
        <div className="relative">
          <div className="p-2 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg">
            <Bot size={20} className="text-white" />
          </div>
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
        </div>
        <div className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-700 px-6 py-4 rounded-3xl rounded-bl-lg shadow-lg backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50">
          <div className="flex space-x-2">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="w-2 h-2 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Tavily search function
async function performTavilySearch(query) {
  try {
    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        api_key: process.env.NEXT_PUBLIC_TAVILY_API_KEY || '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', // Replace with your Tavily API key or set in .env
        query: query,
        max_results: 5,
        include_answer: true,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch search results from Tavily');
    }

    const data = await response.json();
    let markdown = '### Résultats de la Recherche\n\n';

    if (data.answer) {
      markdown += `**Réponse Rapide**: ${data.answer}\n\n`;
    }

    if (data.results && data.results.length > 0) {
      markdown += '**Résultats Détaillés**:\n';
      data.results.forEach((result, index) => {
        markdown += `${index + 1}. **${result.title}**\n` +
                    `   - **URL**: [${result.url}](${result.url})\n` +
                    `   - **Extrait**: ${result.content.substring(0, 200)}...\n\n`;
      });
    } else {
      markdown += 'Aucun résultat détaillé trouvé.\n';
    }

    return markdown;
  } catch (error) {
    console.error('Error performing Tavily search:', error);
    return 'Désolé, une erreur s\'est produite lors de la recherche. Veuillez réessayer.';
  }
}

async function fetchProducts() {
  try {
    const response = await fetch('http://127.0.0.1:8000/api/produits/', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        "Authorization": `Bearer ${ TOKEN}`,
      },
    });
    if (!response.ok) {
      throw new Error('Failed to fetch products');
      router.push('/login'); 
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

async function fetchStockTransactions() {
  try {
    const response = await fetch('http://127.0.0.1:8000/api/stocks/', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        "Authorization": `Bearer ${ TOKEN}`,
      },
    });
    if (!response.ok) {
      throw new Error('Failed to fetch stock transactions');
      router.push('/login');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching stock transactions:', error);
    return [];
  }
}

// Generate stock report by product
function generateStockReport(stockTransactions) {
  const report = {};
  
  stockTransactions.forEach(t => {
    const ref = t.Produit.Référence;
    if (!report[ref]) {
      report[ref] = {
        nom: t.Produit.nom,
        totalEntree: 0,
        totalSortie: 0,
        netQuantity: 0,
        totalCostEntree: 0,
        totalCostSortie: 0,
        transactions: []
      };
    }
    const quantity = parseFloat(t.quantite) || 0;
    const cost = parseFloat(t.cost) || 0;
    report[ref].transactions.push({
      id: t.id,
      movement: t.Movement,
      quantity: quantity,
      cost: cost,
      date: t.date_mouvement,
      type: t.Type.nom,
      command: t.linked_command_name
    });
    if (t.Movement === 'Entrée') {
      report[ref].totalEntree += quantity;
      report[ref].totalCostEntree += cost;
    } else if (t.Movement === 'Sortie') {
      report[ref].totalSortie += quantity;
      report[ref].totalCostSortie += cost;
    }
    report[ref].netQuantity = report[ref].totalEntree - report[ref].totalSortie;
  });

  let markdown = '### Rapport de Stock par Produit\n\n';
  for (const ref in report) {
    const product = report[ref];
    markdown += `#### Produit: ${product.nom} (Référence: ${ref})\n` +
                `- **Total Entrées**: ${product.totalEntree}\n` +
                `- **Total Sorties**: ${product.totalSortie}\n` +
                `- **Quantité Nette**: ${product.netQuantity}\n` +
                `- **Coût Total Entrées**: ${product.totalCostEntree.toFixed(2)} MAD\n` +
                `- **Coût Total Sorties**: ${product.totalCostSortie.toFixed(2)} MAD\n` +
                `- **Transactions**:\n`;
    product.transactions.forEach(t => {
      markdown += `  - **ID**: ${t.id}\n` +
                  `    - **Mouvement**: ${t.movement}\n` +
                  `    - **Quantité**: ${t.quantity}\n` +
                  `    - **Coût**: ${t.cost.toFixed(2)} MAD\n` +
                  `    - **Type**: ${t.type}\n` +
                  `    - **Date**: ${new Date(t.date).toLocaleString('fr-FR')}\n` +
                  `    - **Commande Liée**: ${t.command}\n`;
    });
    markdown += '\n';
  }
  return markdown;
}

// Agentic function to process user queries related to products, stock, reports, and search
async function processAgenticQuery(query, products, stockTransactions, setStockTransactions, conversationHistory) {
  const lowerQuery = query.toLowerCase();

  // Check for search-related queries
  if (lowerQuery.includes('rechercher') || lowerQuery.includes('search') || lowerQuery.includes('trouver')) {
    const searchTerm = query.replace(/^(rechercher|search|trouver)\s+/i, '').trim();
    if (searchTerm) {
      return await performTavilySearch(searchTerm);
    } else {
      return 'Veuillez fournir un terme de recherche valide.';
    }
  }

  // Check for product-related queries
  if (lowerQuery.includes('produit') || lowerQuery.includes('référence') || lowerQuery.includes('quantite') || lowerQuery.includes('stock')) {
    const referenceMatch = lowerQuery.match(/référence\s+([a-zA-Z0-9]+)/i);
    if (referenceMatch) {
      const reference = referenceMatch[1];
      const product = products.find(p => p.Référence.toLowerCase() === reference.toLowerCase());
      if (product) {
        return `### Détails du Produit\n\n` +
               `- **Référence**: ${product.Référence}\n` +
               `- **Nom**: ${product.nom}\n` +
               `- **Type**: ${product.Type.nom}\n` +
               `- **Description**: ${product.description || 'Aucune description'}\n` +
               `- **Quantité en Stock**: ${product.quantite}\n` +
               `- **Prix Unitaire**: ${product.prix_unitaire} MAD\n` +
               `- **Coût Total**: ${product.cost} MAD\n` +
               `- **Date d'Ajout**: ${new Date(product.data_ajout).toLocaleDateString('fr-FR')}\n`;
      } else {
        return `Aucun produit trouvé avec la référence "${reference}". Veuillez vérifier et réessayer.`;
      }
    }
    if (lowerQuery.includes('tous les produits') || lowerQuery.includes('liste des produits')) {
      if (products.length === 0) {
        return "Aucun produit disponible dans la base de données.";
      }
      let response = "### Liste des Produits\n\n";
      products.forEach(product => {
        response += `- **Référence**: ${product.Référence}\n` +
                    `  - **Nom**: ${product.nom}\n` +
                    `  - **Quantité**: ${product.quantite}\n` +
                    `  - **Prix Unitaire**: ${product.prix_unitaire} MAD\n` +
                    `  - **Coût Total**: ${product.cost} MAD\n\n`;
      });
      return response;
    }
  }

  // Check for stock transaction-related queries
  if (lowerQuery.includes('stock') || lowerQuery.includes('mouvement') || lowerQuery.includes('transaction')) {
    const referenceMatch = lowerQuery.match(/référence\s+([a-zA-Z0-9]+)/i);
    if (referenceMatch) {
      const reference = referenceMatch[1];
      const transactions = stockTransactions.filter(t => t.Produit.Référence.toLowerCase() === reference.toLowerCase());
      if (transactions.length === 0) {
        return `Aucune transaction de stock trouvée pour le produit avec la référence "${reference}".`;
      }
      let response = `### Transactions de Stock pour le Produit (Référence: ${reference})\n\n`;
      transactions.forEach(t => {
        response += `- **ID**: ${t.id}\n` +
                    `  - **Produit**: ${t.Produit.nom}\n` +
                    `  - **Mouvement**: ${t.Movement}\n` +
                    `  - **Quantité**: ${t.quantite}\n` +
                    `  - **Type**: ${t.Type.nom}\n` +
                    `  - **Coût**: ${t.cost} MAD\n` +
                    `  - **Date**: ${new Date(t.date_mouvement).toLocaleString('fr-FR')}\n` +
                    `  - **Commande Liée**: ${t.linked_command_name}\n\n`;
      });
      return response;
    }
    if (lowerQuery.includes('toutes les transactions') || lowerQuery.includes('mouvements de stock')) {
      if (stockTransactions.length === 0) {
        return "Aucune transaction de stock disponible dans la base de données.";
      }
      let response = "### Liste des Transactions de Stock\n\n";
      stockTransactions.forEach(t => {
        response += `- **ID**: ${t.id}\n` +
                    `  - **Produit**: ${t.Produit.nom} (Référence: ${t.Produit.Référence})\n` +
                    `  - **Mouvement**: ${t.Movement}\n` +
                    `  - **Quantité**: ${t.quantite}\n` +
                    `  - **Type**: ${t.Type.nom}\n` +
                    `  - **Coût**: ${t.cost} MAD\n` +
                    `  - **Date**: ${new Date(t.date_mouvement).toLocaleString('fr-FR')}\n` +
                    `  - **Commande Liée**: ${t.linked_command_name}\n\n`;
      });
      return response;
    }
  }

  // Check for adding stock transaction
  if (lowerQuery.includes('ajouter') && lowerQuery.includes('transaction') && lowerQuery.includes('stock')) {
    const productMatch = lowerQuery.match(/produit\s+([a-zA-Z0-9]+)/i);
    const quantityMatch = lowerQuery.match(/quantité\s+(\d+)/i);
    const movementMatch = lowerQuery.match(/mouvement\s+(entrée|sortie)/i);
    const typeMatch = lowerQuery.match(/type\s+([a-zA-Z\s]+)/i);
    const commandMatch = lowerQuery.match(/commande\s+([a-zA-Z0-9\s]+)/i);
    
    if (productMatch && quantityMatch && movementMatch) {
      const productRef = productMatch[1];
      const quantity = parseInt(quantityMatch[1]);
      const movement = movementMatch[1].charAt(0).toUpperCase() + movementMatch[1].slice(1).toLowerCase();
      const product = products.find(p => p.Référence.toLowerCase() === productRef.toLowerCase());
      
      if (!product) {
        return `Aucun produit trouvé avec la référence "${productRef}". Veuillez vérifier et réessayer.`;
      }

      const typeName = typeMatch ? typeMatch[1].trim() : 'Matiére Premiére';
      const type = { id: typeName.toLowerCase().includes('déchets') ? 3 : 1, nom: typeName };
      const commandName = commandMatch ? commandMatch[1].trim() : 'GPC CARTON COMMANDE';
      
      const newTransaction = {
        Produit: product,
        quantite: quantity,
        Movement: movement,
        date_mouvement: new Date().toISOString(),
        content_type: { id: 1, app_label: 'Orders', model: 'commande' },
        object_id: 12,
        Type: type,
        cost: quantity * parseFloat(product.prix_unitaire),
        linked_command_name: commandName
      };

      // Note: The addStockTransaction function is commented out in the original code.
      // If it's implemented, uncomment and use it here.
      // const result = await addStockTransaction(newTransaction);
      const result = newTransaction; // Mock result for demonstration
      if (result) {
        setStockTransactions(prev => [...prev, result]);
        return `### Transaction de Stock Ajoutée\n\n` +
               `- **ID**: ${result.id || Date.now()}\n` +
               `- **Produit**: ${product.nom} (Référence: ${product.Référence})\n` +
               `- **Mouvement**: ${movement}\n` +
               `- **Quantité**: ${quantity}\n` +
               `- **Type**: ${type.nom}\n` +
               `- **Coût**: ${newTransaction.cost.toFixed(2)} MAD\n` +
               `- **Date**: ${new Date(result.date_mouvement).toLocaleString('fr-FR')}\n` +
               `- **Commande Liée**: ${commandName}\n`;
      } else {
        return "Erreur lors de l'ajout de la transaction de stock. Veuillez réessayer.";
      }
    } else {
      return "Veuillez fournir les détails nécessaires : produit (référence), quantité, mouvement (Entrée ou Sortie), et éventuellement type et commande liée.";
    }
  }

  // Check for stock report request
  if (lowerQuery.includes('rapport') && lowerQuery.includes('stock')) {
    return generateStockReport(stockTransactions);
  }

  return null;
}

export default function ChatbotPage() {
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [stockTransactions, setStockTransactions] = useState([]);
  
  const chatContainerRef = useRef(null);
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const sendButtonRef = useRef(null);

  // Load conversation history from localStorage on mount
  useEffect(() => {
    const savedMessages = localStorage.getItem('chatbotMessages');
    if (savedMessages) {
      try {
        const parsedMessages = JSON.parse(savedMessages).map(msg => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        setMessages(parsedMessages);
      } catch (error) {
        console.error('Error parsing saved messages:', error);
      }
    }
  }, []);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('chatbotMessages', JSON.stringify(messages));
  }, [messages]);

  // Fetch products and stock transactions on component mount
  useEffect(() => {
    const loadData = async () => {
      const fetchedProducts = await fetchProducts();
      const fetchedStockTransactions = await fetchStockTransactions();
      setProducts(fetchedProducts);
      setStockTransactions(fetchedStockTransactions);
    };
    loadData();
  }, []);

  // Initial animations
  useEffect(() => {
    const tl = gsap.timeline();
    tl.fromTo(chatContainerRef.current,
      { scale: 0.9, opacity: 0, y: 50 },
      { scale: 1, opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }
    );
    gsap.fromTo(".input-element",
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out", delay: 0.3 }
    );
  }, []);

  // Scroll to bottom animation
  useEffect(() => {
    if (messagesEndRef.current) {
      gsap.to(messagesEndRef.current, {
        duration: 0.5,
        ease: "power2.out",
        onComplete: () => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }
  }, [messages]);

  // Enhanced send message function with agentic capabilities and memory
  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    gsap.to(sendButtonRef.current, {
      scale: 0.95,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
      ease: "power2.inOut"
    });

    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Prepare conversation history for agentic query
      const conversationHistory = messages.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
      }));

      const agenticResponse = await processAgenticQuery(inputMessage, products, stockTransactions, setStockTransactions, conversationHistory);
      if (agenticResponse) {
        const botMessage = {
          id: Date.now() + 1,
          text: agenticResponse,
          sender: 'bot',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botMessage]);
        setIsLoading(false);
        return;
      }

      const chatModel = new ChatMistralAI({
        model: 'mistral-small-latest',
        apiKey: process.env.NEXT_PUBLIC_MISTRAL_API_KEY || "jmU3LUdcd8XFR2PJQNXqgZrVZPkviLAU",
        temperature: 1,
        maxTokens: 1000
      });

      // Prepare messages with conversation history
      const messagesForModel = [
        new SystemMessage({
          content: `Vous êtes un assistant IA spécialisé en gestion d'entreprise et en systèmes ERP. Engagez des discussions avec les utilisateurs sur la gestion des stocks, la manutention des produits, les processus de commande et les stratégies de la chaîne d'approvisionnement d'une manière amicale et professionnelle.

Voici l'historique de la conversation pour le contexte :
"""${ conversationHistory.map(msg => `${msg.role === 'user' ? 'Utilisateur' : 'Assistant'} : ${msg.content}`).join('\n')}"""

Lorsque vous répondez, tenez compte du contexte fourni pour garantir des réponses pertinentes et utiles. Facilitez un dialogue continu en invitant l'utilisateur à poser d'autres questions.` 
        }),
        ...conversationHistory.map(msg => 
          msg.role === 'user' ? new HumanMessage({ content: msg.content }) : new AIMessage({ content: msg.content })
        ),
        new HumanMessage({ content: inputMessage })
      ];

      const response = await chatModel.invoke(messagesForModel);

      const botMessage = {
        id: Date.now() + 1,
        text: response.content,
        sender: 'bot',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        id: Date.now() + 1,
        text: 'Désolé, je ne peux pas répondre pour le moment. Veuillez réessayer plus tard.',
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Function to clear conversation history
  const clearConversation = () => {
    setMessages([]);
    localStorage.removeItem('chatbotMessages');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-900 text-gray-900 dark:text-white">
      <ChatbotNavbar onBack={() => router.push('/dashboard')} />
      <main className="relative p-6 flex justify-center items-start min-h-[calc(100vh-120px)]">
        <FloatingParticles />
        <div
          ref={chatContainerRef}
          className="relative w-full max-w-4xl mx-auto"
        >
          <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/30 overflow-hidden">
            <div className="relative bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-6">
              <div className="absolute inset-0 bg-black/10"></div>
              <div className="relative flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <div className="p-3 rounded-2xl bg-white/20 backdrop-blur-sm">
                      <Zap className="text-white" size={24} />
                    </div>
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-pulse border-2 border-white"></div>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Assistant IA Avancé</h2>
                    <p className="text-indigo-100 text-sm">Réponse instantanée • Toujours disponible</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={clearConversation}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-colors border border-white/20"
                    title="Effacer l'historique"
                  >
                    <X size={18} className="text-white" />
                  </button>
                </div>
              </div>
            </div>
            <div className="h-96 overflow-scroll overflow-y-auto p-6 space-y-1 custom-scrollbar">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="relative mb-6">
                    <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/50 dark:to-purple-900/50 shadow-xl">
                      <Brain className="text-indigo-600 dark:text-indigo-400 animate-pulse" size={64} />
                    </div>
                    <div className="absolute -top-2 -right-2 w-4 h-4 bg-green-400 rounded-full animate-pulse"></div>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">
                    Bonjour ! Je suis votre Assistant IA
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 max-w-md leading-relaxed">
                    Je suis spécialisé dans la gestion d&apos;entreprise, les systèmes ERP, 
                    et je peux vous aider avec vos questions sur les stocks, produits et commandes.
                  </p>
                  <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-3 max-w-lg">
                    {[
                      "Comment gérer mes stocks ?",
                      "Optimiser mes commandes",
                      "Analyser mes ventes",
                      "Configurer mon ERP",
                      "Liste des produits",
                      "Mouvements de stock pour référence GPC0060",
                      "Ajouter transaction stock produit GPC0060 quantité 100 mouvement Entrée",
                      "Rapport de stock",
                      "Rechercher des stratégies de gestion de stock"
                    ].map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => setInputMessage(suggestion)}
                        className="p-3 text-sm bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-xl border border-indigo-200 dark:border-indigo-700 hover:shadow-lg transition-all duration-300 hover:scale-105 text-gray-700 dark:text-gray-300"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((message) => (
                <MessageBubble 
                  key={message.id} 
                  message={message} 
                  isBot={message.sender === 'bot'} 
                />
              ))}
              {isLoading && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
            <div className="p-6 bg-gradient-to-r from-gray-50/50 to-white/50 dark:from-gray-800/50 dark:to-gray-700/50 backdrop-blur-sm border-t border-gray-200/50 dark:border-gray-600/50">
              <div className="flex items-end space-x-4">
                <div className="flex-1 relative input-element">
                  <textarea
                    ref={inputRef}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Tapez votre message ici..."
                    rows={1}
                    className="w-full px-6 py-4 bg-white/80 dark:bg-gray-700/80 backdrop-blur-sm border-2 border-gray-200/50 dark:border-gray-600/50 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-300 shadow-lg"
                    style={{ minHeight: '56px', maxHeight: '120px' }}
                  />
                </div>
                <button
                  ref={sendButtonRef}
                  onClick={sendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  className="input-element group p-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-2xl transition-all duration-300 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:scale-105 disabled:hover:scale-100 focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-600"
                >
                  <Send size={24} className="group-hover:translate-x-0.5 transition-transform duration-200" />
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <p>
                  <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-600 rounded font-mono">Entrée</kbd> pour envoyer • 
                  <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-600 rounded font-mono ml-1">Shift</kbd>+ 
                  <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-600 rounded font-mono">Entrée</kbd> nouvelle ligne
                </p>
                <p className="text-right">IA </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <style jsx>{`
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(99, 102, 241, 0.3) transparent;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.5);
        }
        @keyframes sparkle {
          0%, 100% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(180deg) scale(1.2); }
        }
        .sparkle {
          animation: sparkle 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}