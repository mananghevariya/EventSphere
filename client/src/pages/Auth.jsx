import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Building2, ArrowRight, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { normalizeIndianPhone, validateEmail, validateIndianPhone, validatePassword } from '../utils/validation';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const [isRegister, setIsRegister] = useState(searchParams.get('mode') === 'register');
  const [role, setRole] = useState('user');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'organizer') navigate('/organizer');
      else navigate('/events');
    }
  }, [user, navigate]);

  const validateForm = () => {
    const nextErrors = {};
    if (isRegister && name.trim().length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters';
    }
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;

    const passErr = validatePassword(password, { isRegister });
    if (passErr) nextErrors.password = passErr;

    if (isRegister) {
      const phoneErr = validateIndianPhone(phone, { required: true });
      if (phoneErr) nextErrors.phone = phoneErr;
      if (role === 'organizer' && organizationName.trim().length < 2) {
        nextErrors.organizationName = 'Organization name must be at least 2 characters';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (isRegister) {
        const formattedPhone = `+91 ${normalizeIndianPhone(phone)}`;
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          phone: formattedPhone,
          organizationName: organizationName.trim(),
        });
      } else {
        await login(email.trim(), password);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#f6f4f2] min-h-screen pt-28 pb-16 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 1, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-white border border-[#232323]/15 overflow-hidden shadow-xl"
      >
        {/* Left Espresso & Champagne Gold Panel */}
        <div className="lg:col-span-5 p-8 bg-[#0e0805] text-[#f4e9d2] flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1b110b] text-[#f2d9a1] text-xs font-bold border border-[#d4a55b]/40">
              EventSphere Access
            </span>
            <h1 className="font-editorial font-bold text-3xl text-[#f4e9d2] leading-tight">
              {isRegister ? 'Join the Season.' : 'Welcome Back.'}
            </h1>
            <p className="text-sm text-[#baa98c] leading-relaxed">
              Sign in as an Attendee to book QR passes, as an Organizer to host events & scan tickets, or as an Admin
              to govern the platform.
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#f2d9a1]/15">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#d4a55b] font-bold">Why EventSphere</p>
            <ul className="space-y-2 text-xs text-[#baa98c]">
              <li>• Instant QR boarding passes & PDF downloads</li>
              <li>• Verified Razorpay checkout & free community passes</li>
              <li>• Live camera QR check-in for organizers</li>
            </ul>
          </div>
        </div>

        {/* Right Daylight Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 text-[#232323]">
          <div className="flex gap-2 p-1 rounded-full bg-[#f6f4f2] border border-[#232323]/12 mb-6">
            <button
              type="button"
              onClick={() => {
                setIsRegister(false);
                setErrors({});
              }}
              className={`flex-1 py-2 rounded-full text-sm font-bold transition-all cursor-pointer ${
                !isRegister ? 'bg-[#232323] text-white' : 'text-[#232323]/70'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegister(true);
                setErrors({});
              }}
              className={`flex-1 py-2 rounded-full text-sm font-bold transition-all cursor-pointer ${
                isRegister ? 'bg-[#232323] text-white' : 'text-[#232323]/70'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {isRegister && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'user', label: 'Attendee' },
                    { value: 'organizer', label: 'Event Organizer' },
                  ].map((opt) => (
                    <button
                      type="button"
                      key={opt.value}
                      onClick={() => setRole(opt.value)}
                      className={`py-2.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                        role === opt.value
                          ? 'bg-[#da352b] border-[#da352b] text-white'
                          : 'bg-[#f6f4f2] border-[#232323]/12 text-[#232323]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#232323]/45 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setErrors((prev) => ({ ...prev, name: '' }));
                      }}
                      placeholder="Full Name *"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl bg-[#f6f4f2] border text-sm text-[#232323] focus:outline-none ${
                        errors.name ? 'border-[#da352b]' : 'border-[#232323]/15 focus:border-[#da352b]'
                      }`}
                    />
                  </div>
                  {errors.name && <p className="text-xs text-[#da352b] font-semibold mt-1">{errors.name}</p>}
                </div>

                {role === 'organizer' && (
                  <div>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-[#232323]/45 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        value={organizationName}
                        onChange={(e) => {
                          setOrganizationName(e.target.value);
                          setErrors((prev) => ({ ...prev, organizationName: '' }));
                        }}
                        placeholder="Organization / Brand Name *"
                        className={`w-full pl-10 pr-4 py-3 rounded-xl bg-[#f6f4f2] border text-sm text-[#232323] focus:outline-none ${
                          errors.organizationName ? 'border-[#da352b]' : 'border-[#232323]/15 focus:border-[#da352b]'
                        }`}
                      />
                    </div>
                    {errors.organizationName && (
                      <p className="text-xs text-[#da352b] font-semibold mt-1">{errors.organizationName}</p>
                    )}
                  </div>
                )}

                <div>
                  <div className="flex items-center rounded-xl bg-[#f6f4f2] border overflow-hidden focus-within:border-[#da352b] border-[#232323]/15">
                    <span className="px-3.5 py-3 text-xs font-bold text-[#232323] bg-[#e5d9bf]/70 border-r border-[#232323]/12">
                      +91
                    </span>
                    <input
                      type="tel"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setPhone(digits);
                        setErrors((prev) => ({ ...prev, phone: '' }));
                      }}
                      placeholder="10-digit Indian Mobile Number *"
                      className="w-full px-3.5 py-3 bg-transparent text-sm text-[#232323] focus:outline-none"
                    />
                  </div>
                  {errors.phone && <p className="text-xs text-[#da352b] font-semibold mt-1">{errors.phone}</p>}
                </div>
              </>
            )}

            <div>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#232323]/45 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  placeholder="Email Address *"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl bg-[#f6f4f2] border text-sm text-[#232323] focus:outline-none ${
                    errors.email ? 'border-[#da352b]' : 'border-[#232323]/15 focus:border-[#da352b]'
                  }`}
                />
              </div>
              {errors.email && <p className="text-xs text-[#da352b] font-semibold mt-1">{errors.email}</p>}
            </div>

            <div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#232323]/45 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder={isRegister ? 'Password (min 6 chars, letter + number) *' : 'Password *'}
                  className={`w-full pl-10 pr-11 py-3 rounded-xl bg-[#f6f4f2] border text-sm text-[#232323] focus:outline-none ${
                    errors.password ? 'border-[#da352b]' : 'border-[#232323]/15 focus:border-[#da352b]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 p-1 text-[#232323]/60 hover:text-[#da352b] cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-[#da352b] font-semibold mt-1">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-full bg-[#232323] hover:bg-[#da352b] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {submitting ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
