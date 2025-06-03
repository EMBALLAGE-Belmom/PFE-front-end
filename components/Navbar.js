"use client";

import {
  Navbar,
  NavbarBrand,
  NavbarCollapse,
  NavbarLink,
  NavbarToggle,
} from "flowbite-react";
import Image from "next/image";
import Link from "next/link";
import Logo from "@/public/LogoContact.svg";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Component(props) {
  const navRef = useRef(null);
  const logoRef = useRef(null);
  const linksRef = useRef([]);
  const toggleRef = useRef(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeLink, setActiveLink] = useState("accueil");

  useEffect(() => {
    const nav = navRef.current;
    const logo = logoRef.current;
    const links = linksRef.current;
    const toggle = toggleRef.current;

    if (!nav || !logo || !toggle) return;

    // Initial animation timeline
    const tl = gsap.timeline();
    
    // Animate navbar entrance
    tl.fromTo(nav, 
      { 
        y: -100, 
        opacity: 0,
        backdropFilter: "blur(0px)"
      },
      { 
        y: 0, 
        opacity: 1,
        backdropFilter: "blur(10px)",
        duration: 1.2, 
        ease: "power3.out"
      }
    );

    // Animate logo
    tl.fromTo(logo,
      { 
        scale: 0, 
        rotation: -180,
        opacity: 0
      },
      { 
        scale: 1, 
        rotation: 0,
        opacity: 1,
        duration: 0.8,
        ease: "back.out(1.7)"
      }, "-=0.8"
    );

    // Animate navigation links
    links.forEach((link, index) => {
      if (link) {
        tl.fromTo(link,
          { 
            y: 30, 
            opacity: 0,
            scale: 0.8
          },
          { 
            y: 0, 
            opacity: 1,
            scale: 1,
            duration: 0.6,
            ease: "power2.out"
          }, `-=${0.7 - index * 0.1}`
        );
      }
    });

    // Scroll-triggered animations
    ScrollTrigger.create({
      trigger: "body",
      start: "50px top",
      end: "bottom bottom",
      onEnter: () => {
        setIsScrolled(true);
        gsap.to(nav, {
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(20px)",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
          duration: 0.3,
          ease: "power2.out"
        });
      },
      onLeaveBack: () => {
        setIsScrolled(false);
        gsap.to(nav, {
          backgroundColor: "rgba(255, 255, 255, 0.8)",
          backdropFilter: "blur(10px)",
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.05)",
          duration: 0.3,
          ease: "power2.out"
        });
      }
    });

    // Hover animations for logo
    const logoHover = gsap.timeline({ paused: true });
    logoHover.to(logo, {
      scale: 1.1,
      rotation: 5,
      duration: 0.3,
      ease: "power2.out"
    });

    // Cleanup
    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
      tl.kill();
      logoHover.kill();
    };
  }, []);

  // Enhanced link hover animations
  const handleLinkHover = (e, isEnter) => {
    const link = e.currentTarget;
    const underline = link.querySelector('.nav-underline');
    
    if (isEnter) {
      gsap.to(link, {
        y: -2,
        duration: 0.3,
        ease: "power2.out"
      });
      
      if (underline) {
        gsap.to(underline, {
          scaleX: 1,
          duration: 0.4,
          ease: "power2.out"
        });
      }
    } else {
      gsap.to(link, {
        y: 0,
        duration: 0.3,
        ease: "power2.out"
      });
      
      if (underline && !link.classList.contains('active')) {
        gsap.to(underline, {
          scaleX: 0,
          duration: 0.4,
          ease: "power2.out"
        });
      }
    }
  };

  // Toggle animation
  const handleToggleClick = () => {
   gsap.to(toggleRef.current, {
      rotation: "+=180",
      scale: 0.9,
      duration: 0.3,
      ease: "power2.out",
      yoyo: true,
      repeat: 1
    }); 
  };

  const navItems = [
    { href: "#accueil", label: "Accueil", id: "accueil" },
    { href: "#", label: "Qui Sommes-Nous", id: "about" },
    { href: "#NosServices", label: "Nos Services", id: "services" },
    { href: "#contactForm", label: "Contactez-Nous", id: "contact" }
  ];

  return (
    <div className=" top-0 left-0 right-0 z-50">
      <Navbar 
        ref={navRef}
        fluid 
        className={`
          transition-all duration-300 ease-out
          backdrop-blur-lg bg-white/80 
          border-0 shadow-lg
          ${isScrolled ? 'py-2' : 'py-4'}
        `}
        style={{
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(10px)',
          borderRadius: '0px',
        }}
      >
        <NavbarBrand as={Link} href={props.link || "/"}>
          <div 
            ref={logoRef}
            className="cursor-pointer transform transition-transform duration-300"
          >
            <Image 
              src={Logo} 
              className="mr-3 h-8 w-auto sm:h-12 filter drop-shadow-sm" 
              alt="Atlantic Diffusion Logo"
              priority
            />
          </div>
        </NavbarBrand>
        
        <NavbarToggle 
          ref={toggleRef}
          onClick={handleToggleClick}
          className="md:hidden p-2 rounded-lg hover:bg-gray-100/50 transition-colors duration-200"
        />
        
        <NavbarCollapse className="md:flex md:items-center md:space-x-8">
          {navItems.map((item, index) => (
            <div key={item.id} className="relative">
              <NavbarLink
                ref={el => linksRef.current[index] = el}
                href={item.href}
                as={item.href === "#" ? Link : undefined}
                className={`
                  relative px-4 py-2 font-medium text-gray-700 
                  hover:text-blue-600 transition-colors duration-300
                  ${activeLink === item.id ? 'text-blue-600 active' : ''}
                `}
                onMouseEnter={(e) => handleLinkHover(e, true)}
                onMouseLeave={(e) => handleLinkHover(e, false)}

              >
                {item.label}
                <span 
                  className={`
                    nav-underline absolute bottom-0 left-4 right-4 h-0.5 
                    bg-gradient-to-r from-blue-500 to-blue-600
                    transform origin-left
                    ${activeLink === item.id ? 'scale-x-100' : 'scale-x-0'}
                  `}
                />
              </NavbarLink>
            </div>
          ))}
        </NavbarCollapse>
      </Navbar>
      
      {/* Spacer to prevent content from hiding behind fixed navbar */}
      <div className={`${isScrolled ? 'h-16' : 'h-20'} transition-all duration-300`} />
    </div>
  );
}