import { Building2, Star, Users, Award } from 'lucide-react';
import Image from 'next/image';
import React, { useEffect, useRef } from 'react';

function ClientCard({ client, index }) {
  const cardRef = useRef(null);
  const logoRef = useRef(null);

  useEffect(() => {
    const card = cardRef.current;
    const logo = logoRef.current;
    
    if (!card || !logo) return;

    // Initial animation - stagger cards entrance
    const tl = {
      fromTo: (element, from, to, options = {}) => {
        Object.assign(element.style, from);
        setTimeout(() => {
          Object.assign(element.style, {
            transition: `all ${options.duration || 0.6}s ${options.ease || 'cubic-bezier(0.4, 0, 0.2, 1)'}`,
            ...to
          });
        }, (options.delay || 0) * 1000);
      }
    };

    // Staggered entrance animation
    tl.fromTo(
      card,
      { 
        opacity: '0',
        transform: 'translateY(60px) scale(0.8)',
        filter: 'blur(10px)'
      },
      { 
        opacity: '1',
        transform: 'translateY(0px) scale(1)',
        filter: 'blur(0px)'
      },
      { 
        duration: 0.8,
        delay: index * 0.15,
        ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
      }
    );

    // Logo animation
    setTimeout(() => {
      tl.fromTo(
        logo,
        { 
          transform: 'rotate(-180deg) scale(0)',
          opacity: '0'
        },
        { 
          transform: 'rotate(0deg) scale(1)',
          opacity: '1'
        },
        { 
          duration: 0.6,
          delay: (index * 0.15) + 0.3
        }
      );
    }, 100);

    // Hover animations
    const handleMouseEnter = () => {
      card.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
      card.style.transform = 'translateY(-8px) scale(1.02)';
      card.style.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.25)';
      
      logo.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
      logo.style.transform = 'scale(1.1) rotate(5deg)';
    };

    const handleMouseLeave = () => {
      card.style.transform = 'translateY(0px) scale(1)';
      card.style.boxShadow = '0 10px 25px -3px rgba(0, 0, 0, 0.1)';
      
      logo.style.transform = 'scale(1) rotate(0deg)';
    };

    card.addEventListener('mouseenter', handleMouseEnter);
    card.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (card) {
        card.removeEventListener('mouseenter', handleMouseEnter);
        card.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [index]);

  return (
    <div
      ref={cardRef}
      className={`relative overflow-hidden w-[100%] rounded-2xl ${client.bgColor} ${client.darkBgColor} 
                 backdrop-blur-sm border border-white/20 dark:border-gray-700/50
                 shadow-lg hover:shadow-2xl transition-all duration-300 
                 group cursor-pointer p-6 h-64`}
      style={{ opacity: 0 }}
    >
      {/* Gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-r ${client.color} opacity-0 
                     group-hover:opacity-10 transition-opacity duration-300`} />
      
      {/* Animated background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-4 right-4 w-32 h-32 rounded-full bg-current animate-pulse" />
        <div className="absolute bottom-4 left-4 w-24 h-24 rounded-full bg-current animate-pulse delay-1000" />
      </div>

      <div className="relative z-10 h-full flex flex-col justify-between">
        {/* Header with logo and industry */}
        <div className="flex items-start justify-between">
          <div
            ref={logoRef}
            className={`w-16 h-16 rounded-xl bg-gradient-to-r ${client.color} 
                       flex items-center justify-center text-white font-bold text-xl
                       shadow-lg group-hover:shadow-xl transition-all duration-300`}
            style={{ opacity: 0 }}
          >
            <Image src={client.logo} alt={`${client.name} logo`} width={64} height={64} className="object-contain" />
          </div>
          {/* <div className="flex items-center space-x-1 text-yellow-400">
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
          </div> */}
        </div>

        {/* Company info */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white group-hover:text-gray-900 
                         dark:group-hover:text-gray-100 transition-colors duration-300">
            {client.name}
          </h3>
          
          <div className="flex items-center place-content-between space-x-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center space-x-1">
              <Building2 className="w-4 h-4" />
              <span>{client.industry}</span>
            </div>
            <div  className="flex items-center w-[150px] space-x-2">
              <Users className="w-4 h-4" />
              
              <span>{client.partnership}</span>
            </div>
          </div>

          {/* Partnership badge */}
          <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full 
                         bg-white/50 dark:bg-gray-800/50 text-xs font-medium
                         text-gray-700 dark:text-gray-300 backdrop-blur-sm">
            <Award className="w-3 h-3" />
            <span>Trusted Partner</span>
          </div>
        </div>
      </div>

      {/* Hover indicator */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r 
                     from-transparent via-current to-transparent opacity-0 
                     group-hover:opacity-30 transition-opacity duration-300" />
    </div>
  );
}
export default ClientCard;