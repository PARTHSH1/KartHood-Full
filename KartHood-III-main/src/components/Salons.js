import React from 'react';
import ServiceListingPage from './ServiceListingPage';

const salons = [
  {
    id: 'salon-1',
    name: 'Style Studio',
    rating: 4.3,
    desc: 'Unisex salon with expert stylists for haircuts, grooming, and styling.',
    status: 'Open',
    image: '/images/salon1.jpeg',
    type: 'Unisex Salon',
    speciality: 'Hair styling and grooming',
    hours: '10:00 AM - 8:00 PM',
    phone: '9876543211',
    address: 'Shop 4, Tower A',
    priceRange: 'Rs 250-1200',
    tags: ['Haircut', 'Beard', 'Styling', 'Color']
  },
  {
    id: 'salon-2',
    name: 'Glam & Glow',
    rating: 4.6,
    desc: 'Beauty and grooming services with premium products and trained staff.',
    status: 'Closed',
    image: '/images/salon2.jpeg',
    type: 'Premium Salon',
    speciality: 'Beauty and grooming',
    hours: '11:00 AM - 7:00 PM',
    phone: '9876543213',
    address: 'Clubhouse Market',
    priceRange: 'Rs 400-1800',
    tags: ['Facial', 'Hair spa', 'Makeup', 'Threading']
  },
  {
    id: 'salon-3',
    name: 'Hair & There',
    rating: 4.1,
    desc: 'Quick, reliable cuts and beard trims for daily grooming needs.',
    status: 'Open',
    image: '/images/salon3.jpeg',
    type: 'Barber Studio',
    speciality: 'Cuts and beard trims',
    hours: '9:30 AM - 9:00 PM',
    phone: '9876543216',
    address: 'Shop 11, Tower B',
    priceRange: 'Rs 150-700',
    tags: ['Men grooming', 'Kids cut', 'Shave', 'Trim']
  },
  {
    id: 'salon-4',
    name: 'The Cut Studio',
    rating: 4.5,
    desc: 'A modern salon experience for family grooming and special occasions.',
    status: 'Open',
    image: '/images/salon4.jpeg',
    type: 'Family Salon',
    speciality: 'Family grooming',
    hours: '10:30 AM - 8:30 PM',
    phone: '9876543217',
    address: 'Retail Lane, Tower C',
    priceRange: 'Rs 300-1500',
    tags: ['Haircut', 'Blow dry', 'Cleanup', 'Packages']
  }
];

const SalonList = () => (
  <ServiceListingPage
    title="Salons"
    eyebrow="Community grooming"
    description="Book or call trusted salons inside your society for haircuts, grooming, styling, and beauty care."
    heroImage="/images/unisexsalon.jpg"
    items={salons}
    categoryLabel="Salons"
  />
);

export default SalonList;
