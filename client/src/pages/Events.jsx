import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import api from '../utils/api';
import EventCard from '../components/EventCard';
import { ScrollReveal } from '../components/ScrollReveal';
import GlassSelect from '../components/GlassSelect';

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
    <div className="pt-6 pb-16 px-4 sm:px-7 text-[#171411]">
      <div className="max-w-7xl mx-auto space-y-8">
        <ScrollReveal>
          <div className="space-y-2 pt-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ff9f78]">
              Event Discovery
            </span>
            <h1 className="font-semibold text-3xl sm:text-5xl tracking-[-0.035em] text-white">
              Explore Live Experiences
            </h1>
            <p className="text-white/75 text-sm sm:text-base max-w-2xl">
              Search by keyword, filter by city or budget, and reserve verified seats instantly.
            </p>
          </div>
        </ScrollReveal>

        {/* Glass Filter Bar (relative z-30 keeps dropdown menus above result cards) */}
        <div className="relative z-30 glass-card rounded-[28px] p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="sm:col-span-2 lg:col-span-5 flex items-center gap-2.5 px-4 py-2.5 rounded-full glass-input">
              <Search className="w-4 h-4 text-[#d9582b] shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events, venues, or tags..."
                className="w-full bg-transparent text-sm text-[#171411] placeholder:text-[#8a8279] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-1 lg:col-span-2">
              <GlassSelect
                pill
                value={city}
                onChange={setCity}
                options={[
                  { value: 'All', label: 'All Cities' },
                  ...cities.map((c) => ({ value: c, label: c })),
                ]}
                placeholder="All Cities"
              />
            </div>

            <div className="sm:col-span-1 lg:col-span-2">
              <GlassSelect
                pill
                value={maxPrice}
                onChange={setMaxPrice}
                options={[
                  { value: '', label: 'Any Budget' },
                  { value: '0', label: 'Free Only' },
                  { value: '999', label: 'Under ₹999' },
                  { value: '2000', label: 'Under ₹2,000' },
                  { value: '5000', label: 'Under ₹5,000' },
                ]}
                placeholder="Any Budget"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <GlassSelect
                  pill
                  align="right"
                  value={sort}
                  onChange={setSort}
                  options={[
                    { value: 'upcoming', label: 'Soonest First' },
                    { value: 'popular', label: 'Most Popular' },
                    { value: 'price_asc', label: 'Price: Low to High' },
                    { value: 'price_desc', label: 'Price: High to Low' },
                    { value: 'newest', label: 'Recently Added' },
                  ]}
                  placeholder="Sort by"
                />
              </div>
              {(search || category !== 'All' || city !== 'All' || maxPrice !== '') && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-[42px] w-[42px] flex items-center justify-center rounded-full bg-[#171411] hover:bg-[#cf3f3a] text-white cursor-pointer transition-colors shrink-0 focus:outline-none"
                  title="Clear filters"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Category Pills — Obsidian Espresso active pill matches clean light glass cards */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <SlidersHorizontal className="w-4 h-4 text-[#5d554d] shrink-0 mr-1" />
            {CATEGORIES.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer focus:outline-none ${
                  category === cat
                    ? 'bg-[#171411] text-white shadow-md'
                    : 'glass-subrow text-[#2f2a25] hover:bg-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-96 rounded-[26px] glass-card animate-pulse" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="glass-card rounded-[28px] p-14 text-center space-y-3">
            <h3 className="font-semibold text-2xl text-[#171411]">No matching events found</h3>
            <p className="text-sm text-[#5d554d]">Try adjusting your search keyword, city, or budget filter.</p>
            <button
              onClick={clearFilters}
              className="mt-2 px-6 py-2.5 rounded-full bg-[#171411] hover:bg-[#d9582b] text-white font-semibold text-sm cursor-pointer transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, idx) => (
              <EventCard key={event._id} event={event} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
