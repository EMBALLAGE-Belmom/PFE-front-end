import { CardClient } from "./ClientsCards/CardClient";
import GPC from "./Card/logos/GPC.png";
import st from "./Card/logos/st micro electronics.svg";
import exxelia from "./Card/logos/exxelia_logo.webp";

function ClientCardSection() {
  const clients = [
    {
      src: st,
      width: 200,
      height: 200,
      title: "ST",
    },
    {
      src: exxelia,
      width: 200,
      height: 200,
      title: "Exxelia",
    },
    {
      src: GPC,
      width: 200,
      height: 200,
      title: "GPC Carton",
    },
    {
      src: null,
      width: 200,
      height: 200,
      title: "ST Micro Electronics",
    },
    {
      src: null,
      width: 200,
      height: 200,
      title: "ST Micro",
    },
    {
      src: null,
      width: 200,
      height: 200,
      title: "ST Electronics",
    },
  ];

  return (
    <div className="my-6 px-4 sm:px-6 lg:px-8">
      <h2 className="text-4xl font-extrabold text-center my-14 dark:text-white">
        Nos Clients
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center max-w-7xl mx-auto">
        {clients.map((client, index) => (
          <CardClient
            key={`${client.title}-${index}`}
            src={client.src}
            width={client.width}
            height={client.height}
            title={client.title}
          />
        ))}
      </div>
    </div>
  );
}

export default ClientCardSection;