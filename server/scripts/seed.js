require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const { generateBookingQR } = require('../services/ticketService');

const seedData = async () => {
  await connectDB();

  console.log('Clearing existing EventSphere collections...');
  await Promise.all([
    User.deleteMany({}),
    Event.deleteMany({}),
    Booking.deleteMany({}),
    Review.deleteMany({}),
  ]);

  console.log('Creating demo Admin, Organizers, and User...');
  const [admin, organizer1, organizer2, demoUser] = await User.create([
    {
      name: 'Keshvi Admin',
      email: 'admin@eventsphere.com',
      password: 'password123',
      role: 'admin',
      phone: '+91 98765 00001',
    },
    {
      name: 'Aarav Mehta',
      email: 'organizer@eventsphere.com',
      password: 'password123',
      role: 'organizer',
      organizationName: 'PulseLive Experiences',
      phone: '+91 98765 00002',
    },
    {
      name: 'Diya Patel',
      email: 'diya@eventsphere.com',
      password: 'password123',
      role: 'organizer',
      organizationName: 'Horizon Tech Collective',
      phone: '+91 98765 00003',
    },
    {
      name: 'Rohan Sharma',
      email: 'user@eventsphere.com',
      password: 'password123',
      role: 'user',
      phone: '+91 98765 00004',
    },
  ]);

  const daysFromNow = (d) => new Date(Date.now() + d * 24 * 60 * 60 * 1000);

  console.log('Creating curated events...');
  const events = await Event.create([
    {
      title: 'Aether AI & Future Stack Summit 2026',
      subtitle: 'Two days of generative AI architectures, live demos, and engineering leadership.',
      description:
        'Join 1,500+ engineers, founders, and AI researchers for deep technical keynotes, hands-on agentic coding labs, and architecture clinics. Explore production LLM pipelines, multimodal systems, and next-gen developer tooling.',
      category: 'Tech & AI',
      city: 'Bengaluru',
      venue: 'Conrad Convention Arena',
      address: '25/3 Kensington Road, Ulsoor, Bengaluru',
      startDate: daysFromNow(14),
      endDate: daysFromNow(15),
      startTime: '09:30 AM',
      endTime: '06:30 PM',
      bannerImage:
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80',
      highlights: [
        '24+ Live Technical Keynotes & Panels',
        'Hands-on Agentic AI Workshop Zone',
        'Startup Demo Alley & Investor Lounge',
        'Certificate & Digital Swag Kit Included',
      ],
      schedule: [
        { time: '09:30 AM', title: 'Opening Keynote: Beyond Chat Interfaces', speaker: 'Dr. Kavita Rao' },
        { time: '11:30 AM', title: 'Building Resilient Multi-Agent Systems', speaker: 'Vikramjit Sen' },
        { time: '02:30 PM', title: 'Live Production RAG & Latency Tuning', speaker: 'Neha Kulkarni' },
      ],
      ticketTiers: [
        {
          name: 'Explorer Pass',
          price: 1499,
          quantity: 200,
          sold: 48,
          perks: ['All Main Stage Keynotes', 'Expo Hall Access', 'Digital Certificate'],
        },
        {
          name: 'Builder Pro',
          price: 3499,
          quantity: 120,
          sold: 35,
          perks: ['Everything in Explorer', 'Hands-on AI Workshops', 'Gourmet Lunch & Coffee'],
        },
        {
          name: 'Executive VIP',
          price: 7999,
          quantity: 40,
          sold: 14,
          perks: ['Front-Row Reserved Seating', 'Speaker Dinner Access', '1-on-1 Mentorship'],
        },
      ],
      organizer: organizer2._id,
      status: 'approved',
      isFeatured: true,
      tags: ['AI', 'Full-Stack', 'Conference', 'Tech'],
      averageRating: 4.9,
      reviewCount: 2,
    },
    {
      title: 'Neon Horizon Electronic Music Festival',
      subtitle: 'Immersive 360-degree spatial audio, laser architecture, and sunset-to-midnight sets.',
      description:
        'Experience an open-air audiovisual spectacle featuring international electronic producers, kinetic light sculptures, curated culinary pop-ups, and silent-disco chill domes under the night sky.',
      category: 'Music & Arts',
      city: 'Mumbai',
      venue: 'Jio World Amphitheatre',
      address: 'Bandra Kurla Complex, Mumbai',
      startDate: daysFromNow(9),
      endDate: daysFromNow(9),
      startTime: '05:00 PM',
      endTime: '11:45 PM',
      bannerImage:
        'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1400&q=80',
      highlights: [
        '360° Spatial Sound & Kinetic Laser Rig',
        '3 Stages with 14 Curated Artists',
        'Artisan Food & Mocktail Courtyard',
      ],
      schedule: [
        { time: '05:30 PM', title: 'Golden Hour Ambient Set', speaker: 'Kayan & Collective' },
        { time: '08:00 PM', title: 'Main Stage Laser Odyssey', speaker: 'Nucleya x AudioUnit' },
        { time: '10:00 PM', title: 'Headliner Finale Set', speaker: 'Lost Stories' },
      ],
      ticketTiers: [
        {
          name: 'General Arena',
          price: 1299,
          quantity: 500,
          sold: 215,
          perks: ['Full 3-Stage Entry', 'Food Village Access'],
        },
        {
          name: 'Fanpit Front',
          price: 2999,
          quantity: 150,
          sold: 82,
          perks: ['Dedicated Stage-Front Pit', 'Express Entry Lane'],
        },
        {
          name: 'Skydeck Lounge',
          price: 6499,
          quantity: 50,
          sold: 19,
          perks: ['Elevated Panoramic Deck', 'Complimentary Refreshments', 'Backstage Photo Booth'],
        },
      ],
      organizer: organizer1._id,
      status: 'approved',
      isFeatured: true,
      tags: ['EDM', 'Live Music', 'Nightlife', 'Festival'],
      averageRating: 4.8,
      reviewCount: 1,
    },
    {
      title: 'Founders & Product Craft Conclave',
      subtitle: 'Playbooks from SaaS founders, design leaders, and venture operators.',
      description:
        'An intimate, zero-fluff summit built for product builders and early-stage founders. Learn pricing strategy, retention loops, PLG funnels, and fundraising directly from operators scaling globally from India.',
      category: 'Business',
      city: 'Ahmedabad',
      venue: 'Courtyard Grand Ballroom',
      address: 'Sindhu Bhavan Road, Bodakdev, Ahmedabad',
      startDate: daysFromNow(21),
      endDate: daysFromNow(21),
      startTime: '10:00 AM',
      endTime: '05:30 PM',
      bannerImage:
        'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1400&q=80',
      highlights: [
        'Curated Founder Speed-Networking',
        'Live Pitch Teardown Session',
        'Design Systems & Growth Masterclasses',
      ],
      schedule: [
        { time: '10:00 AM', title: 'Zero to $1M ARR Playbook', speaker: 'Siddharth Shah' },
        { time: '01:30 PM', title: 'Crafting High-Conversion Product UI', speaker: 'Meera Joshi' },
      ],
      ticketTiers: [
        {
          name: 'Standard Delegate',
          price: 999,
          quantity: 180,
          sold: 64,
          perks: ['All Sessions', 'Networking Lunch'],
        },
        {
          name: 'Founder Circle',
          price: 2499,
          quantity: 60,
          sold: 22,
          perks: ['Pitch Deck Review', 'Investor Roundtable', 'VIP Lunch'],
        },
      ],
      organizer: organizer2._id,
      status: 'approved',
      isFeatured: true,
      tags: ['Startups', 'Product', 'SaaS', 'Networking'],
      averageRating: 4.7,
      reviewCount: 1,
    },
    {
      title: 'Motion & Micro-Interaction Design Lab',
      subtitle: 'Hands-on weekend workshop on Framer Motion, GSAP, and fluid React interfaces.',
      description:
        'Transform static dashboards into tactile, responsive digital products. Bring your laptop and build scroll-linked narratives, spring physics transitions, and accessible motion systems with live mentor feedback.',
      category: 'Workshops',
      city: 'Pune',
      venue: 'Studio 42 Creative Hub',
      address: 'Koregaon Park Lane 7, Pune',
      startDate: daysFromNow(5),
      endDate: daysFromNow(5),
      startTime: '11:00 AM',
      endTime: '05:00 PM',
      bannerImage:
        'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1400&q=80',
      highlights: [
        'Small Cohort (Max 60 Seats)',
        'Live Code-Along React Starter Repo',
        'Portfolio Review & Certificate',
      ],
      schedule: [
        { time: '11:00 AM', title: 'Spring Physics & Layout Animations', speaker: 'Riya Deshmukh' },
        { time: '02:00 PM', title: 'Scroll-Linked Storytelling in React', speaker: 'Karan Malhotra' },
      ],
      ticketTiers: [
        {
          name: 'Workshop Seat',
          price: 799,
          quantity: 60,
          sold: 41,
          perks: ['5-Hour Practical Lab', 'Source Code Bundle', 'Artisan Coffee'],
        },
      ],
      organizer: organizer2._id,
      status: 'approved',
      isFeatured: false,
      tags: ['UI/UX', 'React', 'Framer Motion', 'Workshop'],
      averageRating: 4.9,
      reviewCount: 0,
    },
    {
      title: 'Heritage Lantern & Classical Fusion Night',
      subtitle: 'An enchanting evening of sitar-synth fusion, folk dance, and artisanal crafts.',
      description:
        'Celebrate cultural heritage reimagined with contemporary lighting, acoustic mastery, and community storytelling. Ideal for families, creatives, and photography enthusiasts.',
      category: 'Cultural',
      city: 'Ahmedabad',
      venue: 'Sabarmati Riverfront Amphitheatre',
      address: 'Riverfront West, Ahmedabad',
      startDate: daysFromNow(18),
      endDate: daysFromNow(18),
      startTime: '06:30 PM',
      endTime: '10:00 PM',
      bannerImage:
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80',
      highlights: [
        'Riverside Open-Air Amphitheatre',
        'Free Community Pass Available',
        'Local Artisans & Street Food Stalls',
      ],
      schedule: [
        { time: '06:30 PM', title: 'Lantern Lighting & Folk Ensemble', speaker: 'Dhwani Troupe' },
        { time: '08:15 PM', title: 'Sitar x Synth Fusion Concert', speaker: 'Pt. Anirudh & Collective' },
      ],
      ticketTiers: [
        {
          name: 'Community Free Pass',
          price: 0,
          quantity: 300,
          sold: 142,
          perks: ['Open Amphitheatre Seating', 'Cultural Bazaar Entry'],
        },
        {
          name: 'Patron Reserved',
          price: 599,
          quantity: 100,
          sold: 28,
          perks: ['Cushioned Front Rows', 'Traditional Refreshment Box'],
        },
      ],
      organizer: organizer1._id,
      status: 'approved',
      isFeatured: false,
      tags: ['Culture', 'Free', 'Music', 'Riverfront'],
      averageRating: 4.6,
      reviewCount: 0,
    },
    {
      title: 'CyberArena Esports Championship',
      subtitle: 'Valorant & EA FC regional finals with 4K arena screens and live casting.',
      description:
        'Watch the top 16 collegiate and pro-am squads battle for a ₹5,00,000 prize pool. Includes indie game showcase booths, VR racing simulators, and cosplay parade.',
      category: 'Gaming',
      city: 'Delhi NCR',
      venue: 'Indira Gandhi Indoor Arena',
      address: 'ITO, New Delhi',
      startDate: daysFromNow(27),
      endDate: daysFromNow(28),
      startTime: '12:00 PM',
      endTime: '09:00 PM',
      bannerImage:
        'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=80',
      highlights: [
        '₹5 Lakh Grand Finale Prize Pool',
        'VR & Sim-Racing Free Play Zone',
        'Meet & Greet with Top Creators',
      ],
      schedule: [
        { time: '12:30 PM', title: 'Semi-Final Bracket Clash', speaker: 'Arena Casters' },
        { time: '05:30 PM', title: 'Grand Finale Best-of-Five', speaker: 'Main Stage' },
      ],
      ticketTiers: [
        {
          name: 'Gamer Day Pass',
          price: 499,
          quantity: 400,
          sold: 176,
          perks: ['Arena Seating', 'VR Zone Access'],
        },
        {
          name: 'Pro Paddock VIP',
          price: 1799,
          quantity: 80,
          sold: 31,
          perks: ['Meet & Greet Lounge', 'Limited Edition Jersey', 'Priority Seating'],
        },
      ],
      organizer: organizer1._id,
      status: 'approved',
      isFeatured: false,
      tags: ['Esports', 'Gaming', 'Valorant', 'VR'],
      averageRating: 4.8,
      reviewCount: 0,
    },
    {
      title: 'Midnight Glow 10K & Wellness Carnival',
      subtitle: 'Illuminated city run followed by live acoustic recovery session and healthy brunch.',
      description:
        'Lace up for an electrifying glow-in-the-dark timed 5K/10K run through closed scenic avenues, complete with RFID timing chips, LED pacers, ice-bath recovery pods, and live music.',
      category: 'Sports',
      city: 'Mumbai',
      venue: 'Marine Drive Promenade',
      address: 'Nariman Point Start Line, Mumbai',
      startDate: daysFromNow(12),
      endDate: daysFromNow(12),
      startTime: '08:00 PM',
      endTime: '11:30 PM',
      bannerImage:
        'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1400&q=80',
      highlights: [
        'RFID Timing Bib & Finisher Medal',
        'LED Neon Race Kit Included',
        'Post-Run Recovery & Healthy Bar',
      ],
      schedule: [
        { time: '08:00 PM', title: 'Neon Warmup & Zumba Pulse', speaker: 'Coach Arjun' },
        { time: '08:45 PM', title: '10K & 5K Flag-Off', speaker: 'Main Arch' },
      ],
      ticketTiers: [
        {
          name: '5K Glow Run',
          price: 699,
          quantity: 350,
          sold: 112,
          perks: ['Neon Tee & Bib', 'Finisher Medal', 'Hydration & Snack Box'],
        },
        {
          name: '10K Timed Pro',
          price: 1099,
          quantity: 250,
          sold: 89,
          perks: ['RFID Timing Chip', 'Dry-Fit Tee & Medal', 'Recovery Zone'],
        },
      ],
      organizer: organizer1._id,
      status: 'pending',
      isFeatured: false,
      tags: ['Running', 'Fitness', 'Night Run'],
      averageRating: 0,
      reviewCount: 0,
    },
  ]);

  // Add wishlist item to demo user
  demoUser.wishlist = [events[0]._id, events[1]._id];
  await demoUser.save();

  // Create a sample confirmed booking with QR code for demo user
  const sampleEvent = events[0];
  const sampleTier = sampleEvent.ticketTiers[1];
  const bookingCode = 'ES-DEMO01';
  const { qrCodeDataUrl, qrPayload } = await generateBookingQR({
    bookingCode,
    eventId: sampleEvent._id,
    userId: demoUser._id,
    tierName: sampleTier.name,
    quantity: 2,
  });

  await Booking.create({
    bookingCode,
    user: demoUser._id,
    event: sampleEvent._id,
    tierId: sampleTier._id,
    tierName: sampleTier.name,
    quantity: 2,
    unitPrice: sampleTier.price,
    totalAmount: sampleTier.price * 2,
    paymentStatus: 'paid',
    paymentMethod: 'demo_card',
    paymentId: 'pay_demo_991827',
    orderId: 'ord_demo_882716',
    qrCodeDataUrl,
    qrPayload,
    attendeeName: demoUser.name,
    attendeeEmail: demoUser.email,
    attendeePhone: demoUser.phone,
    status: 'confirmed',
  });

  // Add sample reviews
  await Review.create([
    {
      event: events[0]._id,
      user: demoUser._id,
      rating: 5,
      comment: 'Last year edition was phenomenal — super practical AI talks and seamless QR check-in.',
    },
    {
      event: events[1]._id,
      user: demoUser._id,
      rating: 5,
      comment: 'Best sound engineering and light production in Mumbai!',
    },
  ]);

  console.log('Seed completed successfully!');
  console.log('Demo Accounts (password: password123):');
  console.log('  Admin:     admin@eventsphere.com');
  console.log('  Organizer: organizer@eventsphere.com');
  console.log('  User:      user@eventsphere.com');
  await mongoose.disconnect();
};

seedData().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
