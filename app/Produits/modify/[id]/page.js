"use client";
import { useState, useEffect } from "react";
import { Button, Card, Label, TextInput, Textarea, FileInput } from "flowbite-react";
import SearchableSelect from "@/components/SearchableSelect";
import { HiCube, HiTag, HiBookOpen, HiCurrencyDollar } from "react-icons/hi";
import axios from "axios";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";

const productTypes = [
  { value: 1, label: "Matière Première" },
  { value: 2, label: "Produit Semi-Fini" },
  { value: 3, label: "Déchets" },
  { value: 4, label: "Produit Fini" },
];
const api_url = "http://127.0.0.1:8000"; // Adjust this to your API URL
export default function ModifyProduct() {
  const router = useRouter();
  const { id } = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [formData, setFormData] = useState({
    Type: 1,
    Référence: "",
    nom: "",
    description: "",
    quantite: 0,
    prix_unitaire: "",
  });
  const [imageUrl, setImageUrl] = useState(null); // Store existing image URL
  const [imageFile, setImageFile] = useState(null); // Store new file upload

  useEffect(() => {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      router.push("/login");
      return;
    }

    const fetchProduct = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/api/produits/${id}/`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const product = response.data;
        setFormData({
          Type: product.Type.id || 1,
          Référence: product.Référence || "",
          nom: product.nom || "",
          description: product.description || "",
          quantite: product.quantite || 0,
          prix_unitaire: product.prix_unitaire || "",
        });
        setImageUrl(product.Image || null); // Set existing image URL
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("accessToken");
          router.push("/login");
        } else if (error.response?.status === 404) {
          setNotification({
            type: "error",
            message: "Produit non trouvé. Vérifiez l'ID du produit.",
          });
        } else {
          setNotification({
            type: "error",
            message: "Erreur lors du chargement du produit. Veuillez réessayer.",
          });
        }
      }
    };

    fetchProduct();
  }, [id, router]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setImageFile(file); // Store new file
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setNotification(null);

    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      router.push("/login");
      setIsLoading(false);
      return;
    }

    // Validate numeric fields
    if (isNaN(formData.quantite) || isNaN(formData.prix_unitaire)) {
      setNotification({
        type: "error",
        message: "Quantité et prix unitaire doivent être des nombres valides.",
      });
      setIsLoading(false);
      return;
    }

    const data = new FormData();
    data.append("Type", formData.Type);
    data.append("Référence", formData.Référence);
    data.append("nom", formData.nom);
    data.append("description", formData.description);
    data.append("quantite", parseInt(formData.quantite));
    data.append("prix_unitaire", parseFloat(formData.prix_unitaire));
    if (imageFile) {
      data.append("Image", imageFile); // Only append if a new file is selected
    }

    try {
      await axios.put(`http://localhost:8000/api/produits/${id}/`, data, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setNotification({
        type: "success",
        message: "Produit mis à jour avec succès",
      });

      setTimeout(() => router.push(`/Produits/${id}`), 1000); // Fixed timeout
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("accessToken");
        router.push("/login");
      } else {
        setNotification({
          type: "error",
          message: error.response?.data?.detail || "Erreur lors de la mise à jour du produit. Veuillez réessayer.",
        });
      }
    } finally {
      setIsLoading(false);
      setTimeout(() => setNotification(null), 3000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <Card className="shadow-lg">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Modifier le Produit</h2>
          <p className="text-gray-500 dark:text-gray-400">Mettez à jour les détails pour modifier le produit</p>
        </div>

        {notification && (
          <div
            className={`p-4 mb-4 rounded-lg ${
              notification.type === "success"
                ? "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
                : "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100"
            }`}
          >
            {notification.message}
          </div>
        )}

        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <SearchableSelect
                id="product-type"
                name="Type"
                value={formData.Type}
                onChange={handleInputChange}
                options={productTypes}
                icon={HiCube}
                labelValue="Type de Produit"
                tooltipContent="Sélectionner le type de produit"
                required
              />
            </div>

            <div>
              <div className="mb-2">
                <Label htmlFor="reference" value="Référence" className="text-gray-700 dark:text-gray-200 font-semibold" />
              </div>
              <TextInput
                id="reference"
                name="Référence"
                value={formData.Référence}
                onChange={handleInputChange}
                placeholder="Code de référence"
                required
                icon={HiTag}
              />
            </div>
          </div>

          <div>
            <div className="mb-2">
              <Label htmlFor="nom" value="Nom du Produit" className="text-gray-700 dark:text-gray-200 font-semibold" />
            </div>
            <TextInput
              id="nom"
              name="nom"
              value={formData.nom}
              onChange={handleInputChange}
              placeholder="Entrez le nom du produit"
              required
            />
          </div>

          <div>
            <div className="mb-2">
              <Label htmlFor="description" value="Description" className="text-gray-700 dark:text-gray-200 font-semibold" />
            </div>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Entrez la description du produit"
              required
              rows={3}
              className="w-full"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="mb-2">
                <Label htmlFor="quantite" value="Quantité" className="text-gray-700 dark:text-gray-200 font-semibold" />
              </div>
              <TextInput
                id="quantite"
                name="quantite"
                type="number"
                value={formData.quantite}
                onChange={handleInputChange}
                placeholder="Entrez la quantité"
                required
                icon={HiBookOpen}
              />
            </div>

            <div>
              <div className="mb-2">
                <Label htmlFor="prix_unitaire" value="Prix Unitaire" className="text-gray-700 dark:text-gray-200 font-semibold" />
              </div>
              <TextInput
                id="prix_unitaire"
                name="prix_unitaire"
                type="number"
                step="0.01"
                value={formData.prix_unitaire}
                onChange={handleInputChange}
                placeholder="Entrez le prix unitaire"
                required
                icon={HiCurrencyDollar}
              />
            </div>
          </div>

          <div className="flex w-full items-center justify-center">
            <Label
              htmlFor="dropzone-file"
              className="flex h-64 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:hover:border-gray-500 dark:hover:bg-gray-600"
            >
              <div className="flex flex-col items-center justify-center pb-6 pt-5">
                {imageUrl && (
                  <Image src={`${api_url}${imageUrl}`} style={``} width={200} height={200} alt="Product preview" className="mb-4 h-32 w-32 object-contain" />
                )}
                <svg
                  className="mb-4 h-8 w-8 text-gray-500 dark:text-gray-400"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 20 16"
                >
                  <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                  />
                </svg>
                <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">SVG, PNG, JPG or GIF (MAX. 800x400px)</p>
              </div>
              <FileInput
                id="dropzone-file"
                name="Image"
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </Label>
          </div>

          <div className="flex justify-end gap-4">
            <Button color="light" onClick={() => router.push("/Produits")} disabled={isLoading}>
              Annuler
            </Button>
            <Button onClick={handleSubmit} disabled={isLoading}>
              {isLoading ? (
                <>
                  <div className="mr-2">
                    <svg
                      aria-hidden="true"
                      role="status"
                      className="inline w-4 h-4 text-white animate-spin"
                      viewBox="0 0 100 101"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                        fill="#E5E7EB"
                      />
                      <path
                        d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                  Mise à jour...
                </>
              ) : (
                "Mettre à Jour le Produit"
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}