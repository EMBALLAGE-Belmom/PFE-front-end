"use client";
import { useState, useEffect, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button, Label, Select, TextInput, Card, Alert, Tooltip, Spinner } from "flowbite-react";
import { HiCheckCircle, HiXCircle, HiOutlineCube, HiOutlineTag, HiOutlineArrowsExpand, HiOutlineHashtag ,HiArrowLeft } from "react-icons/hi";
import axios from "axios";
import SearchableSelect from "@/components/SearchableSelect";
import Navbar_Dashboard from "@/components/Navbar_Dashboard";
import { logout } from "@/app/lib/api";
import "@/app/stocks/modify/[id]/page.css"
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "https://exotic-collie-alive.ngrok-free.app/api",
  withCredentials: false,
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${typeof window !== "undefined" ? localStorage.getItem("accessToken") : ""}`,
    'ngrok-skip-browser-warning': 'true',
  },
});

const StockForm = ({ formData, setFormData, handleSubmit, handleChange, isLoading, isFormValid, products, types, filteredCommands, status, resetForm, isEditMode, title }) => {
  const productOptions = products.map((product) => ({
    value: product.id.toString(),
    label: `${product.nom || "Unknown"} (${product.Référence || "N/A"})`,
  }));

  const typeOptions = types.map((type) => ({
    value: type.id.toString(),
    label: type.nom || "Unknown",
  }));

  const commandOptions = filteredCommands.map((command) => ({
    value: command.id.toString(),
    label: `${command.linked_command_name || command.nom_commande || command.id || "Unknown"} (${command.type})`,
  }));

  const movementOptions = [
    { value: "", label: "Select Movement Type" },
    { value: "Entrée", label: "Entrée" },
    { value: "Sortie", label: "Sortie" },
  ];

  const contentTypeOptions = [
    { value: "", label: "Select Linked Type (Optional)" },
    { value: "1", label: "Commande d'achats" },
    { value: "3", label: "Commande de ventes" },
  ];

  return (
    <Card className="w-full max-w-4xl mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 shadow-xl rounded-2xl p-6 md:p-8 transition-all duration-300">
      <Button onClick={useRouter().back}  > <HiArrowLeft /> &nbsp;Retourner à la transaction </Button>
      <div className="top-0 bg-inherit z-10 py-4">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white text-center">
          {title}
        </h2>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <SearchableSelect
              id="Produit"
              name="Produit"
              value={formData.Produit}
              onChange={handleChange}
              required
              icon={HiOutlineCube}
              options={[{ value: "", label: "Select a Product" }, ...productOptions]}
              placeholder="Select a Product"
              labelValue="Product"
              tooltipContent="Select the product for the stock entry"
              className="mt-2 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-all duration-200"
              ariaLabel="Select product"
            />
          </div>
          <div>
            <SearchableSelect
              id="Type"
              name="Type"
              value={formData.Type}
              onChange={handleChange}
              required
              icon={HiOutlineTag}
              options={[{ value: "", label: "Select a Type" }, ...typeOptions]}
              placeholder="Select a Type"
              labelValue="Type"
              tooltipContent="Select the type of product"
              className="mt-2 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-all duration-200"
              ariaLabel="Select type"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <SearchableSelect
              id="Movement"
              name="Movement"
              value={formData.Movement}
              onChange={handleChange}
              required
              icon={HiOutlineArrowsExpand}
              options={movementOptions}
              placeholder="Select Movement Type"
              labelValue="Movement"
              tooltipContent="Choose if stock is entering or leaving"
              className="mt-2 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-all duration-200"
              ariaLabel="Select movement type"
            />
          </div>
          <div>
            <Label htmlFor="quantite" value="Quantity" className="text-gray-700 dark:text-gray-200 font-semibold" />
            <Tooltip content="Enter the quantity for the stock movement">
              <TextInput
                type="number"
                id="quantite"
                name="quantite"
                value={formData.quantite}
                onChange={handleChange}
                required
                min="0"
                icon={HiOutlineHashtag}
                className="mt-2 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-all duration-200"
                placeholder="Enter quantity"
                aria-label="Enter quantity"
              />
            </Tooltip>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <SearchableSelect
              id="content_type_model"
              name="content_type_model"
              value={formData.content_type_model}
              onChange={handleChange}
              icon={HiOutlineTag}
              options={contentTypeOptions}
              placeholder="Select Linked Type (Optional)"
              labelValue="Link to (Type)"
              tooltipContent="Link to a purchase or sale command (optional)"
              className="mt-2 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-all duration-200"
              ariaLabel="Select linked type"
            />
          </div>
          <div>
            <SearchableSelect
              id="object_id"
              name="object_id"
              value={formData.object_id}
              onChange={handleChange}
              icon={HiOutlineCube}
              options={[{ value: "", label: "Select a Command" }, ...commandOptions]}
              placeholder="Select a Command"
              labelValue="Linked Command"
              tooltipContent="Select the specific command to link"
              className="mt-2 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-all duration-200"
              disabled={!formData.content_type_model}
              required={!!formData.content_type_model}
              ariaLabel="Select linked command"
            />
          </div>
        </div>
        <div className="flex justify-end space-x-4">
          <Button
            type="button"
            color="light"
            onClick={resetForm}
            className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-xl transition-all duration-200"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading || !isFormValid}
            gradientDuoTone="purpleToBlue"
            className="flex items-center rounded-xl hover:scale-105 transition-transform duration-200"
          >
            {isLoading ? (
              <>
                <Spinner size="sm" className="mr-2" />
                Updating...
              </>
            ) : (
              isEditMode ? "Update" : "Submit"
            )}
          </Button>
        </div>
        {status.success && (
          <Alert
            color="success"
            icon={HiCheckCircle}
            className="mt-4 fixed top-4 right-4 w-80 animate-slide-in"
            role="alert"
          >
            {status.message}
          </Alert>
        )}
        {status.error && (
          <Alert
            color="failure"
            icon={HiXCircle}
            className="mt-4 fixed top-4 right-4 w-80 animate-slide-in"
            role="alert"
          >
            {status.errorMessage}
          </Alert>
        )}
      </form>
    </Card>
  );
};

export default function EditStock() {
  const [formData, setFormData] = useState({
    Produit: "",
    Type: "",
    Movement: "",
    quantite: "",
    content_type_model: "",
    object_id: "",
  });
  const [status, setStatus] = useState({
    success: false,
    error: false,
    message: "",
    errorMessage: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [products, setProducts] = useState([]);
  const [types, setTypes] = useState([]);
  const [commands, setCommands] = useState([]);
  const router = useRouter();
  const { id } = useParams();

  const resetForm = () => {
    setFormData({
      Produit: "",
      Type: "",
      Movement: "",
      quantite: "",
      content_type_model: "",
      object_id: "",
    });
    setStatus({ success: false, error: false, message: "", errorMessage: "" });
  };

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setStatus({
        success: false,
        error: true,
        message: "",
        errorMessage: "Please log in to access this page.",
      });
      setTimeout(() => router.push("/login"), 2000);
      return;
    }

    const fetchData = async () => {
      try {
        const [stockResponse, productsResponse, typesResponse, commandsAchatsResponse, commandsVentesResponse] = await Promise.all([
          api.get(`/stocks/${id}/`).catch(() => ({ data: {} })),
          api.get("/produits/").catch(() => ({ data: [] })),
          api.get("/types/").catch(() => ({ data: [] })),
          api.get("/Commandes/").catch(() => ({ data: [] })),
          api.get("/CommandesV/").catch(() => ({ data: [] })),
        ]);

        console.log("Stock Response:", stockResponse.data);
        console.log("Products:", productsResponse.data);
        console.log("Types:", typesResponse.data);
        console.log("Commands:", [...(commandsAchatsResponse.data || []), ...(commandsVentesResponse.data || [])]);

        setProducts(productsResponse.data || []);
        setTypes(typesResponse.data || []);
        const combinedCommands = [
          ...(commandsAchatsResponse.data || []).map((cmd) => ({ ...cmd, type: "Achat" })),
          ...(commandsVentesResponse.data || []).map((cmd) => ({ ...cmd, type: "Vente" })),
        ];
        setCommands(combinedCommands);

        setFormData({
          Produit: stockResponse.data.Produit?.id ? String(stockResponse.data.Produit.id) : "",
          Type: stockResponse.data.Type?.id ? String(stockResponse.data.Type.id) : "",
          Movement: stockResponse.data.Movement || "",
          quantite: stockResponse.data.quantite ? String(stockResponse.data.quantite) : "",
          content_type_model: stockResponse.data.content_type?.id ? String(stockResponse.data.content_type.id) : "",
          object_id: stockResponse.data.object_id ? String(stockResponse.data.object_id) : "",
        });
      } catch (error) {
        const errorMessage =
          error.response?.status === 401
            ? "Unauthorized access. Please log in again."
            : error.response?.data?.detail || error.message || "Failed to load data. Please try again.";
        setStatus({
          success: false,
          error: true,
          message: "",
          errorMessage,
        });
        if (error.response?.status === 401) {
          setTimeout(() => router.push("/login"), 2000);
        }
      }
    };
    fetchData();
  }, [router, id]);

  const filteredCommands = useMemo(() => {
    return commands.filter((command) => {
      if (!formData.content_type_model) return true;
      if (formData.content_type_model === "1" && command.type === "Achat") return true;
      if (formData.content_type_model === "3" && command.type === "Vente") return true;
      return false;
    });
  }, [commands, formData.content_type_model]);

  useEffect(() => {
    console.log("Form Data:", formData);
    console.log("Is Form Valid:", formData.Produit && formData.Type && formData.Movement && formData.quantite && ((formData.content_type_model && formData.object_id) || (!formData.content_type_model && !formData.object_id)));
    setIsFormValid(
      formData.Produit &&
      formData.Type &&
      formData.Movement &&
      formData.quantite &&
      ((formData.content_type_model && formData.object_id) || (!formData.content_type_model && !formData.object_id))
    );
  }, [formData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "content_type_model" ? { object_id: "" } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIsLoading(true);
    try {
      const payload = {
        Produit: parseInt(formData.Produit),
        Type: parseInt(formData.Type),
        Movement: formData.Movement,
        quantite: parseInt(formData.quantite),
        content_type_model: formData.content_type_model ? parseInt(formData.content_type_model) : null,
        object_id: formData.object_id ? parseInt(formData.object_id) : null,
      };

      console.log("Submit Payload:", payload);

      const response = await api.put(`/stocks/${id}/`, payload);
      setStatus({
        success: true,
        error: false,
        message: response.data.message || "Stock entry updated successfully!",
        errorMessage: "",
      });
      setTimeout(() => router.push("/stock-management"), 2000);
    } catch (error) {
      const errorMessage =
        error.response?.data?.detail ||
        Object.values(error.response?.data || {}).flat().join(" ") ||
        "An error occurred while updating the stock entry.";
      setStatus({
        success: false,
        error: true,
        message: "",
        errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
    setTimeout(() => setStatus({ success: false, error: false, message: "", errorMessage: "" }), 3000);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="bg-gray-100 dark:bg-gray-900">
      <Navbar_Dashboard link="" logout={handleLogout} />
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4 md:p-6 my-12">
        <style jsx global>{`
          @keyframes slideIn {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
          .animate-slide-in {
            animation: slideIn 0.3s ease-out;
          }
        `}</style>
        <StockForm
          formData={formData}
          setFormData={setFormData}
          handleSubmit={handleSubmit}
          handleChange={handleChange}
          isLoading={isLoading}
          isFormValid={isFormValid}
          products={products}
          types={types}
          filteredCommands={filteredCommands}
          status={status}
          resetForm={resetForm}
          isEditMode={true}
          title="Modifier Une transaction du stock"
        />
      </div>
    </div>
  );
}