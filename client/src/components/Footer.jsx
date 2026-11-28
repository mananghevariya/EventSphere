import { Link } from 'react-router-dom';
import { QrCode, CreditCard, ShieldCheck } from 'lucide-react';
import { MosaicSeam } from './ScrollReveal';

export default function Footer() {
  return (
    <footer className="mt-20">
      <MosaicSeam topColor="#f6f4f2" bottomColor="#0e0805" accent="#d4a55b" />
      <div className="bg-[#0e0805] text-[#f4e9d2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <h3 className="font-editorial-sc font-bold text-3xl text-[#f2d9a1] tracking-tight">EVENTSPHERE</h3>
            <p className="text-sm text-[#baa98c] max-w-md leading-relaxed">
              Editorial live event discovery, multi-tier ticketing, and seamless gate check-in crafted for conferences,
              festivals, and unforgettable gatherings.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1 text-xs text-[#f2d9a1]">
              <span className="inline-flex items-center gap-1.5 bg-[#1a100a] border border-[#f2d9a1]/20 px-3.5 py-1.5 rounded-full">
                <QrCode className="w-3.5 h-3.5 text-[#d4a55b]" /> Live Camera QR
              </span>
              <span className="inline-flex items-center gap-1.5 bg-[#1a100a] border border-[#f2d9a1]/20 px-3.5 py-1.5 rounded-full">
                <CreditCard className="w-3.5 h-3.5 text-[#d4a55b]" /> Razorpay Enabled
              </span>
              <span className="inline-flex items-center gap-1.5 bg-[#1a100a] border border-[#f2d9a1]/20 px-3.5 py-1.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-[#d4a55b]" /> PDF Boarding Pass
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-editorial-sc font-bold text-[#d4a55b] text-xs uppercase tracking-[0.2em]">Explore</h4>
            <ul className="space-y-2 text-sm text-[#baa98c]">
              <li><Link to="/events" className="hover:text-[#f2d9a1] transition-colors">All Experiences</Link></li>
              <li><Link to="/my-tickets" className="hover:text-[#f2d9a1] transition-colors">My QR Tickets</Link></li>
              <li><Link to="/organizer" className="hover:text-[#f2d9a1] transition-colors">Organizer Studio</Link></li>
              <li><Link to="/admin" className="hover:text-[#f2d9a1] transition-colors">Admin Console</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-editorial-sc font-bold text-[#d4a55b] text-xs uppercase tracking-[0.2em]">
              Season Cities
            </h4>
            <ul className="space-y-2 text-sm text-[#baa98c]">
              <li><Link to="/events?city=Bengaluru" className="hover:text-[#f2d9a1] transition-colors">Bengaluru</Link></li>
              <li><Link to="/events?city=Mumbai" className="hover:text-[#f2d9a1] transition-colors">Mumbai</Link></li>
              <li><Link to="/events?city=Ahmedabad" className="hover:text-[#f2d9a1] transition-colors">Ahmedabad</Link></li>
              <li><Link to="/events?city=Pune" className="hover:text-[#f2d9a1] transition-colors">Pune</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#f2d9a1]/15 py-5 text-center text-xs text-[#8e7b5e] uppercase tracking-[0.18em]">
          © {new Date().getFullYear()} EventSphere · Shine · Book · Experience Live
        </div>
      </div>
    </footer>
  );
}
