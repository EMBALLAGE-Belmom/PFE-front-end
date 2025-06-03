
import { Card } from "flowbite-react";

export function Cards(props) {
  return (
    <Card href="#" className="max-w-sm">
      <h5 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
        {props.Produit}
      </h5>
      <h5 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
        {props.Produit_Fabriqué}
      </h5>
      <p className="font-normal text-gray-700 dark:text-gray-400">
        {props.date_de_fabrication}
          </p>
    </Card>
  );
}
