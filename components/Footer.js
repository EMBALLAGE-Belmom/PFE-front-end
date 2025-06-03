"use client";
import Image from "next/image";
import Link from "next/link";
import Logo from "@/public/LOGOAD.svg"; // Adjust the path to your logo image

export default function Footer() {
  return (
    <footer className="bg-gray-100 dark:bg-gray-800 rounded-lg shadow mt-10 py-8 transition-colors duration-200">
      <div className="w-full max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-8">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center mb-4 sm:mb-0 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Atlantic Diffusion Home"
          >
            <Image
              src={Logo}
              alt="Atlantic Diffusion Logo"
         
              className="mr-3"
              onError={""}
              priority
            />
            
          </Link>

          {/* Contact Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 text-gray-700 dark:text-gray-300 text-sm">
            <div>
              <h3 className="text-base font-bold mb-3 text-gray-900 dark:text-white">
                Téléphone
              </h3>
              <p>
                <a
                  href="tel:+212522341135"
                  className="hover:underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  aria-label="Call +212 5 22 34 11 35"
                >
                  +212 5 22 34 11 35
                </a>
              </p>
              <p>
                <a
                  href="tel:+212522340939"
                  className="hover:underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  aria-label="Call +212 6 61 22 33 44"
                >
                  +212 5 22 34 09 39


                </a>
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold mb-3 text-gray-900 dark:text-white">
                Email
              </h3>
              <p>
                <a
                  href="mailto:adiffusion.direction@gmail.com"
                  className="hover:underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  aria-label="Email adiffusion.direction@gmail.com"
                >
                 adiffusion.direction@gmail.com
                </a>
              </p>
              <p>
                <a
                  href="mailto:atlanticdiffusion@menara.ma"
                  className="hover:underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  aria-label="Email atlanticdiffusion@menara.ma"
                >
                  atlanticdiffusion@menara.ma
                </a>
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold mb-3 text-gray-900 dark:text-white">
                Adresse
              </h3>
              <p>
                <a
                  href="https://www.google.com/maps?q=33.599546,-7.525006"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  aria-label="View address on Google Maps"
                >
                  Quartier Beausite , lot. El Hamd imm. 2BR2B, Ain Sebaa 20250 Casablanca - Maroc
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
            aria-label="Atlantic Diffusion Home"
          >
            Atlantic Diffusion
          </Link>
          . Tous droits réservés.
        </span>
      </div>
    </footer>
  );
}