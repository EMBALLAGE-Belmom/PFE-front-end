import React, { useEffect, useRef } from 'react';
import { Building2, Star, Users, Award } from 'lucide-react';
import ClientCard from './ClientsCards/CardClient';
import GPC from "./Card/logos/GPC.png";
import st from "./Card/logos/st micro electronics.svg"; 
import exxelia from "./Card/logos/exxelia_logo.webp";
import CAROM from "./Card/logos/carologo.png";
// Mock client data with placeholder logos
const clients = [
  {
    id: 1,
    name: "ST Microelectronics",
    logo: st,
    industry: "Semi-conducteurs Électroniques",
    partnership: "5+ years",
    color: "bg-white",
    bgColor: "bg-gradient-to-br from-blue-50 to-purple-50",
    darkBgColor: "dark:from-blue-900/20 dark:to-purple-900/20"
  },
  {
    id: 2,
    name: "Exxelia Group",
    logo: exxelia,
    industry: "Composants Électroniques",
    partnership: "3+ years",
    color: "bg-white",
    bgColor: "bg-gradient-to-br from-emerald-50 to-teal-50",
    darkBgColor: "dark:from-emerald-900/20 dark:to-teal-900/20"
  },
  {
    id: 3,
    name: "GPC Carton",
    logo: GPC,
    industry: "Emballage Ondulé",
    partnership: "4+ years",
    color: "bg-white",
    bgColor: "bg-gradient-to-br from-orange-50 to-red-50",
    darkBgColor: "dark:from-orange-900/20 dark:to-red-900/20"
  },
  {
    id: 4,
    name: "Caro.M",
    logo: CAROM,
    industry: "Construction et Matériaux de Construction",
    partnership: "2+ years",
    color: "bg-white",
    bgColor: "bg-gradient-to-br from-indigo-50 to-blue-50",
    darkBgColor: "dark:from-indigo-900/20 dark:to-blue-900/20"
  },
  {
    id: 5,
    name: "Smurfit Kappa",
    logo: GPC,
    industry: "Emballages en Papier",
    partnership: "6+ years",
    color: "bg-white",
    bgColor: "bg-gradient-to-br from-pink-50 to-rose-50",
    darkBgColor: "dark:from-pink-900/20 dark:to-rose-900/20"
  },
  {
    id: 6,
    name: "Good Pack Carton",
    logo: GPC,
    industry: "Conteneurs Réutilisables",
    partnership: "1+ years",
    color: "bg-white",
    bgColor: "bg-gradient-to-br from-cyan-50 to-blue-50",
    darkBgColor: "dark:from-cyan-900/20 dark:to-blue-900/20"
  }
];



function ClientCardSection() {
  const sectionRef = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const title = titleRef.current;
    
    if (!section || !title) return;

    // Title animation
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            title.style.transition = 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)';
            title.style.opacity = '1';
            title.style.transform = 'translateY(0px)';
            
            // Add shimmer effect
            setTimeout(() => {
              title.style.background = 'linear-gradient(90deg, #1f2937, #3b82f6, #1f2937)';
              title.style.backgroundSize = '200% 100%';
              title.style.backgroundClip = 'text';
              title.style.webkitBackgroundClip = 'text';
              title.style.color = 'transparent';
              title.style.animation = 'shimmer 2s ease-in-out';
            }, 500);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(section);

    // Add shimmer keyframes
    const style = document.createElement('style');
    style.textContent = `
      @keyframes shimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }
    `;
    document.head.appendChild(style);

    return () => {
      observer.disconnect();
      document.head.removeChild(style);
    };
  }, []);

  return (
    <section 
      ref={sectionRef}
      className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-white 
                dark:from-gray-900 dark:to-gray-800 min-h-screen flex flex-col justify-center"
    >
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 dark:bg-blue-400/5 
                       rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 dark:bg-purple-400/5 
                       rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section title */}
        <div className="text-center mb-16">
          <h2 
            ref={titleRef}
            className="text-5xl md:text-6xl font-extrabold mb-4 text-gray-800 dark:text-white"
            style={{ 
              opacity: 0, 
              transform: 'translateY(30px)',
            }}
          >
            Nos Clients
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-600 mx-auto rounded-full" />
          <p className="mt-6 text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Découvrez les entreprises qui nous font confiance pour leurs projets les plus innovants
          </p>
        </div>

        {/* Client cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center">
          {clients.map((client, index) => (
            <ClientCard
              key={`${client.name}-${client.id}`}
              client={client}
              index={index}
            />
          ))}
        </div>


      </div>
    </section>
  );
}

export default ClientCardSection;