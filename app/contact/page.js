'use client';

import { useState } from 'react';
import { Button, Label, TextInput, Textarea, Card } from 'flowbite-react';
import Component from '@/components/Navbar';
export default function ContactForm() {
  const [formData, setFormData] = useState({
    Société: '',
    Site_Web: '',
    Téléphone: '',
    Message: '',
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({
    success: false,
    error: null,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus({ success: false, error: null });
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/clients/contacts/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }
      
      console.log('Success:', data);
      setSubmitStatus({ success: true, error: null });
      setFormData({
        Société: '',
        Site_Web: '',
        Téléphone: '',
        Message: '',
      });
    } catch (error) {
      console.error('Error:', error);
      setSubmitStatus({ success: false, error: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
    <Component link="/"/>
    <br></br>
    <Card  className="max-w-md mx-auto"> 
      <h2 className="text-lg font-bold dark:text-white">Contactez-nous</h2>
      
      {submitStatus.success && (
        <div className="p-4 mb-4 text-sm text-green-700 bg-green-100 rounded-lg">
          Votre message a été envoyé avec succès!
        </div>
      )}
      
      {submitStatus.error && (
        <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg">
          Erreur: {submitStatus.error}
        </div>
      )}
      
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div>
          <div className="mb-2 block">
            <Label htmlFor="societe" value="Société" />
          </div>
          <TextInput
            id="societe"
            name="Société"
            value={formData.Société}
            onChange={handleChange}
            placeholder="Votre société"
            required
          />
        </div>
        
        <div>
          <div className="mb-2 block">
            <Label htmlFor="site_web" value="Site Web" />
          </div>
          <TextInput
            id="site_web"
            name="Site_Web"
            type="url"
            value={formData.Site_Web}
            onChange={handleChange}
            placeholder="https://example.com"
          />
        </div>
        
        <div>
          <div className="mb-2 block">
            <Label htmlFor="telephone" value="Téléphone" />
          </div>
          <TextInput
            id="telephone"
            name="Téléphone"
            type="tel"
            value={formData.Téléphone}
            onChange={handleChange}
            placeholder="0612345678"
            required
          />
        </div>
        
        <div>
          <div className="mb-2 block">
            <Label htmlFor="message" value="Message" />
          </div>
          <Textarea
            id="message"
            name="Message"
            value={formData.Message}
            onChange={handleChange}
            placeholder="Votre message..."
            required
            rows={4}
          />
        </div>
        
        <Button 
          type="submit" 
          disabled={isSubmitting}
          className="mt-2"
        >
          {isSubmitting ? 'Envoi en cours...' : 'Envoyer'}
        </Button>
      </form>
    </Card>
    </div>
  );
}