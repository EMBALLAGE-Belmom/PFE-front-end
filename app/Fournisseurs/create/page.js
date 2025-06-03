'use client';

import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Button, Label, TextInput, Textarea, Spinner, Alert } from 'flowbite-react';
import { HiExclamationCircle, HiCheckCircle, HiArrowLeft, HiPlus } from 'react-icons/hi';
import { gsap } from 'gsap';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { logout } from '@/app/lib/api';

const API_BASE = 'http://127.0.0.1:8000/api';
const REDIRECT_DELAY = 1500;

const initialFormState = {
  société: '',
  email: '',
  telephone: '',
  adresse: '',
};

const fieldConfig = [
  { name: 'société', label: 'Société', placeholder: 'Nom de la société', type: 'text' },
  { name: 'email', label: 'Email', placeholder: 'exemple@domaine.com', type: 'email' },
  { name: 'telephone', label: 'Téléphone', placeholder: '+33 123 456 789', type: 'tel' },
  { name: 'adresse', label: 'Adresse', placeholder: 'Adresse complète', type: 'textarea', rows: 3 },
];

export default function CreateFournisseurPage() {
  const [formData, setFormData] = useState(initialFormState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const router = useRouter();
  
  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const formRef = useRef(null);
  const fieldsRef = useRef([]);

  const accessToken = useMemo(() => 
    typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null, 
    []
  );

  useEffect(() => {
    if (!accessToken) router.push('/login');
    
    // GSAP Animation Timeline
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    
    // Set initial states
    gsap.set([headerRef.current, formRef.current], { opacity: 0, y: 30 });
    gsap.set(fieldsRef.current, { opacity: 0, x: -20 });
    
    // Page entry animation
    tl.to(pageRef.current, { opacity: 1, duration: 0.1 })
      .to(headerRef.current, { opacity: 1, y: 0, duration: 0.6 }, 0.1)
      .to(formRef.current, { opacity: 1, y: 0, duration: 0.7 }, 0.2)
      .to(fieldsRef.current, { 
        opacity: 1, 
        x: 0, 
        duration: 0.5, 
        stagger: 0.1 
      }, 0.4);
  }, [accessToken, router]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError(null);
  }, [error]);

  const validateForm = useCallback(() => {
    const requiredFields = Object.values(formData);
    return requiredFields.every(field => field.trim());
  }, [formData]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setError('Tous les champs sont obligatoires.');
      // Error animation
      gsap.fromTo(formRef.current, 
        { x: -10 }, 
        { x: 10, duration: 0.1, repeat: 3, yoyo: true, ease: "power2.inOut" }
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await axios.post(
        `${API_BASE}/clients/fournisseurs/`,
        formData,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      
      setSuccess('Fournisseur créé avec succès !');
      setFormData(initialFormState);
      
      // Success animation
      gsap.to(formRef.current, { 
        scale: 1.02, 
        duration: 0.3, 
        yoyo: true, 
        repeat: 1,
        ease: "power2.out" 
      });
      
      setTimeout(() => router.push('/Fournisseurs'), REDIRECT_DELAY);
    } catch (err) {
      const message = err.response?.data?.message || 'Échec de la création. Veuillez réessayer.';
      setError(message);
      
      // Error animation
      gsap.fromTo(formRef.current, 
        { x: -10 }, 
        { x: 10, duration: 0.1, repeat: 3, yoyo: true, ease: "power2.inOut" }
      );
    } finally {
      setLoading(false);
    }
  }, [formData, validateForm, accessToken, router]);

  const handleLogout = useCallback(() => {
    logout();
    router.push('/login');
  }, [router]);

  const handleBack = useCallback(() => router.push('/Fournisseurs'), [router]);

  const renderField = (field, index) => {
    const commonProps = {
      id: field.name,
      name: field.name,
      value: formData[field.name],
      onChange: handleInputChange,
      placeholder: field.placeholder,
      required: true,
      className: "mt-1 focus:ring-2 focus:ring-blue-500 transition-all duration-150",
    };

    return (
      <div 
        key={field.name} 
        ref={el => fieldsRef.current[index] = el}
        className="group"
      >
        <Label 
          htmlFor={field.name} 
          value={field.label} 
          className="text-gray-900 dark:text-white font-medium group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-150" 
        />
        {field.type === 'textarea' ? (
          <Textarea {...commonProps} rows={field.rows} />
        ) : (
          <TextInput {...commonProps} type={field.type} />
        )}
      </div>
    );
  };

  if (!accessToken) return null;

  return (
    <div 
      ref={pageRef}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-all duration-300 opacity-0"
    >
      <Navbar_Dashboard link="" logout={handleLogout} />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header 
          ref={headerRef}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <HiPlus className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
              Créer un Fournisseur
            </h1>
          </div>
          <Button
            onClick={handleBack}
            color="gray"
            size="sm"
            className="mt-4 sm:mt-0 group"
          >
            <HiArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform duration-150" />
            Retour
          </Button>
        </header>

        <div 
          ref={formRef}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 max-w-2xl mx-auto backdrop-blur-sm"
        >
          {error && (
            <Alert color="failure" icon={HiExclamationCircle} className="mb-6 animate-pulse">
              {error}
            </Alert>
          )}
          
          {success && (
            <Alert color="success" icon={HiCheckCircle} className="mb-6 animate-pulse">
              {success}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {fieldConfig.map(renderField)}
            
            <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                type="submit"
                disabled={loading || !validateForm()}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] transition-all duration-150 min-w-[120px]"
              >
                {loading ? (
                  <div className="flex items-center">
                    <Spinner size="sm" className="mr-2" />
                    Création...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <HiPlus className="w-4 h-4 mr-2" />
                    Créer
                  </div>
                )}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}