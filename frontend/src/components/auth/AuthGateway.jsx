import React, { useState } from "react";
import { Lock, Mail, User, ArrowRight, ShieldCheck, Sparkles, Layers3 } from "lucide-react";
import API from "../../api";

const AuthLogo = () => (
    <div className="auth-brand-mark">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5 relative z-10"
      >
        <path d="M12 5L3 9.5l9 4.5 9-4.5-9-4.5z" />
        <path d="M3 14.5l9 4.5 9-4.5" />
        <path d="M3 19.5l9 4.5 9-4.5" />
      </svg>
    </div>
);

export default function AuthGateway({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const endpoint = isLogin ? "/auth/login" : "/auth/register";
    try {
      const res = await API.post(endpoint, formData);
      localStorage.setItem("mvault_token", res.data.token);
      onAuthSuccess();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.request
            ? "Can’t reach the server. Start the backend and check its database connection."
            : "Couldn’t complete sign-in. Please try again."),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-layout">
        <section className="auth-story">
          <div className="auth-story-top"><AuthLogo /><span className="auth-brand-word">mvault<span>.</span></span></div>
          <div className="auth-story-copy"><div className="page-eyebrow">Your personal cloud</div><h1>A little more room<br />to <em>think.</em></h1><p>A calm, private home for your notes, files, and everything you want to keep close.</p></div>
          <div className="auth-feature-card"><div className="auth-feature-orbit orbit-one" /><div className="auth-feature-orbit orbit-two" /><div className="auth-feature-center"><Layers3 size={26} strokeWidth={1.4} /></div><div className="auth-floating-note"><span className="auth-note-glyph"><Sparkles size={12} /></span><div><i /><i /><i /></div></div><div className="auth-feature-caption"><span className="auth-caption-icon"><ShieldCheck size={14} /></span><span><strong>Made for your eyes only</strong><small>Your personal space stays private</small></span><span className="auth-caption-dot" /></div></div>
          <div className="auth-story-footer">A softer place to keep what matters.</div>
        </section>

        <section className="auth-form-side">
          <div className="auth-form-card">
            <div className="auth-mobile-brand"><AuthLogo /><span>mvault<span>.</span></span></div>
            <div className="auth-heading"><span className="auth-form-kicker">WELCOME {isLogin ? "BACK" : "ABOARD"}</span><h2>{isLogin ? "Your space awaits." : "Make it yours."}</h2><p>{isLogin ? "Sign in to pick up right where you left off." : "Create your personal, private workspace."}</p></div>

        {error && (
            <div className="auth-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <label className="auth-field"><span>Your name</span><div className="auth-input-wrap">
              <User className="auth-input-icon" />
              <input
                type="text"
                placeholder="Jane Smith"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div></label>
          )}

          <label className="auth-field"><span>Email address</span><div className="auth-input-wrap">
            <Mail className="auth-input-icon" />
            <input
              type="email"
              placeholder="you@example.com"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div></label>

          <label className="auth-field"><span>Password</span><div className="auth-input-wrap">
            <Lock className="auth-input-icon" />
            <input
              type="password"
              placeholder="Enter your password"
              required
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
            />
          </div></label>

          <button
            type="submit"
            disabled={loading}
            className="auth-submit"
          >
            {loading
              ? "Signing you in…"
              : isLogin
                ? "Sign in to MVault"
                : "Create your account"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="auth-switch">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="auth-switch-button"
          >
            {isLogin
              ? "New to MVault? Create an account"
              : "Already have an account? Sign in"}
          </button>
        </div>
          <div className="auth-assurance"><ShieldCheck size={14} /><span>Your private workspace, always within reach.</span></div>
          </div>
        </section>
      </div>
    </div>
  );
}
