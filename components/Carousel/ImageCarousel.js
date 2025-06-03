'use client';
import Image from 'next/image';
import { Carousel } from 'flowbite-react';
import { useTheme } from 'next-themes';
import { useEffect, useState, useRef } from 'react';
import { gsap } from 'gsap';
import { FiArrowRight, FiPlay, FiStar, FiTrendingUp } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi';
import LOGO from "@/public/g26.png";
import "@/components/Carousel/ImageCarousel.css"; 

export default function ImageCarousel() {
  const [mounted, setMounted] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const { theme, systemTheme } = useTheme();
  const textRefs = useRef([]);
  const overlayRefs = useRef([]);
  const buttonRefs = useRef([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeTheme = theme === 'system' ? systemTheme : theme;

  const slides = [
    {
      image: "",
      title: "Excellence en Fabrication",
      subtitle: "Découvrez notre expertise dans la fabrication de solutions industrielles de pointe",
      description: "Plus de 20 ans d'expérience dans l'innovation technologique",
      cta: "Découvrir nos services",
      icon: FiTrendingUp,
      gradientLight: "bg-gray-50 dark:bg-gray-800",
      gradientDark: "bg-gray-900"
    },
    {
      image: "",
      title: "Standards Internationaux",
      subtitle: "Certification ISO et respect des normes européennes les plus strictes",
      description: "Garantie qualité sur tous nos produits et services",
      cta: "Voir nos certifications",
      icon: FiStar,
      gradientLight: "bg-white dark:bg-gray-800",
      gradientDark: "bg-gray-900"
    },
    {
      image: "",
      title: "Solutions Durables",
      subtitle: "Engagement écologique et développement durable au cœur de nos priorités",
      description: "Technologies vertes pour un avenir responsable",
      cta: "Notre engagement",
      icon: HiSparkles,
      gradientLight: "bg-white dark:bg-gray-800",
      gradientDark: "bg-gray-900"
    },
  ];

  const animateSlideContent = (slideIndex) => {
    const textElements = textRefs.current[slideIndex];
    const overlay = overlayRefs.current[slideIndex];
    const button = buttonRefs.current[slideIndex];

    if (!textElements || !overlay) return;

    gsap.set(overlay, { opacity: 0 });

    const tl = gsap.timeline();

    tl.to(overlay, {
      opacity: 1,
      duration: 0.8,
      ease: "power2.out"
    });

    if (textElements.title) {
      gsap.set(textElements.title, { opacity: 0, y: 50 });
      tl.to(textElements.title, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out"
      }, "-=0.3");
      gsap.to(textElements.title, {
        backgroundPosition: "200% center",
        duration: 3,
        ease: "none",
        repeat: -1
      });
    }

    if (textElements.subtitle) {
      gsap.set(textElements.subtitle, { opacity: 0, y: 50 });
      tl.to(textElements.subtitle, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: "power3.out"
      }, "-=0.4");
    }

    if (textElements.description) {
      gsap.set(textElements.description, { opacity: 0, y: 50 });
      tl.to(textElements.description, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power3.out"
      }, "-=0.3");
    }

    if (button) {
      gsap.set(button, { opacity: 0, y: 50 });
      tl.to(button, {
        opacity: 1,
        y: 0,
        duration: 0.1,
        ease: "back.out(1.7)"
      }, "-=0.2");
    }
  };

  const handleSlideChange = (index) => {
    setCurrentSlide(index);
    setTimeout(() => animateSlideContent(index), 100);
  };

  useEffect(() => {
    if (mounted) {
      animateSlideContent(0);
    }
  }, [mounted]);

  if (!mounted) return null;

  return (
    <div className={`relative w-full h-[26rem] md:h-[32rem] px-3 ${activeTheme === 'dark' ? 'bg-gray-900' : ''}`}>
      <Carousel
        slideInterval={5000}
        indicators={true}
        pauseOnHover={true}
        onSlideChange={handleSlideChange}
        className="relative h-full overflow-hidden shadow-lg"
        theme={{
          indicators: {
            active: {
              off: "",
              on: "bg-white dark:bg-gray-800"
            },
            base: "h-3 w-3 rounded-full transition-all duration-300"
          }
        }}
        leftControl={
          <div className="group flex items-center justify-center w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 hover:bg-white/30 transition-all duration-300 hover:scale-110 ">
            <svg className="w-5 h-5 text-gray-900 dark:text-gray-100 group-hover:text-gray-700 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </div>
        }
        rightControl={
          <div className="group flex items-center justify-center w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 hover:bg-white/30 transition-all duration-300 hover:scale-110">
           <svg className="w-5 h-5 text-gray-900 dark:text-gray-100 group-hover:text-gray-700 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        }
      >
        {slides.map((slide, index) => {
          const IconComponent = slide.icon;
          return (
            <div key={index} className="relative w-full h-full group">
              {/* Background Image - Use fallback if no image */}
              <div className="absolute inset-0 w-full h-full">
                {slide.image ? (
                  <Image
                    src={slide.image}
                    alt={slide.title || 'Slide image'}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    priority={index === 0}
                  />
                ) : (
                  <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <span className="text-gray-500 dark:text-gray-400">No Image Available</span>
                  </div>
                )}
              </div>

              {/* Gradient Overlay */}
              <div
                ref={el => overlayRefs.current[index] = el}
                className={`absolute inset-0 opacity-0 ${activeTheme === 'dark' ? slide.gradientDark : slide.gradientLight}`}
              />

              {/* Animated Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1)_0%,transparent_50%)] animate-pulse" />
              </div>

              {/* Content Container */}
              <div className="absolute inset-0 flex items-center justify-start p-8 md:p-16">
                <div className="max-w-2xl text-gray-900 dark:text-gray-100">
                  {/* Main Title */}
                  {slide.title && (
                    <h1
                      ref={el => {
                        if (!textRefs.current[index]) textRefs.current[index] = {};
                        textRefs.current[index].title = el;
                      }}
                      className="text-4xl text-gray-900 dark:text-gray-100 md:text-6xl font-bold mb-4 leading-tight"
                      style={{
                        background: activeTheme === 'dark' ? 'linear-gradient(90deg, #ffffff 0%, #e0e0e0 50%, #ffffff 100%)' : 'linear-gradient(90deg, #333333 0%, #666666 50%, #333333 100%)',
                        backgroundSize: '200% 100%',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text'
                      }}
                    >
                      {slide.title}
                    </h1>
                  )}

                  {/* Subtitle */}
                  {slide.subtitle && (
                    <p
                      ref={el => {
                        if (!textRefs.current[index]) textRefs.current[index] = {};
                        textRefs.current[index].subtitle = el;
                      }}
                      className="text-xl md:text-2xl mb-4 text-gray-900 dark:text-gray-100 font-light leading-relaxed"
                    >
                      {slide.subtitle}
                    </p>
                  )}

                  {/* Description */}
                  {slide.description && (
                    <p
                      ref={el => {
                        if (!textRefs.current[index]) textRefs.current[index] = {};
                        textRefs.current[index].description = el;
                      }}
                      className="text-base md:text-lg mb-8 text-gray-700 dark:text-gray-300"
                    >
                      {slide.description}
                    </p>
                  )}

                  {/* CTA Button */}
                  {slide.cta && (
                    <button
                      ref={el => buttonRefs.current[index] = el}
                      className="group/btn inline-flex items-center space-x-3 px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 hover:scale-105 shadow-xl hover:shadow-2xl
                      bg-white text-gray-900 hover:bg-gray-100 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
                    >
                      <span>{slide.cta}</span>
                      <FiArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform duration-300" />
                    </button>
                  )}
                </div>
              </div>
{/* Floating Stats */}
                  <div className="absolute backdrop-blur-md rounded-2xl top-8 right-8 hidden md:block">
                    <div className=" p-6 border border-white/20">
                      <div className="text-center  dark:text-gray-100">
                        <div className="text-3xl text-gray-800 font-bold mb-1">32+</div>
                        <div className="text-sm text-gray-700 ">Années d&apos;expérience</div>
                      </div>
                    </div>
                  </div>
                
              {/* Decorative Elements */}
              <div className="absolute backdrop-blur-md rounded-2xl bottom-8 left-8 hidden md:flex items-center space-x-4 text-black/80 px-1 py-1">
                <span className="text-sm">Atlantic Diffusion</span>
              </div>

              {/* Progress Bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
                <div
                  className="h-full bg-white transition-all duration-5000 ease-linear"
                  style={{
                    width: currentSlide === index ? '100%' : '0%'
                  }}
                />
              </div>
            </div>
          );
        })}
      </Carousel>

      {/* Navigation Dots Enhancement */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => handleSlideChange(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              currentSlide === index
                ? 'bg-white scale-125 shadow-lg'
                : 'bg-gray-300/50 hover:bg-gray-300/75'
            }`}
          />
        ))}
      </div>
    </div>
  );
}