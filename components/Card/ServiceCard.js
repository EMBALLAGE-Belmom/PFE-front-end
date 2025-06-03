import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Image from 'next/image';

gsap.registerPlugin(ScrollTrigger);

const ServiceCard = ({ src, title, description }) => {
  const cardRef = useRef(null);
  const imageRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const card = cardRef.current;
    const image = imageRef.current;
    const content = contentRef.current;

    // Professional entrance animation
    gsap.fromTo(card, 
      { 
        y: 40, 
        opacity: 0
      },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: card,
          start: "top 90%",
          end: "bottom 10%",
        }
      }
    );

    // Subtle professional hover animations
    const handleMouseEnter = () => {
      gsap.to(card, {
        y: -8,
        duration: 0.3,
        ease: "power2.out"
      });
      
      gsap.to(image, {
        scale: 1.1,
        duration: 0.3,
        ease: "power2.out"
      });

      gsap.to(content, {
        y: -4,
        duration: 0.3,
        ease: "power2.out"
      });
    };

    const handleMouseLeave = () => {
      gsap.to(card, {
        y: 0,
        duration: 0.3,
        ease: "power2.out"
      });
      
      gsap.to(image, {
        scale: 1,
        duration: 0.3,
        ease: "power2.out"
      });

      gsap.to(content, {
        y: 0,
        duration: 0.3,
        ease: "power2.out"
      });
    };

    card.addEventListener('mouseenter', handleMouseEnter);
    card.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      card.removeEventListener('mouseenter', handleMouseEnter);
      card.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <div 
      ref={cardRef}
      className="group cursor-pointer max-w-sm mx-auto"
    >
      {/* Professional card design */}
      <div className="bg-white dark:bg-gray-800 rounded-lg   hover:shadow-xl transition-shadow duration-300 border border-gray-100 dark:border-gray-700 overflow-hidden h-full">
        
        {/* Header section with icon */}
        <div className="p-6 pb-4">
          <div className="flex justify-center mb-4">
            <div className="w-30 h-30 bg-gray-50 dark:bg-gray-700 rounded-lg flex items-center justify-center backdrop-blur-xl border border-gray-200 dark:border-gray-600">
              <Image
                ref={imageRef}
                src={src}
                alt={title}
                className="w-30 h-30 object-contain"
              />
            </div>
          </div>
        </div>

        {/* Content section */}
        <div ref={contentRef} className="px-6 pb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 text-center leading-tight">
            {title}
          </h3>
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed text-center">
            {description}
          </p>
        </div>

        {/* Professional accent line */}
        <div className="h-1 bg-gradient-to-r from-blue-500 to-blue-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
      </div>
    </div>
  );
};

export default ServiceCard;