import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaPlus,
  FaEye,
  FaSync,
  FaTrash,
  FaTruck,
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { shipmentsAPI } from "../services/api";

function Dashboard() {
  const [shipments, setShipments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchShipments();
  }, []);

  const fetchShipments = async () => {
    try {
      setIsLoading(true);
      const response = await shipmentsAPI.getAll();
      setShipments(response.data.data);
    } catch (error) {
      console.error("Fetch shipments error:", error);
      toast.error("Failed to load shipments");
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDetails = async (shipmentId) => {
    try {
      const response = await shipmentsAPI.getById(shipmentId);
      setSelectedShipment(response.data.data);
      setShowModal(true);
    } catch (error) {
      console.error("Fetch details error:", error);
      toast.error("Failed to load shipment details");
    }
  };

  const handleRefresh = async (shipmentId) => {
    try {
      toast.info("Refreshing tracking information...");
      const response = await shipmentsAPI.refresh(shipmentId);
      setShipments((prev) =>
        prev.map((s) => (s.id === shipmentId ? response.data.data : s))
      );
      if (selectedShipment && selectedShipment.id === shipmentId) {
        setSelectedShipment(response.data.data);
      }
      toast.success("Tracking information updated");
    } catch (error) {
      console.error("Refresh error:", error);
      toast.error("Failed to refresh tracking information");
    }
  };

  const handleDelete = async (shipmentId) => {
    if (!window.confirm("Are you sure you want to delete this shipment?"))
      return;
    try {
      await shipmentsAPI.delete(shipmentId);
      toast.success("Shipment deleted successfully");
      setShipments((prev) => prev.filter((s) => s.id !== shipmentId));
      if (selectedShipment && selectedShipment.id === shipmentId) {
        setShowModal(false);
        setSelectedShipment(null);
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete shipment");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-gray-100 text-gray-800",
      info_received: "bg-blue-100 text-blue-800",
      in_transit: "bg-yellow-100 text-yellow-800",
      out_for_delivery: "bg-purple-100 text-purple-800",
      delivered: "bg-green-100 text-green-800",
      exception: "bg-red-100 text-red-800",
      delivery_failed: "bg-red-100 text-red-800",
      available_for_pickup: "bg-indigo-100 text-indigo-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const formatStatus = (status) => {
    return status.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading shipments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Shipments</h1>
        <p className="text-gray-600">Track all your packages in one place</p>
      </div>

      <div className="mb-6 flex justify-end">
        <Link
          to="/add-shipment"
          className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 transition"
        >
          <FaPlus className="mr-2" />
          Add Shipment
        </Link>
      </div>

      {shipments.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <FaPlus className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            No shipments
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by adding a new shipment
          </p>
          <div className="mt-6">
            <Link
              to="/add-shipment"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
            >
              <FaPlus className="mr-2" />
              Add Shipment
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shipments.map((shipment) => (
            <div
              key={shipment.id}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition overflow-hidden"
            >
              <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-white font-medium text-sm uppercase">
                    {shipment.carrier}
                  </span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                      shipment.status
                    )}`}
                  >
                    {formatStatus(shipment.status)}
                  </span>
                </div>
              </div>

              <div className="p-4">
                <div className="mb-3">
                  <p className="text-xs text-gray-500 mb-1">Tracking Number</p>
                  <p className="font-mono text-sm font-semibold text-gray-900 break-all">
                    {shipment.tracking_number}
                  </p>
                </div>

                {shipment.description && (
                  <div className="mb-3">
                    <p className="text-xs text-gray-500 mb-1">Description</p>
                    <p className="text-sm text-gray-700 truncate">
                      {shipment.description}
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  {shipment.estimated_delivery && (
                    <div className="flex items-center text-sm text-gray-600">
                      <FaCalendarAlt className="mr-2 text-gray-400" />
                      <span>
                        Est. Delivery: {formatDate(shipment.estimated_delivery)}
                      </span>
                    </div>
                  )}
                  {shipment.destination && (
                    <div className="flex items-center text-sm text-gray-600">
                      <FaTruck className="mr-2 text-gray-400" />
                      <span className="truncate">
                        To: {shipment.destination}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    Last updated: {formatDate(shipment.last_updated)}
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 px-4 py-3 flex justify-between items-center gap-2">
                <button
                  onClick={() => handleViewDetails(shipment.id)}
                  className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition"
                >
                  <FaEye className="mr-1" />
                  Details
                </button>
                <button
                  onClick={() => handleRefresh(shipment.id)}
                  className="px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition"
                  title="Refresh tracking"
                >
                  <FaSync />
                </button>
                <button
                  onClick={() => handleDelete(shipment.id)}
                  className="px-3 py-2 border border-red-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50 transition"
                  title="Delete shipment"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tracking Details Modal */}
      {showModal && selectedShipment && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-white">
                  Tracking Details
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-white hover:text-gray-200 transition"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    ></path>
                  </svg>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-6 space-y-3">
                <div>
                  <p className="text-sm text-gray-500">Tracking Number</p>
                  <p className="font-mono text-lg font-semibold text-gray-900">
                    {selectedShipment.tracking_number}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Carrier</p>
                    <p className="text-base font-medium text-gray-900 uppercase">
                      {selectedShipment.carrier}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                        selectedShipment.status
                      )}`}
                    >
                      {formatStatus(selectedShipment.status)}
                    </span>
                  </div>
                  {selectedShipment.origin && (
                    <div>
                      <p className="text-sm text-gray-500">Origin</p>
                      <p className="text-base text-gray-900">
                        {selectedShipment.origin}
                      </p>
                    </div>
                  )}
                  {selectedShipment.destination && (
                    <div>
                      <p className="text-sm text-gray-500">Destination</p>
                      <p className="text-base text-gray-900">
                        {selectedShipment.destination}
                      </p>
                    </div>
                  )}
                  {selectedShipment.estimated_delivery && (
                    <div>
                      <p className="text-sm text-gray-500">
                        Estimated Delivery
                      </p>
                      <p className="text-base text-gray-900">
                        {formatDate(selectedShipment.estimated_delivery)}
                      </p>
                    </div>
                  )}
                  {selectedShipment.description && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500">Description</p>
                      <p className="text-base text-gray-900">
                        {selectedShipment.description}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-3">
                  <button
                    onClick={() => handleRefresh(selectedShipment.id)}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition"
                  >
                    <FaSync className="mr-2" />
                    Refresh Tracking
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">
                  Tracking History
                </h4>

                {!selectedShipment.tracking_history ||
                selectedShipment.tracking_history.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-lg">
                    <p className="text-gray-500">
                      No tracking history available yet
                    </p>
                    <p className="text-sm text-gray-400 mt-2">
                      Try refreshing the tracking information
                    </p>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                    <div className="space-y-6">
                      {selectedShipment.tracking_history.map(
                        (checkpoint, index) => (
                          <div
                            key={checkpoint.id}
                            className="relative flex items-start"
                          >
                            <div className="absolute left-0 flex items-center justify-center">
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                  index === 0 ? "bg-primary-600" : "bg-gray-300"
                                }`}
                              >
                                <div className="w-3 h-3 bg-white rounded-full"></div>
                              </div>
                            </div>
                            <div className="ml-12 flex-1">
                              <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition">
                                <div className="flex items-start justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900">
                                    {formatStatus(checkpoint.status)}
                                  </h5>
                                  <span className="text-sm text-gray-500 flex items-center">
                                    <FaClock className="mr-1" />
                                    {formatDateTime(checkpoint.timestamp)}
                                  </span>
                                </div>
                                {checkpoint.location && (
                                  <p className="text-sm text-gray-600 flex items-center mb-2">
                                    <FaMapMarkerAlt className="mr-2 text-gray-400" />
                                    {checkpoint.location}
                                  </p>
                                )}
                                {checkpoint.description && (
                                  <p className="text-sm text-gray-700 mt-2">
                                    {checkpoint.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
              <button
                onClick={() => setShowModal(false)}
                className="w-full inline-flex justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
