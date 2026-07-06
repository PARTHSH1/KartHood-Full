import React, { useEffect, useMemo, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Building2, CalendarDays, Heart, Home, IndianRupee, MapPin, Phone } from "lucide-react";
import axios from "../utils/axiosInstance";
import "./PropertyDetails.css";

const asNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const normalizeProperty = (property) => {
  const basicInfo = property.basicInfo || {};
  const pricingInfo = property.pricingInfo || {};
  const features = property.features || {};

  return {
    ...property,
    title: property.title || basicInfo.title || "Untitled property",
    propertyType: property.propertyType || basicInfo.propertyType || "Apartment",
    bhkConfiguration: property.bhkConfiguration || basicInfo.bhkConfiguration || "N/A",
    builtUpArea: asNumber(property.builtUpArea || basicInfo.builtUpArea),
    carpetArea: asNumber(property.carpetArea || basicInfo.carpetArea),
    tower: property.tower || basicInfo.tower || "N/A",
    floorNumber: property.floorNumber || basicInfo.floorNumber,
    flatNumber: property.flatNumber || basicInfo.flatNumber,
    facing: property.facing || basicInfo.facing,
    parkingType: property.parkingType || basicInfo.parkingType,
    salePrice: asNumber(property.salePrice || pricingInfo.salePrice),
    monthlyMaintenance: asNumber(property.monthlyMaintenance || pricingInfo.monthlyMaintenance),
    availabilityStatus: property.availabilityStatus || pricingInfo.availabilityStatus,
    possessionDate: property.possessionDate || pricingInfo.possessionDate,
    interiorFeatures: property.interiorFeatures || features.interiorFeatures || [],
    buildingAmenities: property.buildingAmenities || features.buildingAmenities || [],
    connectivity: property.connectivity || features.connectivity || [],
    status: property.status || "PUBLISHED",
    images: Array.isArray(property.images) ? property.images : [],
    contactPreferences: property.contactPreferences || {},
    viewCount: asNumber(property.viewCount)
  };
};

const formatPrice = (price) => {
  if (!price) return "Price on request";
  if (price >= 10000000) return `Rs ${(price / 10000000).toFixed(1)} Cr`;
  if (price >= 100000) return `Rs ${(price / 100000).toFixed(1)} L`;
  return `Rs ${price.toLocaleString("en-IN")}`;
};

const getImageUrl = (property) => {
  const firstImage = property.images?.[0];
  if (typeof firstImage === "string") return firstImage;
  if (firstImage?.url) return firstImage.url;
  return "/images/property1.jpeg";
};

export default function PropertyDetails() {
  const location = useLocation();
  const [saved, setSaved] = useState(false);
  const [property, setProperty] = useState(() => {
    const stateProperty = location.state?.property;
    return stateProperty ? normalizeProperty(stateProperty) : null;
  });
  const [loading, setLoading] = useState(!property);
  const [error, setError] = useState("");
  const { propertyId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (property) return;

    const loadProperty = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await axios.get(`/service-provider/properties/${propertyId}`);
        setProperty(normalizeProperty(response.data));
      } catch (err) {
        console.error("Error loading property:", err);
        setError("Unable to load this property from Firebase.");
      } finally {
        setLoading(false);
      }
    };

    loadProperty();
  }, [property, propertyId]);

  const allFeatures = useMemo(() => {
    if (!property) return [];
    return [
      ...property.interiorFeatures,
      ...property.buildingAmenities,
      ...property.connectivity
    ];
  }, [property]);

  const contactPhone = property?.contactPreferences?.primaryContact || property?.phone;

  if (loading) {
    return <div className="property-detail-state">Loading property...</div>;
  }

  if (error || !property) {
    return (
      <div className="property-detail-state">
        <h2>Property not found</h2>
        <p>{error || `Property ID: ${propertyId}`}</p>
        <button onClick={() => navigate("/services/properties")}>Back to Properties</button>
      </div>
    );
  }

  return (
    <main className="property-details">
      <button className="property-detail-back" onClick={() => navigate("/services/properties")}>
        <ArrowLeft size={18} />
        Back to Properties
      </button>

      <section className="property-detail-hero">
        <div className="property-detail-media">
          <img
            src={getImageUrl(property)}
            alt={property.title}
            onError={(event) => {
              event.currentTarget.src = "https://placehold.co/900x560/E8EEF2/425466?text=Property";
            }}
          />
          <span className={`property-detail-status ${property.status.toLowerCase()}`}>{property.status}</span>
        </div>

        <div className="property-detail-summary">
          <p className="property-detail-eyebrow">{property.propertyType}</p>
          <h1>{property.title}</h1>
          <p>{property.description || "No description has been added for this property yet."}</p>

          <div className="property-detail-price">{formatPrice(property.salePrice)}</div>

          <div className="property-detail-actions">
            <button
              disabled={!contactPhone || property.status === "SOLD"}
              onClick={() => window.open(`tel:${contactPhone}`, "_self")}
            >
              <Phone size={17} />
              Contact Seller
            </button>
            <button className={saved ? "saved" : ""} onClick={() => setSaved(!saved)}>
              <Heart size={17} fill={saved ? "currentColor" : "none"} />
              {saved ? "Saved" : "Save"}
            </button>
          </div>
        </div>
      </section>

      <section className="property-detail-grid">
        <div className="property-detail-card">
          <h2>Property facts</h2>
          <div className="property-detail-facts">
            <span><Building2 size={18} /> Tower {property.tower}</span>
            <span><Home size={18} /> {property.bhkConfiguration}</span>
            <span><MapPin size={18} /> {property.builtUpArea || "N/A"} sq ft built-up</span>
            <span><IndianRupee size={18} /> {property.monthlyMaintenance ? `${property.monthlyMaintenance}/month` : "Maintenance N/A"}</span>
            <span><CalendarDays size={18} /> {property.possessionDate || property.availabilityStatus || "Availability N/A"}</span>
          </div>
        </div>

        <div className="property-detail-card">
          <h2>Contact preferences</h2>
          <div className="property-detail-contact">
            <p><strong>Primary phone:</strong> {contactPhone || "Not provided"}</p>
            <p><strong>Email:</strong> {property.contactPreferences?.emailForInquiries || "Not provided"}</p>
            <p><strong>Preferred hours:</strong> {property.contactPreferences?.preferredContactHours?.startTime || "Anytime"} - {property.contactPreferences?.preferredContactHours?.endTime || "Anytime"}</p>
          </div>
        </div>
      </section>

      <section className="property-detail-card">
        <h2>Features and amenities</h2>
        {allFeatures.length ? (
          <div className="property-detail-tags">
            {allFeatures.map((feature) => (
              <span key={feature}>{feature.replace(/_/g, " ")}</span>
            ))}
          </div>
        ) : (
          <p className="property-detail-muted">No amenities have been listed yet.</p>
        )}
      </section>
    </main>
  );
}
