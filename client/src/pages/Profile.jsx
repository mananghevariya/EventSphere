import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { User, Phone, Building2, Lock, Save, ShieldCheck, Eye, EyeOff, Mail, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { normalizeIndianPhone, validateIndianPhone, validatePassword } from '../utils/validation';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const location = useLocation();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(normalizeIndianPhone(user?.phone || ''));
  const [organizationName, setOrganizationName] = useState(user?.organizationName || '');
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwErrors, setPwErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);
  const [sendingResetLink, setSendingResetLink] = useState(false);
  const [resetLinkStatus, setResetLinkStatus] = useState(null);

  useEffect(() => {
    if (location.hash === '#security') {
      document.getElementById('security')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [location.hash]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const errs = {};
    if (name.trim().length < 2) errs.name = 'Full name must be at least 2 characters';
    const phoneErr = validateIndianPhone(phone, { required: true });
    if (phoneErr) errs.phone = phoneErr;
    if (user?.role === 'organizer' && organizationName.trim().length < 2) {
      errs.organizationName = 'Organization name must be at least 2 characters';
    }
    setProfileErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSavingProfile(true);
    try {
      await api.put('/auth/profile', {
        name: name.trim(),
        phone: `+91 ${normalizeIndianPhone(phone)}`,
        organizationName: organizationName.trim(),
      });
      await refreshUser();
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!currentPassword) errs.currentPassword = 'Current password is required';
    const newPwErr = validatePassword(newPassword, { isRegister: true });
    if (newPwErr) errs.newPassword = newPwErr;
    setPwErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSavingPassword(true);
    try {
      await api.put('/auth/password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Password changed successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSendResetLink = async () => {
    if (!user?.email) return;
    setSendingResetLink(true);
    setResetLinkStatus(null);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: user.email });
      setResetLinkStatus({ type: 'success', text: data.message });
      toast.success(data.message);
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not send reset email';
      setResetLinkStatus({ type: 'error', text: msg });
      toast.error(msg);
    } finally {
      setSendingResetLink(false);
    }
  };

  return (
    <div className="pt-6 pb-20 px-4 sm:px-7 text-[#171411]">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#ff9f78] font-semibold">Account Settings</p>
          <h1 className="font-semibold text-3xl sm:text-4xl tracking-[-0.03em] text-white mt-1">
            Profile & Security
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form onSubmit={handleSaveProfile} noValidate className="glass-card rounded-[26px] p-6 space-y-4">
            <h2 className="font-semibold text-lg text-[#171411] flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#d9582b]/15 text-[#d9582b] flex items-center justify-center">
                <User className="w-4 h-4" />
              </span>
              Personal Information
            </h2>

            <div>
              <label className="text-xs font-semibold text-[#5d554d] block mb-1">Full Name *</label>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setProfileErrors((p) => ({ ...p, name: '' }));
                }}
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
              />
              {profileErrors.name && <p className="text-xs text-[#cf3f3a] font-semibold mt-1">{profileErrors.name}</p>}
            </div>

            <div>
              <label className="text-xs font-semibold text-[#5d554d] block mb-1">Email (read-only)</label>
              <input
                disabled
                value={user?.email || ''}
                className="w-full px-4 py-2.5 rounded-xl glass-subrow text-sm text-[#8a8279]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#5d554d] block mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-[#d9582b]" /> Indian Mobile Number *
              </label>
              <div className="flex items-center rounded-xl glass-input overflow-hidden">
                <span className="px-3 py-2.5 text-xs font-bold text-[#171411] bg-[#281e14]/7 border-r border-[#281e14]/10">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                    setProfileErrors((p) => ({ ...p, phone: '' }));
                  }}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2.5 bg-transparent text-sm text-[#171411] focus:outline-none tabular-nums"
                />
              </div>
              {profileErrors.phone && (
                <p className="text-xs text-[#cf3f3a] font-semibold mt-1">{profileErrors.phone}</p>
              )}
            </div>

            {user?.role === 'organizer' && (
              <div>
                <label className="text-xs font-semibold text-[#5d554d] block mb-1 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-[#d9582b]" /> Organization Name *
                </label>
                <input
                  value={organizationName}
                  onChange={(e) => {
                    setOrganizationName(e.target.value);
                    setProfileErrors((p) => ({ ...p, organizationName: '' }));
                  }}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                />
                {profileErrors.organizationName && (
                  <p className="text-xs text-[#cf3f3a] font-semibold mt-1">{profileErrors.organizationName}</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full py-3 rounded-full bg-[#171411] hover:bg-[#d9582b] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
            >
              <Save className="w-4 h-4" />
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>

          <form id="security" onSubmit={handlePasswordChange} noValidate className="glass-card rounded-[26px] p-6 space-y-4">
            <h2 className="font-semibold text-lg text-[#171411] flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#a8670c]/15 text-[#a8670c] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </span>
              Change & Reset Password
            </h2>

            <div>
              <label className="text-xs font-semibold text-[#5d554d] block mb-1 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-[#d9582b]" /> Current Password *
              </label>
              <div className="relative">
                <input
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    setPwErrors((p) => ({ ...p, currentPassword: '' }));
                  }}
                  className="w-full pl-4 pr-10 py-2.5 rounded-xl glass-input text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((p) => !p)}
                  className="absolute right-3 top-2.5 text-[#5d554d] hover:text-[#d9582b] cursor-pointer"
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {pwErrors.currentPassword && (
                <p className="text-xs text-[#cf3f3a] font-semibold mt-1">{pwErrors.currentPassword}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-[#5d554d] block mb-1 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-[#d9582b]" /> New Password (min 6 chars, letter + number) *
              </label>
              <div className="relative">
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setPwErrors((p) => ({ ...p, newPassword: '' }));
                  }}
                  className="w-full pl-4 pr-10 py-2.5 rounded-xl glass-input text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((p) => !p)}
                  className="absolute right-3 top-2.5 text-[#5d554d] hover:text-[#d9582b] cursor-pointer"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {pwErrors.newPassword && (
                <p className="text-xs text-[#cf3f3a] font-semibold mt-1">{pwErrors.newPassword}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="w-full py-3 rounded-full bg-[#171411] hover:bg-[#d9582b] text-white font-semibold text-sm cursor-pointer transition-colors shadow-sm"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>

            <div className="pt-4 border-t border-[#281e14]/10 space-y-2.5">
              <p className="text-xs text-[#5d554d]">
                Forgot current password? Send a one-click reset link to{' '}
                <span className="font-semibold text-[#171411]">{user?.email}</span>.
              </p>
              <button
                type="button"
                onClick={handleSendResetLink}
                disabled={sendingResetLink}
                className="w-full py-2.5 rounded-full glass-subrow hover:bg-[#d9582b] hover:text-white text-[#b23e16] font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
              >
                <Mail className="w-3.5 h-3.5" />
                {sendingResetLink ? 'Sending Reset Link...' : 'Email Password Reset Link'}
              </button>
              {resetLinkStatus && (
                <p
                  className={`text-xs font-semibold flex items-center gap-1.5 ${
                    resetLinkStatus.type === 'success' ? 'text-[#16895a]' : 'text-[#cf3f3a]'
                  }`}
                >
                  {resetLinkStatus.type === 'success' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  <span>{resetLinkStatus.text}</span>
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
