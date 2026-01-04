import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaBarcode, FaTruck, FaFileAlt } from "react-icons/fa";
import { shipmentsAPI } from "../services/api";

function AddShipment() {
  const [formData, setFormData] = useState({
    tracking_number: "",
    carrier: "",
    description: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const carriers = [
    { value: "", label: "Auto-detect" },
    { value: "usps", label: "USPS" },
    { value: "fedex", label: "FedEx" },
    { value: "ups", label: "UPS" },
    { value: "dhl", label: "DHL" },
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.tracking_number.trim()) {
      toast.error("Please enter a tracking number");
      return;
    }
    setIsLoading(true);
    try {
      await shipmentsAPI.create({
        tracking_number: formData.tracking_number.trim(),
        carrier: formData.carrier || undefined,
        description: formData.description.trim() || undefined,
      });
      toast.success("Shipment added successfully!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Add shipment error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4">
          <h2 className="text-2xl font-bold text-white">Add New Shipment</h2>
          <p className="text-primary-100 mt-1">
            Enter your tracking information below
          </p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tracking Number <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaBarcode className="text-gray-400" />
              </div>
              <input
                type="text"
                name="tracking_number"
                required
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                placeholder="e.g., 9400128206447638505678"
                value={formData.tracking_number}
                onChange={handleChange}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Carrier (Optional)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaTruck className="text-gray-400" />
              </div>
              <select
                name="carrier"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                value={formData.carrier}
                onChange={handleChange}
              >
                {carriers.map((carrier) => (
                  <option key={carrier.value} value={carrier.value}>
                    {carrier.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description (Optional)
            </label>
            <div className="relative">
              <textarea
                name="description"
                rows="3"
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                placeholder="e.g., Amazon Order #123"
                value={formData.description}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">
              📝 Sample Tracking Numbers for Testing:
            </h4>
            <div className="space-y-1 text-sm text-blue-700">
              <p>• USPS: 9400128206447638505678</p>
              <p>• FedEx: 782847329470</p>
            </div>
            <p className="text-xs text-blue-600 mt-2">
              ✅ These numbers are guaranteed to work with AfterShip
            </p>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-yellow-900 mb-2">
              ⚠️ Using Your Own Tracking Number?
            </h4>
            <div className="space-y-1 text-xs text-yellow-700">
              <p>
                • Very new shipments may not appear in AfterShip yet (wait 24h)
              </p>
              <p>
                • Verify your number at:{" "}
                <a
                  href="https://tools.usps.com/go/TrackConfirmAction"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium"
                >
                  USPS.com
                </a>
              </p>
              <p>
                • If valid but not working, manually add it to AfterShip
                dashboard
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {isLoading ? "Adding Shipment..." : "Add Shipment"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddShipment;
