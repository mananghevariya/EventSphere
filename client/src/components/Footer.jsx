import { Link } from 'react-router-dom';
import { QrCode, CreditCard, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-14 pb-24 lg:pb-6 px-4 sm:px-7">
      <div className="glass-card rounded-[28px] p-6 sm:p-10 space-y-8 text-[#171411]">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#171411] text-white flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M4 18L12 5l8 13" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="12" cy="14" r="2.2" fill="#f07446" stroke="none" />
                </svg>
              </div>
              <h3 className="font-semibold text-xl tracking-[-0.03em] text-[#171411]">EventSphere</h3>
            </div>
            <p className="text-sm text-[#5d554d] max-w-md leading-relaxed">
              Live event discovery, multi-tier ticketing, and seamless camera gate check-in crafted with frosted clarity.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs font-medium text-[#2f2a25]">
              <span className="inline-flex items-center gap-1.5 glass-subrow px-3.5 py-1.5 rounded-full">
                <QrCode className="w-3.5 h-3.5 text-[#d9582b]" /> Live Camera QR
              </span>
              <span className="inline-flex items-center gap-1.5 glass-subrow px-3.5 py-1.5 rounded-full">
                <CreditCard className="w-3.5 h-3.5 text-[#a8670c]" /> Razorpay Enabled
              </span>
              <span className="inline-flex items-center gap-1.5 glass-subrow px-3.5 py-1.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-[#16895a]" /> PDF Boarding Pass
              </span>
            </div>
          </div>

          <div className="col-span-1 space-y-3">
            <h4 className="font-semibold text-[#5d554d] text-xs uppercase tracking-[0.16em]">Explore</h4>
            <ul className="space-y-2 text-sm text-[#2f2a25]">
              <li><Link to="/events" className="hover:text-[#d9582b] transition-colors">All Experiences</Link></li>
              <li><Link to="/my-tickets" className="hover:text-[#d9582b] transition-colors">My QR Tickets</Link></li>
              <li><Link to="/organizer" className="hover:text-[#d9582b] transition-colors">Organizer Studio</Link></li>
              <li><Link to="/admin" className="hover:text-[#d9582b] transition-colors">Admin Console</Link></li>
            </ul>
          </div>

          <div className="col-span-1 space-y-3">
            <h4 className="font-semibold text-[#5d554d] text-xs uppercase tracking-[0.16em]">Season Cities</h4>
            <ul className="space-y-2 text-sm text-[#2f2a25]">
              <li><Link to="/events?city=Bengaluru" className="hover:text-[#d9582b] transition-colors">Bengaluru</Link></li>
              <li><Link to="/events?city=Mumbai" className="hover:text-[#d9582b] transition-colors">Mumbai</Link></li>
              <li><Link to="/events?city=Ahmedabad" className="hover:text-[#d9582b] transition-colors">Ahmedabad</Link></li>
              <li><Link to="/events?city=Pune" className="hover:text-[#d9582b] transition-colors">Pune</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-5 border-t border-[#281e14]/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5d554d]">
          <span>© {new Date().getFullYear()} EventSphere · Shine · Book · Experience Live</span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 font-medium text-[#16895a]">
              <span className="w-2 h-2 rounded-full bg-[#16895a] animate-pulse" />
              All systems operational
            </span>
            <span className="text-[#8a8279]">·</span>
            <span className="font-mono text-[#8a8279]">v4.2 Glass</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
