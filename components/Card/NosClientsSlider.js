'use client';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';  // Import correct des modules

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import STlogo from "./logos/st micro electronics.svg";
import ClientCard from './ClientCard';
import './NosClientsSlider.css';

export default function NosClientsSlider() {
  const clients = [
    { id: 1, name: 'ST MicroElectronics', logo: STlogo, industry: 'Tech', description: 'Description 1', website: '#' },
    { id: 2, name: 'Client 2', logo: '/logos/client2.png', industry: 'Finance', description: 'Description 2', website: '#' },
    { id: 3, name: 'Client 3', logo: '/logos/client3.png', industry: 'Retail', description: 'Description 3', website: '#' },
    // ajoute d'autres clients ici
  ];

  return (
    <div className="max-w-7xl mx-auto text-center mb-12">
      <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">
       Nos Clients
      </h2>
      <div className="max-w-6xl mx-auto">
        <ClientSlider clients={clients} />
      </div>
    </div>
  );
}

function ClientSlider({ clients }) {
  return (
    <Swiper
      modules={[Navigation, Pagination]}  // modules bien passés ici
      spaceBetween={30}
      slidesPerView={3}
      navigation={true}
      pagination={{ clickable: true }}
      loop={true}
    >
      {clients.map(client => (
        <SwiperSlide key={client.id}>
          <ClientCard client={client} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
