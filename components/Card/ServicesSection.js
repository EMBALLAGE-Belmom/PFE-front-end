'use client';

import ServiceCard from './ServiceCard';

// Importation des images
import deliveryTruck from './services/icons/delivery-truck (1).gif';
import Warehouse from './services/icons/warehouse (1).gif';
import Manufacturing from './services/icons/conveyor-belt.gif';
import recommandation from "./services/icons/recommendation.gif";
export default function ServicesSection() {
  const services = [
    {
      src:Warehouse ,
      title: 'Stockage Des produits',
      description: 'Création de sites web modernes, performants et responsives.',
    },
    {
      src:deliveryTruck , // Remplacez par le chemin correct de l'image
      title: 'Livraison des produits',
      description: 'Développement d’apps iOS et Android avec React Native.',
    },
    {
      src: Manufacturing, // Remplacez par le chemin correct de l'image
      title: 'Production des cartons',
      description: 'Expérience utilisateur intuitive et design professionnel.',
    },
    {
      src: recommandation, // Remplacez par le chemin correct de l'image
      title: 'Options standards',
      description: 'Optimisation de votre visibilité sur les moteurs de recherche.',
    },
  ];

  return (
    <section className="py-16 px-4 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto text-center mb-12">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">
          Nos Services
        </h2>
        <p className="mt-4 text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Découvrez nos principales expertises pour propulser votre projet.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 justify-items-center">
        {services.map((service, index) => (
          <ServiceCard
            key={index}
            src={service.src}
            title={service.title}
            description={service.description}
          />
        ))}
      </div>
    </section>
  );
}
