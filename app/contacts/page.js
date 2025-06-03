"use client"; // Mark as client-side component

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { Alert, Button, Card } from 'flowbite-react';
import { MessageCircle, Building2, ArrowRight, Loader2, AlertCircle, Inbox } from 'lucide-react';
import axios from 'axios';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { gsap } from 'gsap';

// Configure Axios with a base URL
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

const getAuthToken = () => {
  return typeof window !== 'undefined' ? localStorage.getItem('accessToken') || '' : '';
};

async function fetchMessages(token) {
  if (!token) {
    throw new Error('No authentication token found. Please log in.');
  }

  try {
    const response = await api.get('/clients/contacts/list/', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(`Failed to fetch messages: ${error.response?.status || error.message}`);
  }
}

export default function MessagesPage() {
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Refs for animations
  const headerRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const messageRefs = useRef([]);

  // Define your polling interval (e.g., every 5 seconds)
  const POLLING_INTERVAL = 5000; // 5 seconds

  // Animation functions
  const animateHeader = () => {
    gsap.fromTo(headerRef.current, 
      { 
        opacity: 0, 
        y: -50,
        scale: 0.9
      }, 
      { 
        opacity: 1, 
        y: 0,
        scale: 1,
        duration: 1,
        ease: "power3.out"
      }
    );
  };

  const animateMessages = () => {
    gsap.fromTo(messageRefs.current, 
      { 
        opacity: 0, 
        y: 30,
        scale: 0.95
      }, 
      { 
        opacity: 1, 
        y: 0,
        scale: 1,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
        delay: 0.3
      }
    );
  };

  const animateEmptyState = () => {
    gsap.fromTo(messagesContainerRef.current?.querySelector('.empty-state'), 
      { 
        opacity: 0, 
        scale: 0.8
      }, 
      { 
        opacity: 1, 
        scale: 1,
        duration: 0.8,
        ease: "back.out(1.7)"
      }
    );
  };

  useEffect(() => {
    const loadMessages = async () => {
      try {
        const token = getAuthToken();
        const data = await fetchMessages(token);
        setMessages(data);
        setError(null); // Clear any previous errors on successful fetch
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    // Initial load
    loadMessages();

    // Set up polling
    const intervalId = setInterval(() => {
      loadMessages();
    }, POLLING_INTERVAL);

    // Clean up the interval when the component unmounts
    return () => clearInterval(intervalId);
  }, []); // Empty dependency array as the token is fetched inside loadMessages

  // Animate on mount
  useEffect(() => {
    animateHeader();
  }, []);

  // Animate messages when they load
  useEffect(() => {
    if (!loading && messages.length > 0) {
      setTimeout(() => animateMessages(), 100);
    } else if (!loading && messages.length === 0 && !error) {
      setTimeout(() => animateEmptyState(), 100);
    }
  }, [loading, messages]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <Navbar_Dashboard link="" logout=""/>
      
      <div className="relative">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-700/25 bg-[size:20px_20px] opacity-60"></div>
        
        <div className="relative max-w-6xl mx-auto px-6 py-12">
          {/* Header Section */}
          <div ref={headerRef} className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl mb-6">
              <MessageCircle className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h1 className="text-6xl font-black bg-gradient-to-r from-gray-900 via-gray-700 to-gray-600 dark:from-white dark:via-gray-200 dark:to-gray-400 bg-clip-text text-transparent mb-4">
              Messages
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 font-light max-w-2xl mx-auto">
              Stay connected with your contacts and manage all communications in one place
            </p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="relative">
                <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                <div className="absolute inset-0 w-12 h-12 border-4 border-blue-200 dark:border-blue-800 rounded-full animate-pulse"></div>
              </div>
              <p className="mt-6 text-lg text-gray-600 dark:text-gray-400 font-medium">
                Loading your messages...
              </p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="max-w-2xl mx-auto">
              <Alert 
                color="failure" 
                className="border-0 shadow-lg bg-red-50 dark:bg-red-900/20 backdrop-blur-sm"
              >
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 mr-3" />
                  <span className="font-medium">{error}</span>
                </div>
              </Alert>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && messages.length === 0 && (
            <div ref={messagesContainerRef}>
              <div className="empty-state flex flex-col items-center justify-center py-20">
                <div className="relative mb-8">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-3xl flex items-center justify-center">
                    <Inbox className="w-12 h-12 text-blue-500 dark:text-blue-400" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">0</span>
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  No messages yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-center max-w-md">
                  Your messages will appear here once you start receiving communications from your contacts.
                </p>
              </div>
            </div>
          )}

          {/* Messages Grid */}
          {!loading && !error && messages.length > 0 && (
            <div ref={messagesContainerRef} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {messages.map((message, index) => (
                <div
                  key={message.id}
                  ref={el => messageRefs.current[index] = el}
                  className="group"
                >
                  <Card className="h-full border-0 shadow-lg hover:shadow-2xl transition-all duration-500 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm hover:bg-white dark:hover:bg-gray-800 cursor-pointer transform hover:-translate-y-2 hover:scale-[1.02]">
                    <div className="p-6">
                      {/* Company Icon */}
                      <div className="flex items-center mb-6">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mr-4">
                          <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="w-20 h-2 bg-gray-200 dark:bg-gray-700 rounded-full mb-2"></div>
                          <div className="w-16 h-2 bg-gray-100 dark:bg-gray-600 rounded-full"></div>
                        </div>
                      </div>

                      {/* Company Name */}
                      <div className="mb-6">
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">
                          {message.Société || 'N/A'}
                        </h3>
                        <div className="h-px bg-gradient-to-r from-blue-500/20 to-transparent"></div>
                      </div>

                      {/* View Details Button */}
                      <Link href={`/contacts/${message.id}`} className="block">
                        <Button
                          color="blue"
                          className="w-full group-hover:shadow-lg transition-all duration-300 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 border-0"
                        >
                          <div className="flex items-center justify-center">
                            <span className="font-semibold">View Details</span>
                            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                          </div>
                        </Button>
                      </Link>
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          )}

          {/* Floating Status Indicator */}
          <div className="fixed bottom-6 right-6 z-50">
            <div className="flex items-center space-x-2 bg-white dark:bg-gray-800 rounded-full px-4 py-2 shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Auto-refreshing
              </span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .bg-grid-slate-100 {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' width='32' height='32' fill='none' stroke='rgb(15 23 42 / 0.04)'%3e%3cpath d='m0 .5h32m-32 32v-32'/%3e%3c/svg%3e");
        }
        .dark .bg-grid-slate-700\\/25 {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' width='32' height='32' fill='none' stroke='rgb(51 65 85 / 0.1)'%3e%3cpath d='m0 .5h32m-32 32v-32'/%3e%3c/svg%3e");
        }
      `}</style>
    </div>
  );
}