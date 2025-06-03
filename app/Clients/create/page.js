'use client';
import { useState } from 'react';
import axios from 'axios';
import { Card, TextInput, Button, Label, FileInput, Spinner } from 'flowbite-react';
import { HiPlus, HiTrash, HiOfficeBuilding, HiMail, HiPhone, HiLocationMarker, HiPhotograph, HiUserGroup, HiUser, HiIdentification } from 'react-icons/hi';
import Navbar_Dashboard from '@/components/Navbar_Dashboard';
import { useRouter } from 'next/navigation';
import { logout } from '@/app/lib/api';

// Instance Axios
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api',
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    ...(process.env.NODE_ENV !== 'production' && { 'ngrok-skip-browser-warning': 'true' }),
  },
});

export default function FormulaireCreationClient() {
  // État du client
  const [societe, setSociete] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [adresse, setAdresse] = useState('');
  const [image, setImage] = useState(null);

  // État des opérateurs
  const [operateurs, setOperateurs] = useState([
    { nom: '', prenom: '', email: '', telephone: '' },
  ]);

  // État du formulaire
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const router = useRouter();

  // Obtenir le jeton d'authentification
  const getAuthToken = () => {
    const token = localStorage.getItem('accessToken') || '';
    console.log('Jeton d\'authentification:', token ? 'Présent' : 'Absent');
    return token;
  };

  // Ajouter un opérateur
  const addOperateur = () => {
    setOperateurs([...operateurs, { nom: '', prenom: '', email: '', telephone: '' }]);
  };

  // Supprimer un opérateur
  const removeOperateur = (index) => {
    setOperateurs(operateurs.filter((_, i) => i !== index));
  };

  // Mettre à jour le champ de l'opérateur
  const handleOperateurChange = (index, field, value) => {
    const updatedOperateurs = [...operateurs];
    updatedOperateurs[index][field] = value;
    setOperateurs(updatedOperateurs);
  };

  // Gérer la soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    // Valider le client
    if (!societe.trim()) {
      setError('Le nom de l\'entreprise est requis');
      setLoading(false);
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Un email valide est requis');
      setLoading(false);
      return;
    }
    if (!telephone || !/^\d{9,15}$/.test(telephone)) {
      setError('Un numéro de téléphone valide (9-15 chiffres) est requis');
      setLoading(false);
      return;
    }
    if (!adresse.trim()) {
      setError('L\'adresse est requise');
      setLoading(false);
      return;
    }

    // Valider les opérateurs
    for (let i = 0; i < operateurs.length; i++) {
      const op = operateurs[i];
      if (!op.nom.trim()) {
        setError(`Opérateur ${i + 1}: Le nom de famille est requis`);
        setLoading(false);
        return;
      }
      if (!op.prenom.trim()) {
        setError(`Opérateur ${i + 1}: Le prénom est requis`);
        setLoading(false);
        return;
      }
      if (!op.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(op.email)) {
        setError(`Opérateur ${i + 1}: Un email valide est requis`);
        setLoading(false);
        return;
      }
      if (!op.telephone || !/^\d{9,15}$/.test(op.telephone)) {
        setError(`Opérateur ${i + 1}: Un téléphone valide (9-15 chiffres) est requis`);
        setLoading(false);
        return;
      }
    }

    try {
      const token = getAuthToken();
      if (!token) throw new Error('Aucun jeton d\'authentification trouvé');

      // Créer le client
      const formData = new FormData();
      formData.append('société', societe.trim());
      formData.append('email', email);
      formData.append('telephone', telephone);
      formData.append('adresse', adresse.trim());
      if (image) formData.append('image', image);

      console.log('POST /clients/ Payload:', {
        société: societe.trim(),
        email,
        telephone,
        adresse: adresse.trim(),
        image: image ? image.name : null,
      });

      const clientResponse = await api.post('/clients/', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('POST /clients/ Réponse:', clientResponse.data);

      const clientId = clientResponse.data.id;

      // Créer les opérateurs
      const operatorPromises = operateurs.map(async (op) => {
        const opData = {
          Société: clientId,
          nom: op.nom.trim(),
          prenom: op.prenom.trim(),
          email: op.email,
          telephone: op.telephone,
        };
        console.log('POST /opérateurs/ Payload:', opData);
        const response = await api.post('/clients/opérateurs/', opData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log('POST /opérateurs/ Réponse:', response.data);
        return response;
      });

      await Promise.all(operatorPromises);

      setSuccess('Client et opérateurs créés avec succès !');
      setTimeout(() => {
        router.push('/Clients');
      }, 2000);
    } catch (err) {
      let errorMessage = 'Échec de la création du client';
      if (err.response) {
        if (err.response.status === 400) {
          const errors = err.response.data;
          errorMessage = Object.entries(errors)
            .map(([key, value]) => `${key}: ${value}`)
            .join(', ');
        } else if (err.response.status === 401) {
          errorMessage = 'Non autorisé : Veuillez vous connecter';
          setTimeout(() => router.push('/login'), 4000);
        } else {
          errorMessage = err.response.data?.detail || err.message;
        }
      } else {
        errorMessage = err.message;
      }
      setError(errorMessage);
      console.error('Erreur de soumission:', {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  console.log('Rendu avec l\'état:', { societe, email, telephone, adresse, image: image?.name, operateurs, loading, error });

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 transition-colors duration-300">
      <Navbar_Dashboard link="" logout={handleLogout} />
      
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-5xl mx-auto overflow-hidden shadow-lg border-0 dark:border-gray-700">
                 <button
            className="mb-4 w-fit sm:mb-6 px-3 sm:px-4 py-2 bg-blue-500 dark:bg-gray-700 text-gray-100 dark:text-gray-200 rounded-lg flex items-center hover:bg-blue-700 dark:hover:bg-gray-600 transition-colors duration-200 text-sm sm:text-base"
            onClick={() => router.push("/Clients")}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 sm:h-5 w-4 sm:w-5 mr-2 text-gray-300 dark:text-gray-300"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                clipRule="evenodd"
              />
            </svg>
            <span className="font-medium">Retour</span>
          </button>
          <div className="bg-indigo-600 dark:bg-indigo-700 p-6 text-white">
            <h1 className="text-3xl font-bold flex items-center">
              <HiOfficeBuilding className="mr-3 h-8 w-8" />
              Enregistrement d&apos;un Nouveau Client
            </h1>
            <p className="mt-2 text-indigo-100 dark:text-indigo-200">
              Remplissez les détails ci-dessous pour créer un nouveau compte client
            </p>
          </div>

          <div className="p-6">
            {error && (
              <div className="p-4 mb-6 text-sm font-medium rounded-lg bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 text-red-800 dark:text-red-400 flex items-center">
                <svg className="w-5 h-5 mr-2 text-red-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            {success && (
              <div className="p-4 mb-6 text-sm font-medium rounded-lg bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 text-green-800 dark:text-green-400 flex items-center">
                <svg className="w-5 h-5 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                {success}
              </div>
            )}

            {loading && (
              <div className="flex justify-center items-center p-8">
                <Spinner size="xl" color="purple" />
                <span className="ml-3 text-lg font-medium text-indigo-700 dark:text-indigo-300">Traitement de votre demande...</span>
              </div>
            )}

            {!loading && (
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Section Détails du Client */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                  <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-white flex items-center border-b pb-3 border-gray-200 dark:border-gray-700">
                    <HiOfficeBuilding className="mr-2 h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                    Informations sur l&apos;Entreprise
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="societe" value="Nom de l'Entreprise" className="text-gray-700 dark:text-gray-300 font-medium flex items-center">
                        <HiIdentification className="mr-2 h-5 w-5 text-indigo-500" />
                        Nom de l&apos;Entreprise
                      </Label>
                      <TextInput
                        id="societe"
                        type="text"
                        value={societe}
                        onChange={(e) => setSociete(e.target.value)}
                        placeholder="Entrez le nom de l'entreprise"
                        required
                        disabled={loading}
                        className="mt-1"
                        sizing="lg"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="email" value="Email" className="text-gray-700 dark:text-gray-300 font-medium flex items-center">
                        <HiMail className="mr-2 h-5 w-5 text-indigo-500" />
                        Adresse Email
                      </Label>
                      <TextInput
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="entreprise@exemple.com"
                        required
                        disabled={loading}
                        className="mt-1"
                        sizing="lg"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="telephone" value="Téléphone" className="text-gray-700 dark:text-gray-300 font-medium flex items-center">
                        <HiPhone className="mr-2 h-5 w-5 text-indigo-500" />
                        Numéro de Téléphone
                      </Label>
                      <TextInput
                        id="telephone"
                        type="text"
                        value={telephone}
                        onChange={(e) => setTelephone(e.target.value)}
                        placeholder="par ex., 052293600"
                        required
                        disabled={loading}
                        className="mt-1"
                        sizing="lg"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="adresse" value="Adresse" className="text-gray-700 dark:text-gray-300 font-medium flex items-center">
                        <HiLocationMarker className="mr-2 h-5 w-5 text-indigo-500" />
                        Adresse du Bureau
                      </Label>
                      <TextInput
                        id="adresse"
                        type="text"
                        value={adresse}
                        onChange={(e) => setAdresse(e.target.value)}
                        placeholder="Adresse complète de l'entreprise"
                        required
                        disabled={loading}
                        className="mt-1"
                        sizing="lg"
                      />
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <Label htmlFor="image" value="Logo de l'Entreprise" className="text-gray-700 dark:text-gray-300 font-medium flex items-center">
                      <HiPhotograph className="mr-2 h-5 w-5 text-indigo-500" />
                      Logo de l&apos;Entreprise (Optionnel)
                    </Label>
                    <div className="mt-1 flex items-center">
                      <FileInput
                        id="image"
                        accept="image/jpeg,image/png"
                        onChange={(e) => setImage(e.target.files[0])}
                        disabled={loading}
                        className="flex-grow"
                        helperText="Format PNG ou JPG recommandé"
                        sizing="lg"
                      />
                    </div>
                    {image && (
                      <div className="mt-2 px-3 py-2 rounded-md bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 text-sm flex items-center">
                        <HiPhotograph className="mr-2 h-5 w-5" />
                        Sélectionné : {image.name}
                      </div>
                    )}
                  </div>
                </div>

                {/* Section Opérateurs */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                  <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-white flex items-center border-b pb-3 border-gray-200 dark:border-gray-700">
                    <HiUserGroup className="mr-2 h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                    Opérateurs
                  </h2>
                  
                  {operateurs.map((op, index) => (
                    <div key={index} className="mb-6 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-5 border border-gray-100 dark:border-gray-700">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-800 dark:text-white flex items-center">
                          <HiUser className="mr-2 h-5 w-5 text-indigo-500" />
                          Opérateur {index + 1}
                        </h3>
                        {operateurs.length > 1 && (
                          <Button
                            type="button"
                            color="failure"
                            size="xs"
                            pill
                            onClick={() => removeOperateur(index)}
                            disabled={loading}
                            className="transition-all duration-200 hover:bg-red-7
                            00"
                          >
                            <HiTrash className="mr-1 h-4 w-4" />
                            Supprimer
                          </Button>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor={`nom-${index}`} value="Nom de Famille" className="text-gray-700 dark:text-gray-300 font-medium" />
                          <TextInput
                            id={`nom-${index}`}
                            type="text"
                            value={op.nom}
                            onChange={(e) => handleOperateurChange(index, 'nom', e.target.value)}
                            placeholder="Nom de famille"
                            required
                            disabled={loading}
                            className="mt-1"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor={`prenom-${index}`} value="Prénom" className="text-gray-700 dark:text-gray-300 font-medium" />
                          <TextInput
                            id={`prenom-${index}`}
                            type="text"
                            value={op.prenom}
                            onChange={(e) => handleOperateurChange(index, 'prenom', e.target.value)}
                            placeholder="Prénom"
                            required
                            disabled={loading}
                            className="mt-1"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor={`op-email-${index}`} value="Email" className="text-gray-700 dark:text-gray-300 font-medium" />
                          <TextInput
                            id={`op-email-${index}`}
                            type="email"
                            value={op.email}
                            onChange={(e) => handleOperateurChange(index, 'email', e.target.value)}
                            placeholder="operateur@exemple.com"
                            required
                            disabled={loading}
                            className="mt-1"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor={`op-telephone-${index}`} value="Téléphone" className="text-gray-700 dark:text-gray-300 font-medium" />
                          <TextInput
                            id={`op-telephone-${index}`}
                            type="text"
                            value={op.telephone}
                            onChange={(e) => handleOperateurChange(index, 'telephone', e.target.value)}
                            placeholder="par ex., 052293601"
                            required
                            disabled={loading}
                            className="mt-1"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <Button
                    type="button"
                    color="purple"
                    onClick={addOperateur}
                    disabled={loading}
                    className="w-full sm:w-auto mt-4"
                    pill
                  >
                    <HiPlus className="mr-2 h-5 w-5" />
                    Ajouter un Autre Opérateur
                  </Button>
                </div>

                {/* Bouton de Soumission */}
                <div className="flex justify-end pt-6">
                  <Button 
                    type="submit" 
                    disabled={loading} 
                    color="success" 
                    size="lg"
                    className="w-full sm:w-auto px-8 font-medium"
                    pill
                  >
                    {loading ? (
                      <>
                        <Spinner size="sm" className="mr-2" /> 
                        Création...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        Enregistrer le Client
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}