"use client";
import { useState } from "react";
import { submitContactForm } from "@/app/lib/api"; // Adjust the path to your Api.js
import Image from "next/image";
import Logo from "@/public/LogoContact.svg"; // Adjust the path to your logo image
export default function ContactForm() {
  const [formData, setFormData] = useState({
    Société: "",
    Site_Web: "",
    Téléphone: "",
    Message: "",
  });
  const [status, setStatus] = useState({
    success: false,
    error: false,
    message: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await submitContactForm(formData);
      setStatus({
        success: true,
        error: false,
        message: response.message || "Votre message a bien été envoyé !",
      });
      setFormData({
        Société: "",
        Site_Web: "",
        Téléphone: "",
        Message: "",
      });
    } catch (error) {
      const errorMessage = error.response?.data?.detail || 
                          Object.values(error.response?.data || {}).join(' ') || 
                          "Une erreur s'est produite. Veuillez réessayer.";
      setStatus({
        success: false,
        error: true,
        message: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
    setTimeout(() => setStatus({ success: false, error: false, message: "" }), 3000);
  };

  return (
    <div  className="flex flex-col md:flex-row justify-center items-start gap-10 p-8">
      {/* Formulaire à gauche */}
      <div className="w-full md:w-1/2">
        <form onSubmit={handleSubmit} className="max-w-md mx-auto">
          {[
            { id: "floating_societe", label: "Nom de la société", name: "Société", type: "text" },
            { id: "floating_site_web", label: "Site web", name: "Site_Web", type: "text" },
            { id: "floating_telephone", label: "Téléphone", name: "Téléphone", type: "tel" },
          ].map(({ id, label, name, type }) => (
            <div key={id} className="relative z-0 w-full mb-5 group">
              <input
                type={type}
                name={name}
                id={id}
                value={formData[name]}
                onChange={handleChange}
                className="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none dark:text-white dark:border-gray-600 dark:focus:border-blue-500 focus:outline-none focus:ring-0 focus:border-blue-600 peer"
                placeholder=" "
                required
              />
              <label
                htmlFor={id}
                className="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform 
                  -translate-y-6 scale-75 top-3 -z-10 origin-[0] 
                  peer-focus:start-0 peer-focus:text-blue-600 
                  peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 
                  peer-focus:scale-75 peer-focus:-translate-y-6"
              >
                {label}
              </label>
            </div>
          ))}

          {/* Message */}
          <div className="relative z-0 w-full mb-5 group">
            <textarea
              name="Message"
              id="floating_message"
              value={formData.Message}
              onChange={handleChange}
              className="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none 
                dark:text-white dark:border-gray-600 dark:focus:border-blue-500 
                focus:outline-none focus:ring-0 focus:border-blue-600 peer"
              placeholder=" "
              rows="4"
              required
            />
            <label
              htmlFor="floating_message"
              className="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform 
                -translate-y-6 scale-75 top-3 -z-10 origin-[0] 
                peer-focus:start-0 peer-focus:text-blue-600 
                peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 
                peer-focus:scale-75 peer-focus:-translate-y-6"
            >
              Message
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none 
              focus:ring-blue-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 
              text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isLoading ? 'Envoi...' : 'Envoyer'}
          </button>

          {status.success && (
            <div className="mt-4 p-4 text-green-800 bg-green-100 rounded-lg text-sm">
              ✅ {status.message}
            </div>
          )}
          {status.error && (
            <div className="mt-4 p-4 text-red-800 bg-red-100 rounded-lg text-sm">
              ❌ {status.message}
            </div>
          )}
        </form>
      </div>

      {/* Logo + carte à droite */}
      <div className="w-full md:w-1/2 flex flex-col items-center gap-6">
        <Image src={Logo } width={"auto"} alt="Logo de la société" className="w-60 h-auto" />
        <iframe
          title="Localisation"
src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d10350.451531106632!2d-7.543429576893115!3d33.599546633363374!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMzPCsDM1JzU4LjQiTiA3wrAzMSczMC4wIlc!5e1!3m2!1sfr!2sma!4v1748905254349!5m2!1sfr!2sma"          width="100%"
          height="300"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
        ></iframe>
      </div>
    </div>
  );
}