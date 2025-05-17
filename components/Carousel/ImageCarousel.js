'use client';

import { Carousel } from 'flowbite-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import "./ImageCarousel.css"
export default function ImageCarousel() {
  const [mounted, setMounted] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const slides = [
    {
      image: '/images/image1.jpg',
      title: 'Plage tropicale',
      subtitle: 'Un moment de détente au bord de la mer',
    },
    {
      image: '/images/image2.jpg',
      title: 'Montagne enneigée',
      subtitle: 'Explorez les sommets majestueux',
    },
    {
      image: '/images/image3.jpg',
      title: 'Forêt brumeuse',
      subtitle: 'Respirez la nature profonde',
    },
  ];

  return (
    <div
      className={`relative w-full h-[24rem] md:h-[28rem] ${
        theme === 'dark' ? 'bg-black' : 'bg-white'
      }`}
    >
      <Carousel
        slideInterval={3000}
        indicators
        pauseOnHover={false}
        className="relative h-full rounded-lg overflow-hidden"
        leftControl={
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/30 dark:bg-gray-800/30 hover:bg-white/50 dark:hover:bg-gray-800/60 focus:ring-4 focus:ring-white dark:focus:ring-gray-800/70">
            <svg className="w-4 h-4 text-white dark:text-gray-800 rtl:rotate-180" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
              <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 1 1 5l4 4" />
            </svg>
          </span>
        }
        rightControl={
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/30 dark:bg-gray-800/30 hover:bg-white/50 dark:hover:bg-gray-800/60 focus:ring-4 focus:ring-white dark:focus:ring-gray-800/70">
            <svg className="w-4 h-4 text-white dark:text-gray-800 rtl:rotate-180" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
              <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4" />
            </svg>
          </span>
        }
      >
        {slides.map((slide, index) => (
          <div key={index} className="relative w-full h-full">
            <img
              src={slide.image}
              alt={slide.title}
              className="absolute block w-full h-full object-cover top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            />
            <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-8 text-white">
              <h2 className="text-2xl md:text-4xl font-bold mb-2 drop-shadow-lg">
                {slide.title}
              </h2>
              <p className="text-md md:text-lg drop-shadow-sm">{slide.subtitle}</p>
            </div>
          </div>
        ))}
      </Carousel>
    </div>
  );
}
