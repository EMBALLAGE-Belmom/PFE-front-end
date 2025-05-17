"use client";
import { useState } from "react";
import { Card } from "flowbite-react";
import Image from "next/image";
import st from "../Card/logos/st micro electronics.svg";
import "./CardClient.css";

export function CardClient(props) {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleCardClick = () => {
    setIsFlipped((prev) => !prev);
  };

  return (
    <div
      className="min-w-[300px] w-fit perspective-1000 cursor-pointer h-[200px]"
      onClick={handleCardClick}
    >
      <div
        className={`relative w-full h-full transition-transform duration-500 transform-style-preserve-3d ${
          isFlipped ? "rotate-y-180" : ""
        }`}
      >
        {/* Front Side */}
        <div className="absolute w-full h-full backface-hidden">
          <Card
            className="w-full h-full"
            renderImage={() => (
              <Image
                className="Card-image mx-auto"
                width={props.width ? props.width : 200}
                height={props.height ? props.height : 200}
                src={props.src ? props.src : st}
                alt={props.title}
              />
            )}
          >
            <h5 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white text-center">
              {props.title}
            </h5>
            <p className="font-normal text-gray-700 dark:text-gray-400 text-center">
              {props.description || ""}
            </p>
          </Card>
        </div>

        {/* Back Side */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180">
          <Card className="w-full h-full">
            <div className="p-4 overflow-auto">
              <p className="font-normal text-gray-700 dark:text-gray-400">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut
            .
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}