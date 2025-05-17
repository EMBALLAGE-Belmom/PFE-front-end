'use client';

import './ClientCard.css'; // ton fichier CSS pour le style carte

export default function ClientCard({ client }) {
  return (
    <div className="client-card">
      <div className="card-front">
        <img src={client.logo} alt={client.name} className="client-logo" />
        <h3>{client.name}</h3>
        <p>{client.industry}</p>
      </div>
      <div className="card-back">
        <p>{client.description}</p>
        <a href={client.website} target="_blank" rel="noreferrer" className="btn-website">
          Voir le site
        </a>
      </div>
    </div>
  );
}
