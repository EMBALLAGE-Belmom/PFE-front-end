'use client';
import { Button, Label, TextInput } from 'flowbite-react';
import { useState } from 'react';

export default function OperatorForm({ operators, setOperators }) {
  const [newOperator, setNewOperator] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
  });

  const handleAddOperator = () => {
    if (newOperator.nom && newOperator.prenom && newOperator.email && newOperator.telephone) {
      setOperators([...operators, { ...newOperator, id: Date.now() }]);
      setNewOperator({ nom: '', prenom: '', email: '', telephone: '' });
    }
  };

  const handleRemoveOperator = (id) => {
    setOperators(operators.filter((op) => op.id !== id));
  };

  const handleOperatorChange = (id, field, value) => {
    setOperators(
      operators.map((op) =>
        op.id === id ? { ...op, [field]: value } : op
      )
    );
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Opérateurs</h3>
      {operators.map((operator) => (
        <div key={operator.id} className="border p-4 rounded-lg space-y-2">
          <div>
            <Label htmlFor={`nom-${operator.id}`} value="Nom" />
            <TextInput
              id={`nom-${operator.id}`}
              value={operator.nom}
              onChange={(e) => handleOperatorChange(operator.id, 'nom', e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor={`prenom-${operator.id}`} value="Prénom" />
            <TextInput
              id={`prenom-${operator.id}`}
              value={operator.prenom}
              onChange={(e) => handleOperatorChange(operator.id, 'prenom', e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor={`email-${operator.id}`} value="Email" />
            <TextInput
              id={`email-${operator.id}`}
              type="email"
              value={operator.email}
              onChange={(e) => handleOperatorChange(operator.id, 'email', e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor={`telephone-${operator.id}`} value="Téléphone" />
            <TextInput
              id={`telephone-${operator.id}`}
              value={operator.telephone}
              onChange={(e) => handleOperatorChange(operator.id, 'telephone', e.target.value)}
              required
            />
          </div>
          <Button color="failure" onClick={() => handleRemoveOperator(operator.id)}>
            Remove
          </Button>
        </div>
      ))}
      <div className="border p-4 rounded-lg space-y-2">
        <h4 className="text-md font-medium">Add New Opérateur</h4>
        <div>
          <Label htmlFor="new-nom" value="Nom" />
          <TextInput
            id="new-nom"
            value={newOperator.nom}
            onChange={(e) => setNewOperator({ ...newOperator, nom: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="new-prenom" value="Prénom" />
          <TextInput
            id="new-prenom"
            value={newOperator.prenom}
            onChange={(e) => setNewOperator({ ...newOperator, prenom: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="new-email" value="Email" />
          <TextInput
            id="new-email"
            type="email"
            value={newOperator.email}
            onChange={(e) => setNewOperator({ ...newOperator, email: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="new-telephone" value="Téléphone" />
          <TextInput
            id="new-telephone"
            value={newOperator.telephone}
            onChange={(e) => setNewOperator({ ...newOperator, telephone: e.target.value })}
          />
        </div>
        <Button color="primary" onClick={handleAddOperator}>
          Add Opérateur
        </Button>
      </div>
    </div>
  );
}