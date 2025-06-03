'use client';

import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ServiceCard from './ServiceCard';

// Importation des images
import deliveryTruck from './services/icons/delivery-truck (1).gif';
import Warehouse from './services/icons/warehouse (1).gif';
import Manufacturing from './services/icons/conveyor-belt.gif';
import recommandation from "./services/icons/recommendation.gif";

gsap.registerPlugin(ScrollTrigger);

export default function ServicesSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const gridRef = useRef(null);

  const services = [
    {
      src: Warehouse,
      title: 'Stockage Des produits',
      description: 'Création de sites web modernes, performants et responsives.',
    },
    {
      src: deliveryTruck,
      title: 'Livraison des produits',
      description: 'Développement d\'apps iOS et Android avec React Native.',
    },
    {
      src: Manufacturing,
      title: 'Production des cartons',
      description: 'Expérience utilisateur intuitive et design professionnel.',
    },
    {
      src: recommandation,
      title: 'Options standards',
      description: 'Optimisation de votre visibilité sur les moteurs de recherche.',
    },
  ];

  useEffect(() => {
    const section = sectionRef.current;
    const header = headerRef.current;
    const grid = gridRef.current;

    // Header animation
    gsap.fromTo(header.children,
      {
        y: 60,
        opacity: 0
      },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.2,
        ease: "power2.out",
        scrollTrigger: {
          trigger: header,
          start: "top 85%",
          end: "bottom 15%",
        }
      }
    );

    // Grid container animation
    gsap.fromTo(grid,
      {
        opacity: 0,
        scale: 0.95
      },
      {
        opacity: 1,
        scale: 1,
        duration: 0.6,
        ease: "power2.out",
        scrollTrigger: {
          trigger: grid,
          start: "top 85%",
          end: "bottom 15%",
        }
      }
    );

  }, []);

  return (
    <section 
      ref={sectionRef}
      id="NosServices" 
      className="relative py-20 px-4 bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 overflow-hidden"
    >
      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-blue-50 dark:bg-blue-900/10 rounded-full blur-3xl opacity-30 -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-50 dark:bg-purple-900/10 rounded-full blur-3xl opacity-30 translate-x-1/2 translate-y-1/2"></div>
      
      {/* Content container */}
      <div className="relative max-w-7xl mx-auto">
        
        {/* Header section */}
        <div ref={headerRef} className="text-center mb-16">
          
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Nos Services
            <span className="block text-2xl lg:text-3xl font-normal text-blue-600 dark:text-blue-400 mt-2">
              Excellence & Innovation
            </span>
          </h2>
          
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Découvrez nos principales expertises pour propulser votre projet vers de nouveaux sommets. 
            Nous combinons savoir-faire technique et vision stratégique pour des résultats exceptionnels.
          </p>
          
  
        </div>

        {/* Services grid */}
        <div ref={gridRef} className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 justify-items-center">
          {services.map((service, index) => (
            <ServiceCard
              key={index}
              src={service.src}
              title={service.title}
              description={service.description}
            />
          ))}
        </div>

 
 
      </div>
    </section>
  );
}