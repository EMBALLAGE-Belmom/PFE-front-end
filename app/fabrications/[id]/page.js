"use client";
import Component from "@/components/Navbar";
import { Accordion, AccordionContent, AccordionPanel, AccordionTitle } from "flowbite-react";
import { use, useEffect, useState } from "react";
import './page.css'
export default function AboutIdPage({ params }) {
  const { id } = use(params);

  const [fabrication, setFabrication] = useState(null);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);

    const fetchFabrication = async () => {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/fabrications/${id}`);
        const data = await response.json();
        setFabrication(data);
      } catch (error) {
        console.error("Error fetching fabrication:", error);
      }
    };

    if (id) {
      fetchFabrication();
    }
  }, [id]);

  if (!hasMounted) return null;

  return (
   <div>
    
    <Component link=""/>
     <div className="flex min-h-screen flex-col items-center justify-between p-24">

      
      {fabrication ? (
        <div>
    <Accordion collapseAll>
      <AccordionPanel>
        <AccordionTitle>Produit Matiére : {fabrication.Produit.Référence}  - {fabrication.Produit.nom} </AccordionTitle>
        <AccordionContent>
          <p id="text" className="mb-2 text-gray-500 dark:text-gray-400">
            Produit Référence : {fabrication.Produit.Référence} <br/>
            Nom du produit : {fabrication.Produit.nom} <br/>
           {fabrication.Produit.description!=""?(
                 <span>Description:  {fabrication.Produit.description} <br/></span>
            ): ""}
             {fabrication.Produit.prix_unitaire!=""?(
                 <span>Prix de chaque unité:  {fabrication.Produit.prix_unitaire} MAD<br/></span>
            ): ""}
            
            Type du Produit : {fabrication.Produit.Type.nom} <br/>
            Quantité actuelle dans le stock du produit : {fabrication.Produit.quantite} Unités <br/>
            {fabrication.Produit.prix_unitaire!=""?(
                 <span>Coût du stock:  {fabrication.Produit.prix_unitaire*fabrication.Produit.quantite} MAD<br/></span>
            ): ""}
          </p>
         
        </AccordionContent>
      </AccordionPanel>

      <AccordionPanel>
        <AccordionTitle>Produit Fabriqué : {fabrication.Produit_Fabriqué.Référence}  - {fabrication.Produit_Fabriqué.nom} </AccordionTitle>
        <AccordionContent>
          <p id="text" className="mb-2 text-gray-500 dark:text-gray-400">
            Produit Référence : {fabrication.Produit_Fabriqué.Référence} <br/>
            Nom du produit : {fabrication.Produit_Fabriqué.nom} <br/>
           {fabrication.Produit_Fabriqué.description!=""?(
                 <span>Description:  {fabrication.Produit_Fabriqué.description} <br/></span>
            ): ""}
             {fabrication.Produit.prix_unitaire!=""?(
                 <span>Prix de chaque unité:  {fabrication.Produit_Fabriqué.prix_unitaire} MAD<br/></span>
            ): ""}
            
            Type du Produit : {fabrication.Produit_Fabriqué.Type.nom} <br/>
            Quantité actuelle dans le stock du produit : {fabrication.Produit_Fabriqué.quantite} Unités <br/>
              {fabrication.Produit.prix_unitaire!=""?(
                 <span>Coût du stock:  {fabrication.Produit_Fabriqué.prix_unitaire*fabrication.Produit_Fabriqué.quantite} MAD<br/></span>
            ): ""}
          </p>

         
        </AccordionContent>
      </AccordionPanel>
       <AccordionPanel>
        <AccordionTitle>Quantité : {fabrication.Quantité} </AccordionTitle>
        <AccordionContent>
          <p>
            Produit dans lequel on a fabriqué est: {fabrication.Produit_Fabriqué.Référence}  - {fabrication.Produit_Fabriqué.nom}<br/>
            Le Produit depuis lequel on a fabriqué est : {fabrication.Produit.Référence}  - {fabrication.Produit.nom}<br/>
            Quantité Fabriqué est : {fabrication.Quantité}
          </p>
          </AccordionContent>
      </AccordionPanel>
      </Accordion>
      
        </div>
      ) : (
        <p>Loading...</p>
      )}
    </div>
   </div>
  );
}
