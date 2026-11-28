import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import api from '../utils/api';
import EventCard from '../components/EventCard';
import { ScrollReveal } from '../components/ScrollReveal';

const CATEGORIES = ['All', 'Tech & AI', 'Music & Arts', 'Business', 'Workshops', 'Sports', 'Cultural', 'Gaming'];

export default function Events() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [city, setCity] = useState(searchParams.get('city') || 'All');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('upcoming');

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);
      if (city !== 'All') params.set('city', city);
      if (maxPrice !== '') params.set('maxPrice', maxPrice);
      if (sort) params.set('sort', sort);

      const { data } = await api.get(`/events?${params.toString()}`);
      setEvents(data.events || []);
      setCities(data.cities || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents();
    }, 200);
    return () => clearTimeout(timer);
  }, [search, category, city, maxPrice, sort]);

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setCity('All');
    setMaxPrice('');
    setSort('upcoming');
    setSearchParams({});
  };

  return (
    <div className="bg-[#f6f4f2] min-h-screen pt-28 pb-16 text-[#232323]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <ScrollReveal>
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#da352b]">
              Event Discovery
            </span>
            <h1 className="font-editorial font-bold text-4xl sm:text-5xl text-[#232323]">
              Explore Live <span className="italic text-[#da352b]">Experiences</span>
            </h1>
            <p className="text-[#232323]/70 text-sm sm:text-base max-w-2xl">
              Search by keyword, filter by city or category, and book verified seats instantly.
            </p>
          </div>
        </ScrollReveal>

        {/* Filter Bar */}
        <div className="bg-white rounded-3xl p-5 space-y-4 border border-[#232323]/12 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#f6f4f2] border border-[#232323]/12">
              <Search className="w-4 h-4 text-[#da352b] shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events, venues, or tags..."
                className="w-full bg-transparent text-sm text-[#232323] placeholder:text-[#232323]/45 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-2.5 rounded-full bg-[#f6f4f2] border border-[#232323]/12 text-sm text-[#232323] focus:outline-none"
              >
                <option value="All">All Cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-4 py-2.5 rounded-full bg-[#f6f4f2] border border-[#232323]/12 text-sm text-[#232323] focus:outline-none"
              >
                <option value="">Any Budget</option>
                <option value="0">Free Only</option>
                <option value="999">Under ₹999</option>
                <option value="2000">Under ₹2,000</option>
                <option value="5000">Under ₹5,000</option>
              </select>
            </div>

            <div className="md:col-span-3 flex gap-2">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-full bg-[#f6f4f2] border border-[#232323]/12 text-sm text-[#232323] focus:outline-none"
              >
                <option value="upcoming">Soonest First</option>
                <option value="popular">Most Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Recently Added</option>
              </select>
              {(search || category !== 'All' || city !== 'All' || maxPrice !== '') && (
                <button
                  onClick={clearFilters}
                  className="px-3.5 rounded-full bg-[#232323] text-white cursor-pointer"
                  title="Clear filters"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <SlidersHorizontal className="w-4 h-4 text-[#232323]/55 shrink-0 mr-1" />
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  category === cat
                    ? 'bg-[#da352b] text-white shadow-sm'
                    : 'bg-[#f6f4f2] text-[#232323]/80 hover:bg-[#232323] hover:text-white border border-[#232323]/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-96 rounded-2xl bg-[#e5d9bf]/60 animate-pulse" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white border border-[#232323]/12 rounded-3xl p-14 text-center space-y-3">
            <h3 className="font-editorial font-bold text-2xl text-[#232323]">No matching events found</h3>
            <p className="text-sm text-[#232323]/70">Try adjusting your search keyword, city, or budget filter.</p>
            <button
              onClick={clearFilters}
              className="mt-2 px-6 py-2.5 rounded-full bg-[#232323] hover:bg-[#da352b] text-white font-bold text-sm cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, idx) => (
              <EventCard key={event._id} event={event} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
