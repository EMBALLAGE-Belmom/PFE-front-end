'use client';
import Component from "@/components/Navbar";
import ImageCarousel from '@/components/Carousel/ImageCarousel';
import ServicesSection from '@/components/Card/ServicesSection';
import NosClientsSlider from '@/components/Card/NosClientsSlider';
import Footer from "@/components/Footer"
import ClientCardSection from "@/components/ClientCardSection";
import Contact from  '@/components/Contact/Contact/ContactForm'
export default function HomePage() {
return (
<div className="bg-white dark:bg-gray-900">
{/* Barre de navigation */}
<Component link="" />
  {/* Section Galerie */}
  <section className="py-12 px-4">
    <h1 className="text-3xl font-bold text-center text-gray-800 dark:text-white mb-8">
      Galerie
    </h1>
    <div className="max-w-6xl mx-auto">
      <ImageCarousel />
    </div>
  </section>

  {/* Section Nos Services */}
  <ServicesSection />
 <ClientCardSection />
 <div className="my-20">
    <h1 className="text-3xl font-bold text-center text-gray-800 dark:text-white  mb-8">
      Contacter-Nous:
    </h1>
<Contact /> 
</div>
 <Footer/>
</div>
);
}
