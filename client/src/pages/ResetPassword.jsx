import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { validatePassword } from '../utils/validation';
import { useAuth } from '../context/AuthContext';

export default function ResetPassword() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    const pwErr = validatePassword(newPassword, { isRegister: true });
    if (pwErr) errs.newPassword = pwErr;
    if (confirmPassword !== newPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token, newPassword });
      setDone(true);
      toast.success(data.message);
      setTimeout(() => navigate(user ? '/profile' : '/auth'), 2000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed or link expired');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#f6f4f2] min-h-screen pt-24 pb-12 flex items-center justify-center px-3 sm:px-4 text-[#232323]">
      <div className="w-full max-w-md rounded-2xl sm:rounded-3xl bg-white border border-[#232323]/15 p-6 sm:p-8 shadow-xl space-y-5 sm:space-y-6">
        {!token ? (
          <div className="text-center space-y-3">
            <AlertTriangle className="w-10 h-10 text-[#da352b] mx-auto" />
            <h1 className="font-editorial font-bold text-2xl">Invalid Reset Link</h1>
            <p className="text-sm text-[#232323]/70">
              No reset token was found in this URL. Please request a fresh password reset link.
            </p>
            <Link
              to={user ? '/profile#security' : '/auth'}
              className="inline-block px-6 py-2.5 rounded-full bg-[#232323] text-white text-xs font-bold"
            >
              {user ? 'Go to Profile & Security' : 'Go to Sign In'}
            </Link>
          </div>
        ) : done ? (
          <div className="text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
            <h1 className="font-editorial font-bold text-2xl">Password Updated!</h1>
            <p className="text-sm text-[#232323]/70">
              {user ? 'Redirecting you to Profile & Security...' : 'Redirecting you to Sign In...'}
            </p>
            <Link
              to={user ? '/profile' : '/auth'}
              className="inline-block px-6 py-2.5 rounded-full bg-[#232323] text-white text-xs font-bold"
            >
              {user ? 'Back to Profile' : 'Sign In Now'}
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#da352b]">Account Recovery</p>
              <h1 className="font-editorial font-bold text-3xl text-[#232323]">Set New Password</h1>
              <p className="text-sm text-[#232323]/70">Choose a strong new password for your EventSphere account.</p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#232323]/80 block mb-1">
                  New Password (min 6 chars, letter + number) *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#232323]/45 absolute left-3.5 top-3.5" />
                  <input
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setErrors((p) => ({ ...p, newPassword: '' }));
                    }}
                    placeholder="Enter new password"
                    className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#f6f4f2] border border-[#232323]/15 text-sm text-[#232323] focus:outline-none focus:border-[#da352b]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((p) => !p)}
                    className="absolute right-3 top-2.5 p-1 text-[#232323]/60 hover:text-[#da352b] cursor-pointer"
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.newPassword && (
                  <p className="text-xs text-[#da352b] font-semibold mt-1">{errors.newPassword}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-[#232323]/80 block mb-1">Confirm Password *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#232323]/45 absolute left-3.5 top-3.5" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setErrors((p) => ({ ...p, confirmPassword: '' }));
                    }}
                    placeholder="Re-enter new password"
                    className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#f6f4f2] border border-[#232323]/15 text-sm text-[#232323] focus:outline-none focus:border-[#da352b]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((p) => !p)}
                    className="absolute right-3 top-2.5 p-1 text-[#232323]/60 hover:text-[#da352b] cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-[#da352b] font-semibold mt-1">{errors.confirmPassword}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-[#232323] hover:bg-[#da352b] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {submitting ? 'Updating Password...' : 'Reset Password'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
