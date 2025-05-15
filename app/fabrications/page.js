"use client";

import { Button } from "flowbite-react";
import Component from "@/components/Navbar";
import { Cards } from "@/components/Card";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Fabrications() {
  const [fabrication, setFabrication] = useState(null);
  const [searchQuery, setSearchQuery] = useState(""); // State for search input
  const [filteredFabrication, setFilteredFabrication] = useState(null); // State for filtered results

  // Fetch fabrication data
  useEffect(() => {
    const fetchFabrication = async () => {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/fabrications/`);
        const data = await response.json();
        console.log(data);
        setFabrication(data);
        setFilteredFabrication(data); // Initialize filtered data with all fabrications
      } catch (error) {
        console.error("Error fetching fabrication:", error);
      }
    };
    fetchFabrication();
  }, []);

  // Handle search filtering
  useEffect(() => {
    if (fabrication) {
      const filtered = fabrication.filter((fab) =>
        // Search across multiple fields (case-insensitive)
        [
          fab.id.toString(), // Convert ID to string for searching
          fab.Produit.Référence,
          fab.Produit_Fabriqué.Référence,
          fab.Produit.nom,
          fab.Produit_Fabriqué.nom,
          fab.date_de_fabrication,
        ].some((field) =>
          field?.toString().toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
      setFilteredFabrication(filtered);
    }
  }, [searchQuery, fabrication]);

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  return (
    <div>
      <Component link="/" />
      <div className="p-4">
        {/* Search Input */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search by ID, Reference, Name, Type, or Date..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Fabrication Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredFabrication ? (
            filteredFabrication.length > 0 ? (
              filteredFabrication.map((fab) => (
                <Link key={fab.id} href={`/fabrications/${fab.id}`}>
                  <Cards
                    title={fab.id}
                    desc={`${fab.Produit.Référence} ➡️ ${fab.Produit_Fabriqué.Référence}`}
                  />
                </Link>
              ))
            ) : (
              <p>No results found.</p>
            )
          ) : (
            <p>Loading...</p>
          )}
        </div>
      </div>
    </div>
  );
}