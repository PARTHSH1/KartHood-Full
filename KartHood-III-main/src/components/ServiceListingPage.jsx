import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, Heart, Home, MapPin, Phone, Search, Star, Store } from 'lucide-react';
import './ServiceListingPage.css';

const getCurrentUser = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) return null;

    return {
      name: user.name || user.username || user.email,
      tower: user.tower,
      flatNo: user.flatNo || user.flatNumber
    };
  } catch {
    return null;
  }
};

const statusLabel = (status) => status || 'Open';

const ServiceListingPage = ({ title, eyebrow, description, heroImage, items, categoryLabel }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');
  const [favorites, setFavorites] = useState([]);
  const [user, setUser] = useState(getCurrentUser());

  const typeOptions = useMemo(() => {
    const values = items.map((item) => item.type || item.cuisine || item.speciality).filter(Boolean);
    return ['All', ...new Set(values)];
  }, [items]);

  const visibleItems = useMemo(() => {
    const search = query.trim().toLowerCase();

    return items.filter((item) => {
      const matchesQuery = !search ||
        item.name.toLowerCase().includes(search) ||
        item.desc.toLowerCase().includes(search) ||
        (item.speciality || '').toLowerCase().includes(search) ||
        (item.address || '').toLowerCase().includes(search);
      const matchesStatus = status === 'All' || statusLabel(item.status) === status;
      const itemType = item.type || item.cuisine || item.speciality;
      const matchesType = type === 'All' || itemType === type;

      return matchesQuery && matchesStatus && matchesType;
    });
  }, [items, query, status, type]);

  const stats = useMemo(() => ({
    total: items.length,
    open: items.filter((item) => statusLabel(item.status) === 'Open').length,
    rating: items.length
      ? (items.reduce((sum, item) => sum + Number(item.rating || 0), 0) / items.length).toFixed(1)
      : '0.0'
  }), [items]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('jwt');
    localStorage.removeItem('user');
    localStorage.removeItem('userType');
    setUser(null);
    navigate('/');
  };

  const toggleFavorite = (id) => {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((itemId) => itemId !== id)
        : [...current, id]
    );
  };

  const callService = (phone) => {
    if (!phone) {
      alert('Contact information is not available.');
      return;
    }
    window.open(`tel:${phone}`, '_self');
  };

  return (
    <div className="service-listing-page">
      <header className="service-topbar">
        <button className="service-brand" onClick={() => navigate('/')}>
          <Home size={22} />
          <span>Kart Hood Services</span>
        </button>

        <div className="service-user-area">
          {user ? (
            <>
              <span className="service-welcome">
                Hi, <strong>{user.name}</strong>
                {user.tower && user.flatNo ? ` - Tower ${user.tower}, Flat ${user.flatNo}` : ''}
              </span>
              <button className="service-auth-btn" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <button className="service-auth-btn" onClick={() => navigate('/login')}>Login</button>
              <button className="service-auth-btn service-auth-primary" onClick={() => navigate('/register-resident')}>
                Sign Up
              </button>
            </>
          )}
        </div>
      </header>

      <main className="service-shell">
        <nav className="service-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/services">Services</Link>
          <span>/</span>
          <span>{title}</span>
        </nav>

        <section className="service-hero">
          <div>
            <p className="service-eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
            <p className="service-hero-copy">{description}</p>
          </div>

          <div className="service-hero-media">
            <img src={heroImage} alt={title} />
          </div>

          <div className="service-stats-panel">
            <div>
              <strong>{stats.total}</strong>
              <span>{categoryLabel}</span>
            </div>
            <div>
              <strong>{stats.open}</strong>
              <span>Open now</span>
            </div>
            <div>
              <strong>{stats.rating}</strong>
              <span>Avg rating</span>
            </div>
          </div>
        </section>

        <section className="service-filter-bar">
          <div className="service-search">
            <Search size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${title.toLowerCase()}, tower, service`}
            />
          </div>

          <label>
            Status
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option>All</option>
              <option>Open</option>
              <option>Closed</option>
            </select>
          </label>

          <label>
            Type
            <select value={type} onChange={(event) => setType(event.target.value)}>
              {typeOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>

          <button
            className="service-clear-btn"
            onClick={() => {
              setQuery('');
              setStatus('All');
              setType('All');
            }}
          >
            Clear
          </button>
        </section>

        <section className="service-results-header">
          <h2>{visibleItems.length} matching {title.toLowerCase()}</h2>
        </section>

        {visibleItems.length ? (
          <section className="service-grid">
            {visibleItems.map((item) => (
              <article key={item.id} className="service-card">
                <div className="service-image-wrap">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(event) => {
                      event.currentTarget.src = 'https://placehold.co/640x420/E8EEF2/425466?text=Service';
                    }}
                  />
                  <button
                    className={`service-fav-btn ${favorites.includes(item.id) ? 'active' : ''}`}
                    onClick={() => toggleFavorite(item.id)}
                    aria-label="Save service"
                  >
                    <Heart size={18} fill={favorites.includes(item.id) ? 'currentColor' : 'none'} />
                  </button>
                  {item.offer && <span className="service-offer">{item.offer}</span>}
                  <span className={`service-status ${statusLabel(item.status).toLowerCase()}`}>
                    {statusLabel(item.status)}
                  </span>
                </div>

                <div className="service-card-body">
                  <div className="service-title-row">
                    <h3>{item.name}</h3>
                    <span><Star size={15} fill="currentColor" /> {item.rating}</span>
                  </div>

                  <p className="service-desc">{item.desc}</p>

                  <div className="service-facts">
                    <span><Store size={16} /> {item.speciality || item.type || item.cuisine}</span>
                    <span><Clock size={16} /> {item.hours || item.deliveryTime || 'Today'}</span>
                    <span><MapPin size={16} /> {item.address || 'Inside community'}</span>
                  </div>

                  <div className="service-tags">
                    {(item.tags || []).slice(0, 4).map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>

                  <div className="service-card-footer">
                    <small>{item.priceRange || 'Contact for pricing'}</small>
                    <button
                      className="service-primary-btn"
                      disabled={statusLabel(item.status) === 'Closed'}
                      onClick={() => callService(item.phone)}
                    >
                      <Phone size={16} />
                      Call
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className="service-empty">
            <h2>No services found</h2>
            <p>Try changing your search or clearing the filters.</p>
          </section>
        )}
      </main>
    </div>
  );
};

export default ServiceListingPage;
