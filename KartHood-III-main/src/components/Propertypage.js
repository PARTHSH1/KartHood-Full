import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Heart, Home, IndianRupee, MapPin, Phone, Search, SlidersHorizontal } from 'lucide-react';
import axios from '../utils/axiosInstance';
import './Propertypage.css';

const getCurrentUser = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) return null;

    return {
      name: user.name || user.username || user.email,
      email: user.email,
      tower: user.tower,
      flatNo: user.flatNo || user.flatNumber
    };
  } catch {
    return null;
  }
};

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
    title: property.title || basicInfo.title || 'Untitled property',
    propertyType: property.propertyType || basicInfo.propertyType || 'Apartment',
    bhkConfiguration: property.bhkConfiguration || basicInfo.bhkConfiguration || 'N/A',
    builtUpArea: asNumber(property.builtUpArea || basicInfo.builtUpArea),
    carpetArea: asNumber(property.carpetArea || basicInfo.carpetArea),
    tower: property.tower || basicInfo.tower || 'N/A',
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
    status: property.status || 'PUBLISHED',
    images: Array.isArray(property.images) ? property.images : [],
    contactPreferences: property.contactPreferences || {},
    viewCount: asNumber(property.viewCount)
  };
};

const formatPrice = (price) => {
  if (!price) return 'Price on request';
  if (price >= 10000000) return `Rs ${(price / 10000000).toFixed(1)} Cr`;
  if (price >= 100000) return `Rs ${(price / 100000).toFixed(1)} L`;
  return `Rs ${price.toLocaleString('en-IN')}`;
};

const getCreatedDate = (createdAt) => {
  if (!createdAt) return 'Recently added';
  if (createdAt.seconds) return new Date(createdAt.seconds * 1000).toLocaleDateString('en-IN');
  if (typeof createdAt === 'string') return new Date(createdAt).toLocaleDateString('en-IN');
  return 'Recently added';
};

const getImageUrl = (property) => {
  const firstImage = property.images?.[0];
  if (typeof firstImage === 'string') return firstImage;
  if (firstImage?.url) return firstImage.url;
  return '/images/property1.jpeg';
};

const PropertyList = () => {
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [filters, setFilters] = useState({
    query: '',
    tower: 'All',
    bhk: 'All',
    status: 'All',
    maxPrice: 50000000
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [user, setUser] = useState(getCurrentUser());

  const loadProperties = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.get('/service-provider/properties/all');
      const normalized = (response.data || []).map(normalizeProperty);
      setProperties(normalized);
    } catch (err) {
      console.error('Error fetching properties:', err);
      setError('Unable to load properties from Firebase. Please check that the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperties();
  }, []);

  useEffect(() => {
    const syncUser = () => setUser(getCurrentUser());
    window.addEventListener('storage', syncUser);
    window.addEventListener('focus', syncUser);
    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('focus', syncUser);
    };
  }, []);

  const filterOptions = useMemo(() => {
    const towers = [...new Set(properties.map((property) => property.tower).filter(Boolean))].sort();
    const bhks = [...new Set(properties.map((property) => property.bhkConfiguration).filter(Boolean))].sort();
    const statuses = [...new Set(properties.map((property) => property.status).filter(Boolean))].sort();

    return {
      towers: ['All', ...towers],
      bhks: ['All', ...bhks],
      statuses: ['All', ...statuses]
    };
  }, [properties]);

  const visibleProperties = useMemo(() => {
    const query = filters.query.trim().toLowerCase();

    return properties.filter((property) => {
      const matchesQuery = !query ||
        property.title.toLowerCase().includes(query) ||
        property.tower.toLowerCase().includes(query) ||
        property.propertyType.toLowerCase().includes(query);
      const matchesTower = filters.tower === 'All' || property.tower === filters.tower;
      const matchesBhk = filters.bhk === 'All' || property.bhkConfiguration === filters.bhk;
      const matchesStatus = filters.status === 'All' || property.status === filters.status;
      const matchesPrice = !property.salePrice || property.salePrice <= filters.maxPrice;

      return matchesQuery && matchesTower && matchesBhk && matchesStatus && matchesPrice;
    });
  }, [filters, properties]);

  const stats = useMemo(() => ({
    total: properties.length,
    available: properties.filter((property) => property.status !== 'SOLD').length,
    averagePrice: properties.length
      ? properties.reduce((sum, property) => sum + property.salePrice, 0) / properties.length
      : 0
  }), [properties]);

  const updateFilter = (name, value) => {
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({
      query: '',
      tower: 'All',
      bhk: 'All',
      status: 'All',
      maxPrice: 50000000
    });
  };

  const toggleFavorite = (propertyId) => {
    setFavorites((current) =>
      current.includes(propertyId)
        ? current.filter((id) => id !== propertyId)
        : [...current, propertyId]
    );
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('jwt');
    localStorage.removeItem('user');
    localStorage.removeItem('userType');
    setUser(null);
    navigate('/');
  };

  const contactAgent = (property) => {
    const phone = property.contactPreferences?.primaryContact || property.phone;
    if (!phone) {
      alert('Contact information is not available for this property.');
      return;
    }
    window.open(`tel:${phone}`, '_self');
  };

  return (
    <div className="property-page">
      <header className="property-topbar">
        <button className="property-brand" onClick={() => navigate('/')}>
          <Home size={22} />
          <span>Kart Hood Properties</span>
        </button>

        <div className="property-user-area">
          {user ? (
            <>
              <span className="property-welcome">
                Hi, <strong>{user.name}</strong>
                {user.tower && user.flatNo ? ` - Tower ${user.tower}, Flat ${user.flatNo}` : ''}
              </span>
              <button className="property-auth-btn" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <button className="property-auth-btn" onClick={() => navigate('/login')}>Login</button>
              <button className="property-auth-btn property-auth-primary" onClick={() => navigate('/register-resident')}>
                Sign Up
              </button>
            </>
          )}
        </div>
      </header>

      <main className="property-shell">
        <nav className="property-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>Properties</span>
        </nav>

        <section className="property-hero">
          <div>
            <p className="property-eyebrow">Firebase live listings</p>
            <h1>Find a home inside your community</h1>
            <p className="property-hero-copy">
              Browse properties posted by verified service providers and contact sellers directly.
            </p>
          </div>

          <div className="property-stats-panel">
            <div>
              <strong>{stats.total}</strong>
              <span>Total listings</span>
            </div>
            <div>
              <strong>{stats.available}</strong>
              <span>Available</span>
            </div>
            <div>
              <strong>{formatPrice(stats.averagePrice)}</strong>
              <span>Average price</span>
            </div>
          </div>
        </section>

        <section className="property-filter-bar">
          <div className="property-search">
            <Search size={18} />
            <input
              value={filters.query}
              onChange={(event) => updateFilter('query', event.target.value)}
              placeholder="Search title, tower, or type"
            />
          </div>

          <div className="property-filter-grid">
            <label>
              Tower
              <select value={filters.tower} onChange={(event) => updateFilter('tower', event.target.value)}>
                {filterOptions.towers.map((tower) => (
                  <option key={tower} value={tower}>{tower}</option>
                ))}
              </select>
            </label>

            <label>
              BHK
              <select value={filters.bhk} onChange={(event) => updateFilter('bhk', event.target.value)}>
                {filterOptions.bhks.map((bhk) => (
                  <option key={bhk} value={bhk}>{bhk}</option>
                ))}
              </select>
            </label>

            <label>
              Status
              <select value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
                {filterOptions.statuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="property-price-filter">
            <div>
              <SlidersHorizontal size={18} />
              <span>Max price: {formatPrice(filters.maxPrice)}</span>
            </div>
            <input
              type="range"
              min="1000000"
              max="50000000"
              step="500000"
              value={filters.maxPrice}
              onChange={(event) => updateFilter('maxPrice', Number(event.target.value))}
            />
          </div>

          <button className="property-clear-btn" onClick={clearFilters}>Clear</button>
        </section>

        {error && (
          <section className="property-alert">
            <p>{error}</p>
            <button onClick={loadProperties}>Retry</button>
          </section>
        )}

        <section className="property-results-header">
          <h2>{visibleProperties.length} matching properties</h2>
          <button onClick={loadProperties}>Refresh</button>
        </section>

        {loading ? (
          <div className="property-loading">Loading properties from Firebase...</div>
        ) : visibleProperties.length ? (
          <section className="property-list">
            {visibleProperties.map((property) => (
              <article key={property.id} className="property-card">
                <div className="property-image-wrap">
                  <img
                    src={getImageUrl(property)}
                    alt={property.title}
                    onError={(event) => {
                      event.currentTarget.src = 'https://placehold.co/640x420/E8EEF2/425466?text=Property';
                    }}
                  />
                  <button
                    className={`property-fav-btn ${favorites.includes(property.id) ? 'active' : ''}`}
                    onClick={() => toggleFavorite(property.id)}
                    aria-label="Save property"
                  >
                    <Heart size={18} fill={favorites.includes(property.id) ? 'currentColor' : 'none'} />
                  </button>
                  <span className={`property-status ${property.status.toLowerCase()}`}>{property.status}</span>
                </div>

                <div className="property-card-body">
                  <div className="property-card-title-row">
                    <h3>{property.title}</h3>
                    <strong>{formatPrice(property.salePrice)}</strong>
                  </div>

                  <p className="property-description">
                    {property.description || 'No description added yet.'}
                  </p>

                  <div className="property-facts">
                    <span><Building2 size={16} /> Tower {property.tower}</span>
                    <span><Home size={16} /> {property.bhkConfiguration}</span>
                    <span><MapPin size={16} /> {property.builtUpArea || 'N/A'} sq ft</span>
                    <span><IndianRupee size={16} /> {property.monthlyMaintenance ? `${property.monthlyMaintenance}/mo` : 'Maintenance N/A'}</span>
                  </div>

                  <div className="property-tags">
                    {[...property.interiorFeatures, ...property.buildingAmenities].slice(0, 4).map((feature) => (
                      <span key={feature}>{feature.replace(/_/g, ' ')}</span>
                    ))}
                    {[...property.interiorFeatures, ...property.buildingAmenities].length > 4 && (
                      <span>+{[...property.interiorFeatures, ...property.buildingAmenities].length - 4} more</span>
                    )}
                  </div>

                  <div className="property-card-footer">
                    <small>Added {getCreatedDate(property.createdAt)} · {property.viewCount} views</small>
                    <div>
                      <button className="property-secondary-btn" onClick={() => contactAgent(property)}>
                        <Phone size={16} />
                        Contact
                      </button>
                      <button
                        className="property-primary-btn"
                        onClick={() => navigate(`/property/${property.id}`, { state: { property } })}
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className="property-empty">
            <h2>No properties found</h2>
            <p>Try clearing filters or refresh after a service provider adds a listing.</p>
            <button onClick={clearFilters}>Clear filters</button>
          </section>
        )}
      </main>
    </div>
  );
};

export default PropertyList;
