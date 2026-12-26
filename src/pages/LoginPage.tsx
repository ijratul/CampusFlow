import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, GraduationCap, HelpCircle, Lock, Mail, User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCampus } from '../context/CampusContext';
import { UserRole } from '../types/campus';

export const LoginPage: React.FC = () => {
  const { login, register, toast } = useCampus();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('tanvir.ahmed@vu.edu.bd');
  const [password, setPassword] = useState('campus123');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [role, setRole] = useState<UserRole>('student');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, password, student_id: studentId, department, role });
      }
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white grid grid-cols-1 lg:grid-cols-12">
      {/* Left auth form */}
      <div className="lg:col-span-5 xl:col-span-5 flex flex-col justify-between px-6 sm:px-12 lg:px-16 xl:px-20 py-10">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#5B3CE6] text-white flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" strokeWidth={2.2} />
          </span>
          <span className="text-[20px] font-bold tracking-tight text-[#14182B]">CampusFlow</span>
        </div>

        <div className="w-full max-w-[390px] my-10 lg:my-0">
          <span className="inline-block px-2.5 py-1 rounded-md bg-[#F2EEFF] text-[#5B3CE6] text-[11px] font-bold tracking-wider uppercase mb-4">
            {mode === 'login' ? 'Student portal' : 'Create account'}
          </span>

          <h1 className="text-[36px] sm:text-[40px] font-extrabold tracking-tight text-[#14182B] leading-tight">
            {mode === 'login' ? 'Welcome back' : 'Join CampusFlow'}
          </h1>
          <p className="text-[15px] text-[#5F657A] mt-2 mb-7">
            {mode === 'login'
              ? 'Sign in with your university email and password.'
              : 'Register with your Varendra University credentials.'}
          </p>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-[#FEECEF] border border-[#F8C4CC] text-xs font-medium text-[#B42336]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-[#14182B] mb-1.5">Full name</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-[#7B8299] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Tanvir Ahmed"
                      className="cf-input pl-10 pr-4 py-3 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-[#14182B] mb-1.5">ID number</label>
                    <input
                      type="text"
                      required
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="211-115-042"
                      className="cf-input px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#14182B] mb-1.5">Department</label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="cf-input px-3 py-2.5 text-sm"
                    >
                      <option>CSE</option>
                      <option>EEE</option>
                      <option>BBA</option>
                      <option>Law</option>
                      <option>English</option>
                      <option>Pharmacy</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#14182B] mb-1.5">Account role</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['student', 'teacher', 'admin'] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`py-2 rounded-xl text-xs font-semibold capitalize border transition-colors ${
                          role === r
                            ? 'bg-[#F2EEFF] border-[#5B3CE6] text-[#5B3CE6]'
                            : 'bg-white border-[#E6E8F0] text-[#5F657A]'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-semibold text-[#14182B] mb-1.5">
                University email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#7B8299] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.edu"
                  className="cf-input pl-10 pr-4 py-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#14182B] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#7B8299] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="cf-input pl-10 pr-11 py-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#7B8299] hover:text-[#14182B]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'login' && (
              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-2 text-sm text-[#5F657A] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={keepSignedIn}
                    onChange={(e) => setKeepSignedIn(e.target.checked)}
                    className="w-4 h-4 rounded border-[#CBD0DF] accent-[#5B3CE6]"
                  />
                  <span>Keep me signed in</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    toast('Password reset link sent to your university email.', 'info')
                  }
                  className="text-sm font-semibold text-[#5B3CE6] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 cf-btn-primary text-[15px] inline-flex items-center justify-center gap-2 mt-2"
            >
              <span>{submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-sm text-[#5F657A] text-center mt-5">
            {mode === 'login' ? 'New to CampusFlow? ' : 'Already have an account? '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
              }}
              className="font-semibold text-[#5B3CE6] hover:underline"
            >
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>

          {mode === 'login' && (
            <div className="mt-6 pt-5 border-t border-[#ECEEF6]">
              <div className="text-[11px] font-semibold text-[#7B8299] mb-2">Quick access accounts</div>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Student', email: 'tanvir.ahmed@vu.edu.bd' },
                  { label: 'Teacher', email: 'mahmudul.hasan@vu.edu.bd' },
                  { label: 'Admin', email: 'admin@vu.edu.bd' },
                ].map((acc) => (
                  <button
                    key={acc.label}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword('campus123');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#F7F8FC] hover:bg-[#F2EEFF] text-xs font-semibold text-[#4B5168] hover:text-[#5B3CE6] border border-[#E6E8F0] transition-colors"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-sm text-[#5F657A]">
          <HelpCircle className="w-4 h-4" />
          <span>Trouble signing in?</span>
          <button
            type="button"
            onClick={() => setShowHelp((v) => !v)}
            className="font-semibold text-[#5B3CE6] hover:underline"
          >
            Get help
          </button>
        </div>

        {showHelp && (
          <div className="mt-3 p-3 rounded-xl bg-[#F7F8FC] border border-[#E6E8F0] text-xs text-[#5F657A]">
            Contact Varendra University IT Support at <strong className="text-[#14182B]">support@vu.edu.bd</strong> or visit Room 104, Admin Building (8:30 AM – 5:00 PM).
          </div>
        )}
      </div>

      {/* Right campus photograph panel */}
      <div className="hidden lg:block lg:col-span-7 p-6">
        <div className="h-full w-full min-h-[780px] rounded-[28px] overflow-hidden bg-[#1D1B34] relative">
          <img
            src="/assets/images/login_campus.jpg"
            alt="Students walking across Varendra University Rajshahi campus"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};
