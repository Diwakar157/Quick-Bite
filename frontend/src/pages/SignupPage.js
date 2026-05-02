import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, User, Phone, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { authAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './AuthPages.css';

const STEPS = ['Email', 'OTP', 'Details'];

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate    = useNavigate();

  const [step, setStep]       = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const [form, setForm] = useState({
    email: '', otpCode: '', name: '', phone: '', password: '', role: 'CUSTOMER'
  });

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  // Step 0: Send OTP
  const sendOtp = async (e) => {
    e.preventDefault();
    if (!form.email) { toast.error('Enter your email'); return; }
    setLoading(true);
    try {
      await authAPI.sendOtp(form.email, 'SIGNUP');
      toast.success('OTP sent! Check your email 📧');
      setStep(1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Verify OTP
  const verifyOtp = async (e) => {
    e.preventDefault();
    if (form.otpCode.length !== 6) { toast.error('Enter 6-digit OTP'); return; }
    setLoading(true);
    try {
      await authAPI.verifyOtp(form.email, form.otpCode, 'SIGNUP');
      toast.success('Email verified! ✅');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Complete signup
  const handleSignup = async (e) => {
    e.preventDefault();
    if (!form.name || !form.password) { toast.error('Fill all fields'); return; }
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await signup(form);
      toast.success('Welcome to QuickBite! 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page page">
      <div className="auth-container">
        <div className="auth-brand">
          <span className="auth-logo">🛵</span>
          <h1>QuickBite</h1>
        </div>

        <div className="auth-card">
          <h2 className="auth-title">Create account</h2>
          <p className="auth-subtitle">Join thousands of happy food lovers</p>

          {/* Step indicator */}
          <div className="step-indicator">
            {STEPS.map((s, i) => (
              <React.Fragment key={s}>
                <div className={`step-dot ${i <= step ? 'done' : ''} ${i === step ? 'active' : ''}`}>
                  {i < step ? '✓' : i + 1}
                </div>
                {i < STEPS.length - 1 && <div className={`step-line ${i < step ? 'done' : ''}`} />}
              </React.Fragment>
            ))}
          </div>

          {/* Step 0: Email */}
          {step === 0 && (
            <form onSubmit={sendOtp}>
              <div className="form-group">
                <label className="form-label">Email address</label>
                <div className="input-wrap">
                  <Mail size={16} className="input-icon" />
                  <input
                    type="email"
                    className="form-input padded"
                    placeholder="john@example.com"
                    value={form.email}
                    onChange={set('email')}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
                {loading ? 'Sending OTP...' : <>Send OTP <ArrowRight size={16}/></>}
              </button>
            </form>
          )}

          {/* Step 1: OTP */}
          {step === 1 && (
            <form onSubmit={verifyOtp}>
              <p className="otp-info">We sent a 6-digit OTP to <strong>{form.email}</strong></p>
              <div className="form-group">
                <label className="form-label">Enter OTP</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  className="form-input otp-input"
                  placeholder="• • • • • •"
                  value={form.otpCode}
                  onChange={set('otpCode')}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
              <button type="button" className="resend-btn" onClick={() => sendOtp({ preventDefault: () => {} })}>
                Resend OTP
              </button>
            </form>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <form onSubmit={handleSignup}>
              <div className="form-group">
                <label className="form-label">Full name</label>
                <div className="input-wrap">
                  <User size={16} className="input-icon" />
                  <input type="text" className="form-input padded" placeholder="John Doe"
                         value={form.name} onChange={set('name')} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Phone number</label>
                <div className="input-wrap">
                  <Phone size={16} className="input-icon" />
                  <input type="tel" className="form-input padded" placeholder="9876543210"
                         value={form.phone} onChange={set('phone')} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="input-wrap">
                  <Lock size={16} className="input-icon" />
                  <input type={showPwd ? 'text' : 'password'}
                         className="form-input padded padded-right"
                         placeholder="Min 8 characters"
                         value={form.password} onChange={set('password')} />
                  <button type="button" className="input-toggle" onClick={() => setShowPwd(!showPwd)}>
                    {showPwd ? <EyeOff size={15}/> : <Eye size={15}/>}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">I am a</label>
                <select className="form-input" value={form.role} onChange={set('role')}>
                  <option value="CUSTOMER">Customer</option>
                  <option value="RESTAURANT_OWNER">Restaurant Owner</option>
                  <option value="DELIVERY_PARTNER">Delivery Partner</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
                {loading ? 'Creating account...' : 'Create Account 🎉'}
              </button>
            </form>
          )}

          <p className="auth-footer">
            Already have an account?{' '}
            <Link to="/login" className="auth-link">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
