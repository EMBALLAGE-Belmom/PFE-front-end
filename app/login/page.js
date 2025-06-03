'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { login } from '../lib/api';
import {
  Card,
  Button,
  Label,
  TextInput,
  Alert,
} from 'flowbite-react';
import { Eye, EyeOff, User, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { gsap } from 'gsap';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const cardRef = useRef(null);
  const titleRef = useRef(null);
  const formRef = useRef(null);
  const backgroundRef = useRef(null);
  const bannerRef = useRef(null);
  const sparklesRef = useRef([]);

  useEffect(() => {
    // Initial animations
    gsap.set([cardRef.current, titleRef.current, formRef.current, bannerRef.current], { 
      opacity: 0, 
      y: 50 
    });

    // Background animation
    gsap.to(backgroundRef.current, {
      backgroundPosition: "200% 200%",
      duration: 20,
      ease: "none",
      repeat: -1
    });


    // Sparkles animation
    sparklesRef.current.forEach((sparkle, index) => {
      gsap.to(sparkle, {
        rotation: 360,
        duration: 3 + index * 0.5,
        ease: "none",
        repeat: -1
      });
      
      gsap.to(sparkle, {
        y: -10,
        duration: 2 + index * 0.3,
        ease: "power2.inOut",
        repeat: -1,
        yoyo: true,
        delay: index * 0.2
      });
    });

    // Entrance animation sequence
    const tl = gsap.timeline();
    tl.to(bannerRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: "back.out(1.7)"
    })
    .to(cardRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: "back.out(1.7)"
    }, "-=0.5")
    .to(titleRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      ease: "power2.out"
    }, "-=0.4")
    .to(formRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      ease: "power2.out"
    }, "-=0.3");

  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Button loading animation
    gsap.to(e.target.querySelector('button'), {
      scale: 0.95,
      duration: 0.1,
      yoyo: true,
      repeat: 1
    });

    try {
      await login(username, password);
      
      // Success animation
      gsap.to(cardRef.current, {
        scale: 1.05,
        duration: 0.2,
        yoyo: true,
        repeat: 1,
        onComplete: () => {
          gsap.to([bannerRef.current, cardRef.current], {
            opacity: 0,
            y: -50,
            duration: 0.5,
            ease: "power2.in",
            onComplete: () => router.push('/dashboard')
          });
        }
      });
    } catch (err) {
      setError('Échec de l\'authentification ! Identifiants invalides');
      // Error shake animation
      gsap.to(cardRef.current, {
        x: [-10, 10, -10, 10, 0],
        duration: 0.5,
        ease: "power2.out"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputFocus = (e) => {
    gsap.to(e.target.parentElement, {
      scale: 1.02,
      duration: 0.2,
      ease: "power2.out"
    });
  };

  const handleInputBlur = (e) => {
    gsap.to(e.target.parentElement, {
      scale: 1,
      duration: 0.2,
      ease: "power2.out"
    });
  };

  return (
    <div  className="relative min-h-screen overflow-hidden bg-blue-950 dark:bg-blue-800">
      {/* Animated Background */}
      <div 
        ref={backgroundRef}
        className="absolute inset-0 bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 20%, rgba(59, 130, 246, 0.4) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(107, 33, 168, 0.4) 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.4) 0%, transparent 50%)
          `,
          backgroundSize: '400% 400%'
        }}
      />

      {/* Floating Sparkles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <Sparkles
            key={i}
            ref={el => sparklesRef.current[i] = el}
            className="absolute text-white/20 w-6 h-6"
            style={{
              left: `${20 + i * 15}%`,
              top: `${10 + i * 12}%`
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative flex flex-col items-center justify-center min-h-screen p-4 space-y-4">
        {/* Employee-Only Banner */}
        <Alert
          ref={bannerRef}
          color="info"
          className="w-full max-w-md bg-transparent border-blue-400/50 text-white backdrop-blur-md shadow-lg"
        >
          <span className="font-medium">Avis :</span> Cette page de connexion est réservée exclusivement aux employés d&apos;Atlantic Diffusion.
        </Alert>

        <Card 
          ref={cardRef}
          className="w-full max-w-md backdrop-blur-xl bg-transparent border-blue-400/50 shadow-2xl"
        >
          <div className="p-6">
            <div ref={titleRef} className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-700 to-purple-800 rounded-full mb-4 shadow-lg">
                <User className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-white mb-2">
                Se Connecter
              </h1>
              <p className="text-white/70">
                Connexion des employés d&apos;Atlantic Diffusion
              </p>
            </div>

            {error && (
              <Alert color="failure" className="mb-6 bg-transparent border-red-400/50 text-red-200">
                <span className="font-medium">Échec de l&apos;authentification !</span> {error}
              </Alert>
            )}

            <div ref={formRef} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-white/90 font-medium">
                  Nom d&apos;utilisateur
                </Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="w-5 h-5 text-white/50" />
                  </div>
                  <TextInput
                    id="username"
                    placeholder="Entrez votre nom d'utilisateur"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onFocus={handleInputFocus}
                    onBlur={handleInputBlur}
                    required
                    className="pl-10 bg-transparent border-blue-400/50 text-white placeholder-white/50 focus:border-blue-400 focus:ring-blue-400"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-white/90 font-medium">
                  Mot de passe
                </Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="w-5 h-5 text-white/50" />
                  </div>
                  <TextInput
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Entrez votre mot de passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={handleInputFocus}
                    onBlur={handleInputBlur}
                    required
                    className="pl-10 pr-10 bg-transparent border-blue-400/50 text-white placeholder-white/50 focus:border-blue-400 focus:ring-blue-400"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/50 hover:text-white/80 transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                onClick={handleSubmit}
                className="w-full bg-gradient-to-r from-blue-700 to-purple-800 hover:from-blue-800 hover:to-purple-900 border-0 text-white font-semibold py-3 rounded-lg shadow-lg transform transition-all duration-200 hover:scale-105 focus:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center justify-center space-x-2">
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Connexion en cours...</span>
                    </>
                  ) : (
                    <>
                      <span>Se connecter</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </div>
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}