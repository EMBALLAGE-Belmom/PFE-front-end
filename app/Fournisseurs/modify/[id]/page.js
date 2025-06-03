'use client';

import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import { Button, Label, TextInput, Textarea, Spinner, Alert } from 'flowbite-react';
import { HiExclamationCircle, HiCheckCircle, HiArrowLeft, HiPencil } from 'react-icons/hi';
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

export default function ModifyFournisseurPage() {
  const [formData, setFormData] = useState(initialFormState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const router = useRouter();
  const { id } = useParams();
  
  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const formRef = useRef(null);
  const fieldsRef = useRef([]);
  const skeletonRef = useRef(null);

  const accessToken = useMemo(() => 
    typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null, 
    []
  );

  const animatePageEntry = useCallback(() => {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    
    gsap.set([headerRef.current, formRef.current], { opacity: 0, y: 30 });
    gsap.set(fieldsRef.current, { opacity: 0, x: -20 });
    
    tl.to(pageRef.current, { opacity: 1, duration: 0.1 })
      .to(headerRef.current, { opacity: 1, y: 0, duration: 0.6 }, 0.1)
      .to(formRef.current, { opacity: 1, y: 0, duration: 0.7 }, 0.2)
      .to(fieldsRef.current, { 
        opacity: 1, 
        x: 0, 
        duration: 0.5, 
        stagger: 0.1 
      }, 0.4);
  }, []);

  const animateContentLoad = useCallback(() => {
    gsap.fromTo(skeletonRef.current, 
      { opacity: 1 }, 
      { opacity: 0, duration: 0.3, onComplete: animatePageEntry }
    );
  }, [animatePageEntry]);

  useEffect(() => {
    if (!accessToken) {
      router.push('/login');
      return;
    }

    const fetchFournisseur = async () => {
      try {
        const { data } = await axios.get(`${API_BASE}/clients/fournisseur/${id}/`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        
        setFormData({
          société: data.société || '',
          email: data.email || '',
          telephone: data.telephone || '',
          adresse: data.adresse || '',
        });
        
        setLoading(false);
        setTimeout(animateContentLoad, 100);
      } catch (err) {
        setError(err.response?.data?.message || 'Échec de la récupération du fournisseur.');
        router.push('/login');
        setLoading(false);
      }
    };

    if (id) fetchFournisseur();
    else {
      setError('ID du fournisseur manquant.');
      setLoading(false);
    }
  }, [id, router, accessToken, animateContentLoad]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError(null);
  }, [error]);

  const validateForm = useCallback(() => 
    Object.values(formData).every(field => field.trim()), 
    [formData]
  );

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setError('Tous les champs sont obligatoires.');
      gsap.fromTo(formRef.current, 
        { x: -10 }, 
        { x: 10, duration: 0.1, repeat: 3, yoyo: true, ease: "power2.inOut" }
      );
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await axios.put(
        `${API_BASE}/clients/fournisseur/${id}/`,
        formData,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      
      setSuccess('Fournisseur modifié avec succès !');
      
      gsap.to(formRef.current, { 
        scale: 1.02, 
        duration: 0.3, 
        yoyo: true, 
        repeat: 1,
        ease: "power2.out" 
      });
      
      setTimeout(() => router.push('/Fournisseurs'), REDIRECT_DELAY);
    } catch (err) {
      const message = err.response?.data?.message || 'Échec de la modification.';
      setError(message);
      
      gsap.fromTo(formRef.current, 
        { x: -10 }, 
        { x: 10, duration: 0.1, repeat: 3, yoyo: true, ease: "power2.inOut" }
      );
    } finally {
      setLoading(false);
    }
  }, [formData, validateForm, accessToken, id, router]);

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

  const LoadingSkeleton = () => (
    <div ref={skeletonRef} className="animate-pulse space-y-6">
      {[...Array(4)].map((_, i) => (
        <div key={i}>
          <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-20 mb-2"></div>
          <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <Navbar_Dashboard link="" logout={handleLogout} />
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 max-w-2xl mx-auto">
            <LoadingSkeleton />
          </div>
        </main>
      </div>
    );
  }

  if (error && !formData.société) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <Alert color="failure" icon={HiExclamationCircle} className="max-w-md mx-4">
          {error}
        </Alert>
      </div>
    );
  }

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
            <div className="p-2 bg-amber-100 dark:bg-amber-900 rounded-lg">
              <HiPencil className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
              Modifier un Fournisseur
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
                className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] transition-all duration-150 min-w-[120px]"
              >
                {loading ? (
                  <div className="flex items-center">
                    <Spinner size="sm" className="mr-2" />
                    Modification...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <HiPencil className="w-4 h-4 mr-2" />
                    Modifier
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