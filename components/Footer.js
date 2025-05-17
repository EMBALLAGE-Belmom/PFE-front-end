"use client";
import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-100 dark:bg-gray-800 rounded-lg shadow mt-10 py-8 transition-colors duration-200">
      <div className="w-full max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-8">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center mb-4 sm:mb-0 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Atlantique Diffusion Home"
          >
            <Image
              src=""
              alt="Atlantique Diffusion Logo"
              width={40}
              height={40}
              className="mr-3"
              onError={""}
              priority
            />
            <span className="self-center text-2xl font-semibold text-gray-900 dark:text-white">
              Atlantique Diffusion
            </span>
          </Link>

          {/* Contact Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 text-gray-700 dark:text-gray-300 text-sm">
            <div>
              <h3 className="text-base font-bold mb-3 text-gray-900 dark:text-white">
                Téléphone
              </h3>
              <p>
                <a
                  href="tel:+212522334455"
                  className="hover:underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  aria-label="Call +212 5 22 33 44 55"
                >
                  +212 5 22 33 44 55
                </a>
              </p>
              <p>
                <a
                  href="tel:+212661223344"
                  className="hover:underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  aria-label="Call +212 6 61 22 33 44"
                >
                  +212 6 61 22 33 44
                </a>
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold mb-3 text-gray-900 dark:text-white">
                Email
              </h3>
              <p>
                <a
                  href="mailto:contact@atlantiquediffusion.com"
                  className="hover:underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  aria-label="Email contact@atlantiquediffusion.com"
                >
                  contact@atlantiquediffusion.com
                </a>
              </p>
              <p>
                <a
                  href="mailto:info@atlantiquediffusion.com"
                  className="hover:underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  aria-label="Email info@atlantiquediffusion.com"
                >
                  info@atlantiquediffusion.com
                </a>
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold mb-3 text-gray-900 dark:text-white">
                Adresse
              </h3>
              <p>
                <a
                  href="https://www.google.com/maps?q=34.036252,-6.798597"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  aria-label="View address on Google Maps"
                >
                  Immeuble 07, Appartement 15, Avenue Lalla Meryem, Groupe Doha
                  Elkhair, Salé El Jadida, Maroc
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Footer bottom */}
        <hr className="my-8 border-gray-300 dark:border-gray-600" />
        <span className="block text-center text-sm text-gray-600 dark:text-gray-400">
          © 2025 &nbsp; 
          <Link
            href="/"
            className="hover:underline hover:text-blue-600 dark:hover:text-blue-400 font-semibold transition-colors"
            aria-label="Atlantique Diffusion Home"
          >
            Atlantique Diffusion
          </Link>
          . Tous droits réservés.
        </span>
      </div>
    </footer>
  );
}