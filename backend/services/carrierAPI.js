/**
 * AfterShip API Service - SIMPLE & RELIABLE VERSION
 * Mock data ALWAYS works!
 */

const axios = require("axios");

const AFTERSHIP_API_URL = "https://api.aftership.com";
const API_KEY = process.env.AFTERSHIP_API_KEY;
const USE_MOCK_DATA = process.env.USE_MOCK_DATA === "true";

console.log(
  "🔑 AfterShip API Key:",
  API_KEY ? `${API_KEY.substring(0, 10)}...` : "NOT CONFIGURED"
);

if (USE_MOCK_DATA) {
  console.log("🎭 MOCK DATA MODE ENABLED");
} else {
  console.log(
    "⚠️  Real AfterShip API mode (may not work due to endpoint changes)"
  );
  console.log("💡 Recommendation: Set USE_MOCK_DATA=true in .env file");
}

const apiClient = axios.create({
  baseURL: AFTERSHIP_API_URL,
  headers: {
    "as-api-key": API_KEY,
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

const CARRIER_SLUGS = {
  usps: "usps",
  fedex: "fedex",
  ups: "ups",
  dhl: "dhl-global-mail",
  "dhl-express": "dhl",
  ontrac: "ontrac",
  lasership: "lasership",
};

function detectCarrier(trackingNumber) {
  const cleaned = trackingNumber.replace(/\s/g, "");

  if (
    /^(94|93|92|95)[0-9]{20}$/.test(cleaned) ||
    /^[A-Z]{2}[0-9]{9}US$/.test(cleaned)
  ) {
    return "usps";
  }
  if (/^[0-9]{12}$/.test(cleaned) || /^[0-9]{15}$/.test(cleaned)) {
    return "fedex";
  }
  if (/^1Z[A-Z0-9]{16}$/.test(cleaned) || /^[KJT][0-9]{10}$/.test(cleaned)) {
    return "ups";
  }
  if (/^[0-9]{10,11}$/.test(cleaned)) {
    return "dhl";
  }

  return "usps";
}

// Helper: Generate deterministic seed from tracking number
function getTrackingSeed(trackingNumber) {
  let hash = 0;
  for (let i = 0; i < trackingNumber.length; i++) {
    const char = trackingNumber.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

// Helper: Seeded random number generator
function seededRandom(seed) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

async function getTrackingInfo(trackingNumber, carrier) {
  // MOCK DATA - Always reliable!
  if (USE_MOCK_DATA) {
    console.log("🎭 Returning simulated tracking data for:", trackingNumber);

    // Generate unique but consistent data based on tracking number
    const seed = getTrackingSeed(trackingNumber);

    // Deterministic status based on tracking number
    const statuses = [
      "in_transit",
      "out_for_delivery",
      "delivered",
      "info_received",
    ];
    const statusIndex = Math.floor(seededRandom(seed) * statuses.length);
    const selectedStatus = statuses[statusIndex];

    // Deterministic delivery date (1-7 days from now)
    const today = new Date();
    const deliveryDate = new Date(today);
    const daysToAdd = Math.floor(seededRandom(seed + 1) * 7) + 1;
    deliveryDate.setDate(deliveryDate.getDate() + daysToAdd);

    // Deterministic cities
    const cities = [
      "Los Angeles, CA",
      "Chicago, IL",
      "Houston, TX",
      "Phoenix, AZ",
      "Philadelphia, PA",
      "San Antonio, TX",
      "Dallas, TX",
      "Memphis, TN",
    ];

    const origins = [
      "San Francisco, CA",
      "Seattle, WA",
      "Boston, MA",
      "Miami, FL",
    ];
    const destinations = [
      "New York, NY",
      "Los Angeles, CA",
      "Chicago, IL",
      "Houston, TX",
    ];

    const originIndex = Math.floor(seededRandom(seed + 2) * origins.length);
    const destIndex = Math.floor(seededRandom(seed + 3) * destinations.length);
    const cityIndex = Math.floor(seededRandom(seed + 4) * cities.length);

    const origin = origins[originIndex];
    const destination = destinations[destIndex];
    const currentCity = cities[cityIndex];

    // Deterministic number of checkpoints (3-6)
    const checkpointCount = Math.floor(seededRandom(seed + 5) * 4) + 3;

    // Generate checkpoints based on status
    const checkpoints = [];
    const now = Date.now();

    // Most recent checkpoint
    if (selectedStatus === "delivered") {
      checkpoints.push({
        status: "Delivered",
        location: destination,
        message: "Package delivered to recipient",
        checkpoint_time: new Date(
          now - seededRandom(seed + 10) * 3600000
        ).toISOString(),
        subtag: "delivered",
      });
    } else if (selectedStatus === "out_for_delivery") {
      checkpoints.push({
        status: "Out for Delivery",
        location: destination,
        message: "Out for delivery",
        checkpoint_time: new Date(
          now - seededRandom(seed + 10) * 3600000
        ).toISOString(),
        subtag: "out_for_delivery",
      });
    } else if (selectedStatus === "in_transit") {
      checkpoints.push({
        status: "In Transit",
        location: currentCity,
        message: "In transit to next facility",
        checkpoint_time: new Date(
          now - seededRandom(seed + 10) * 3600000
        ).toISOString(),
        subtag: "in_transit",
      });
    } else {
      checkpoints.push({
        status: "Info Received",
        location: origin,
        message: "Shipping label created, USPS awaiting item",
        checkpoint_time: new Date(
          now - seededRandom(seed + 10) * 3600000
        ).toISOString(),
        subtag: "info_received",
      });
    }

    // Add previous checkpoints
    for (let i = 1; i < checkpointCount; i++) {
      const timeOffset =
        i * 24 * 3600000 + seededRandom(seed + 10 + i) * 12 * 3600000;
      const prevCityIndex = Math.floor(
        seededRandom(seed + 20 + i) * cities.length
      );

      const messages = [
        "Departed facility",
        "Arrived at sorting facility",
        "In transit",
        "Processed through facility",
        "Arrived at USPS facility",
      ];
      const msgIndex = Math.floor(
        seededRandom(seed + 30 + i) * messages.length
      );

      checkpoints.push({
        status: "In Transit",
        location: cities[prevCityIndex],
        message: messages[msgIndex],
        checkpoint_time: new Date(now - timeOffset).toISOString(),
        subtag: "in_transit",
      });
    }

    return {
      tracking_number: trackingNumber,
      carrier: carrier,
      status: selectedStatus,
      estimated_delivery: deliveryDate.toISOString().split("T")[0],
      origin: origin,
      destination: destination,
      checkpoints: checkpoints,
    };
  }

  // Real AfterShip API (may not work)
  try {
    console.log("⚠️  Attempting real AfterShip API (experimental)...");
    console.log("📦 Tracking:", trackingNumber);
    console.log("🚚 Carrier:", carrier);

    if (!API_KEY || API_KEY === "your_aftership_api_key_here") {
      console.log("❌ No valid API key");
      console.log("💡 Enable mock data: USE_MOCK_DATA=true in .env");
      return null;
    }

    const carrierSlug = CARRIER_SLUGS[carrier] || carrier;

    // Try to get tracking
    const response = await apiClient.get(
      `/tracking/2024/trackings/${carrierSlug}/${trackingNumber}`
    );
    const tracking = response.data.data.tracking;

    console.log("✅ Real API worked!");

    return {
      tracking_number: tracking.tracking_number,
      carrier: tracking.slug,
      status: mapStatus(tracking.tag),
      estimated_delivery: tracking.expected_delivery,
      origin: tracking.origin_country_iso3 || tracking.origin_state || null,
      destination:
        tracking.destination_country_iso3 || tracking.destination_state || null,
      checkpoints: (tracking.checkpoints || []).map((cp) => ({
        status: cp.tag,
        location: formatLocation(cp),
        message: cp.message || cp.tag,
        checkpoint_time: cp.checkpoint_time,
        subtag: cp.subtag,
      })),
    };
  } catch (error) {
    console.log(
      "❌ Real AfterShip API failed:",
      error.response?.status || error.message
    );
    console.log(
      "💡 This is expected. Use mock data instead: USE_MOCK_DATA=true"
    );
    return null;
  }
}

function mapStatus(tag) {
  const statusMap = {
    Pending: "pending",
    InfoReceived: "info_received",
    InTransit: "in_transit",
    OutForDelivery: "out_for_delivery",
    AttemptFail: "delivery_failed",
    Delivered: "delivered",
    AvailableForPickup: "available_for_pickup",
    Exception: "exception",
    Expired: "expired",
  };
  return statusMap[tag] || tag.toLowerCase();
}

function formatLocation(checkpoint) {
  const parts = [];
  if (checkpoint.city) parts.push(checkpoint.city);
  if (checkpoint.state) parts.push(checkpoint.state);
  if (checkpoint.country_name) parts.push(checkpoint.country_name);
  return parts.join(", ") || "Unknown";
}

module.exports = {
  detectCarrier,
  getTrackingInfo,
};
