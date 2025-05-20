'use client';
import { Button, Label, TextInput, Textarea } from 'flowbite-react';
import { useState } from 'react';

export default function ClientForm({ initialData, onSubmit, submitText }) {
  const [formData, setFormData] = useState({
    société: initialData?.société || '',
    email: initialData?.email || '',
    telephone: initialData?.telephone || '',
    adresse: initialData?.adresse || '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg mx-auto">
      <div>
        <Label htmlFor="société" value="Société" />
        <TextInput
          id="société"
          name="société"
          value={formData.société}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="email" value="Email" />
        <TextInput
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="telephone" value="Téléphone" />
        <TextInput
          id="telephone"
          name="telephone"
          value={formData.telephone}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="adresse" value="Adresse" />
        <Textarea
          id="adresse"
          name="adresse"
          value={formData.adresse}
          onChange={handleChange}
          required
        />
      </div>
      <Button type="submit" color="primary">
        {submitText}
      </Button>
    </form>
  );
}