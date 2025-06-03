"use client"; // Mark as client-side component

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { Alert, Button, Card } from 'flowbite-react';
import { 
  Building2, 
  Globe, 
  Phone, 
  MessageSquare, 
  Calendar, 
  ArrowLeft, 
  Loader2, 
  AlertCircle, 
  Hash,
  ExternalLink,
  User
} from 'lucide-react';
import axios from 'axios';
import { use } from 'react';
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

async function fetchContact(id, token) {
  if (!id) {
    throw new Error('Contact ID is missing.');
  }
  if (!token) {
    throw new Error('No authentication token found. Please log in.');
  }

  try {
    const response = await api.get(`/clients/contacts/${id}/`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(`Failed to fetch contact details: ${error.response?.status || error.message}`);
  }
}

export default function ContactDetailsPage({ params: paramsPromise }) {
  // Unwrap params Promise using React.use()
  const params = use(paramsPromise);
  const id = params.id; // Safely access id after unwrapping

  const [contact, setContact] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // Animation refs
  const headerRef = useRef(null);
  const cardRef = useRef(null);
  const detailsRef = useRef([]);
  const backButtonRef = useRef(null);

  // Animation functions
  const animateHeader = () => {
    gsap.fromTo(headerRef.current, 
      { 
        opacity: 0, 
        y: -30,
        scale: 0.95
      }, 
      { 
        opacity: 1, 
        y: 0,
        scale: 1,
        duration: 0.8,
        ease: "power3.out"
      }
    );
  };

  const animateCard = () => {
    gsap.fromTo(cardRef.current, 
      { 
        opacity: 0, 
        y: 50,
        scale: 0.9
      }, 
      { 
        opacity: 1, 
        y: 0,
        scale: 1,
        duration: 1,
        ease: "power3.out",
        delay: 0.2
      }
    );
  };

  const animateDetails = () => {
    gsap.fromTo(detailsRef.current, 
      { 
        opacity: 0, 
        x: -20
      }, 
      { 
        opacity: 1, 
        x: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
        delay: 0.5
      }
    );
  };

  const animateBackButton = () => {
    gsap.fromTo(backButtonRef.current, 
      { 
        opacity: 0, 
        y: 20
      }, 
      { 
        opacity: 1, 
        y: 0,
        duration: 0.6,
        ease: "power2.out",
        delay: 0.8
      }
    );
  };

  useEffect(() => {
    const loadContact = async () => {
      try {
        if (!id) {
          throw new Error('Contact ID is missing.');
        }
        const token = getAuthToken();
        const data = await fetchContact(id, token);
        setContact(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadContact();
  }, [id]); // Use id as dependency

  // Animate on mount
  useEffect(() => {
    animateHeader();
  }, []);

  // Animate content when loaded
  useEffect(() => {
    if (contact && !loading) {
      setTimeout(() => {
        animateCard();
        animateDetails();
        animateBackButton();
      }, 100);
    }
  }, [contact, loading]);

  const contactDetails = [
    {
      icon: Hash,
      label: 'ID',
      value: contact?.id,
      color: 'text-gray-600 dark:text-gray-400'
    },
    {
      icon: Building2,
      label: 'Company',
      value: contact?.Société || 'N/A',
      color: 'text-blue-600 dark:text-blue-400',
      isTitle: true
    },
    {
      icon: Globe,
      label: 'Website',
      value: contact?.Site_Web,
      color: 'text-green-600 dark:text-green-400',
      isLink: true
    },
    {
      icon: Phone,
      label: 'Phone',
      value: contact?.Téléphone || 'N/A',
      color: 'text-purple-600 dark:text-purple-400'
    },
    {
      icon: MessageSquare,
      label: 'Message',
      value: contact?.Message || 'N/A',
      color: 'text-orange-600 dark:text-orange-400',
      isMessage: true
    },
    {
      icon: Calendar,
      label: 'Date',
      value: contact?.date_du_message
        ? new Date(contact.date_du_message).toLocaleString()
        : 'N/A',
      color: 'text-indigo-600 dark:text-indigo-400'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-900 dark:to-blue-900/20">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-700/25 bg-[size:20px_20px] opacity-40"></div>
      
      <div className="relative max-w-5xl mx-auto px-6 py-12">
        {/* Header Section */}
        <div ref={headerRef} className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl mb-6">
            <User className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="text-5xl font-black bg-gradient-to-r from-gray-900 via-blue-700 to-indigo-600 dark:from-white dark:via-blue-200 dark:to-indigo-400 bg-clip-text text-transparent mb-4">
            Contact Details
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 font-light">
            Comprehensive information about your contact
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
              Loading contact details...
            </p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="max-w-2xl mx-auto mb-8">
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

        {/* Not Found State */}
        {!contact && !error && !loading && (
          <div className="max-w-2xl mx-auto mb-8">
            <Alert 
              color="info" 
              className="border-0 shadow-lg bg-blue-50 dark:bg-blue-900/20 backdrop-blur-sm"
            >
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 mr-3" />
                <span className="font-medium">Contact not found.</span>
              </div>
            </Alert>
          </div>
        )}
        {/* Back Button */}
        {!loading && (
          <div ref={backButtonRef} className="text-center">
            <Link href="/contacts">
              <Button
                color="blue"
                size="lg"
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="flex items-center">
                  <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
                  <span className="font-semibold">Back to Messages</span>
                </div>
              </Button>
            </Link>
          </div>
        )}
      </div>
        {/* Contact Details Card */}
        {contact && !loading && (
          <div ref={cardRef} className="mb-8">
            <Card className="border-0 shadow-2xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm overflow-hidden">
              <div className="p-8">
                {/* Company Header */}
                <div className="text-center mb-8 pb-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Building2 className="w-10 h-10 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    {contact.Société || 'N/A'}
                  </h2>
                  <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full mx-auto"></div>
                </div>

                {/* Details Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                  {contactDetails.map((detail, index) => {
                    const IconComponent = detail.icon;
                    return (
                      <div
                        key={detail.label}
                        ref={el => detailsRef.current[index] = el}
                        className={`p-6 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-700/50 hover:shadow-lg transition-all duration-300 ${
                          detail.isMessage ? 'md:col-span-2' : ''
                        }`}
                      >
                        <div className="flex items-start space-x-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                            detail.isTitle 
                              ? 'bg-blue-100 dark:bg-blue-900/30' 
                              : 'bg-gray-100 dark:bg-gray-700/50'
                          }`}>
                            <IconComponent className={`w-6 h-6 ${detail.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                              {detail.label}
                            </h3>
                            {detail.isLink && detail.value ? (
                              <a
                                href={detail.value}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center ${detail.color} hover:underline text-lg font-medium group`}
                              >
                                <span className="break-all">{detail.value}</span>
                                <ExternalLink className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-200" />
                              </a>
                            ) : (
                              <p className={`${
                                detail.isTitle 
                                  ? 'text-2xl font-bold text-gray-900 dark:text-white' 
                                  : detail.isMessage
                                  ? 'text-lg text-gray-700 dark:text-gray-300 leading-relaxed'
                                  : 'text-lg font-medium text-gray-800 dark:text-gray-200'
                              } break-words`}>
                                {detail.value}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          </div>
        )}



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