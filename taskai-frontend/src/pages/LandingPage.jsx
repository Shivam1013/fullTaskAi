// ============================================================
// pages/LandingPage.jsx — TaskAI Landing Page
// ============================================================
import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { toggleTheme, getTheme } from '../utils/theme'
import './LandingPage.css'

const FEATURES = [
  {
    icon: '⚡',
    color: 'var(--accent-dim)',
    title: 'AI Task Generation',
    desc: 'Describe a goal in plain English — TaskAI breaks it into structured tasks, assigns priorities, and sets deadlines automatically.',
  },
  {
    icon: '🧠',
    color: 'var(--teal-dim)',
    title: 'Smart Insights',
    desc: 'Real-time project health analysis. Spot blockers, overdue risks, and workload imbalances before they become problems.',
  },
  {
    icon: '📋',
    color: 'var(--red-dim)',
    title: 'Kanban Board',
    desc: 'Drag-and-drop task management with Backlog → Todo → In Progress → Review → Done workflow built in.',
  },
  {
    icon: '💬',
    color: 'var(--amber-dim)',
    title: 'Team Chat',
    desc: 'Project-scoped channels with real-time messaging powered by Socket.io. Keep conversations close to the work.',
  },
  {
    icon: '📊',
    color: 'var(--green-dim)',
    title: 'Analytics Dashboard',
    desc: 'Visual breakdowns by status, priority, team member, and time. Weekly velocity charts keep everyone aligned.',
  },
  {
    icon: '📎',
    color: 'rgba(249,115,22,0.12)', // Keeping this one as orange isn't in primary theme
    title: 'Document AI',
    desc: 'Upload PDFs and docs — Claude extracts key points, summarises content, and suggests follow-up tasks instantly.',
  },
]

const STEPS = [
  { num: '01', title: 'Create your workspace', desc: 'Sign up in seconds. Invite your team and create your first project.', active: true },
  { num: '02', title: 'Let AI plan the work', desc: 'Describe your goals. TaskAI structures tasks, timelines, and assignments.' },
  { num: '03', title: 'Ship faster together', desc: 'Track progress, chat in context, and get AI insights all in one place.' },
]

// Intersection observer for scroll animations
function useScrollReveal(selector) {
  useEffect(() => {
    const els = document.querySelectorAll(selector)
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.style.animation = 'fadeSlideUp 0.6s ease both'
          e.target.style.opacity   = '1'
          obs.unobserve(e.target)
        }
      })
    }, { threshold: 0.1 })
    els.forEach(el => {
      el.style.opacity = '0'
      obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])
}

export default function LandingPage() {
  useScrollReveal('.reveal')
  const [theme, setTheme] = useState(getTheme)

  const handleToggle = () => {
    const next = toggleTheme()
    setTheme(next)
  }

  return (
    <div>
      {/* ---- NAV ---- */}
      <nav className="lp-nav">
        <Link to="/" className="lp-logo">
          <span className="lp-logo-dot" />
          TaskAI
        </Link>

        <ul className="lp-nav-links">
          <li><a href="#features">Features</a></li>
          <li><a href="#how-it-works">How it works</a></li>
          <li><a href="#about">About</a></li>
        </ul>

        <div className="lp-nav-cta">
          <Link to="/login"    className="btn-ghost">Log in</Link>
          <Link to="/register" className="btn-primary" style={{ marginRight: '0.5rem' }}>Get started →</Link>
          <button
            onClick={handleToggle}
            title="Toggle theme"
            style={{
              background:   'transparent',
              border:       '1px solid var(--border)',
              borderRadius: '8px',
              padding:      '5px 12px',
              cursor:       'pointer',
              fontSize:     '13px',
              color:        'var(--text-secondary)',
              display:      'flex',
              alignItems:   'center',
              gap:          '6px',
              transition:   'all 0.2s',
            }}
          >
            {theme === 'dark' ? '☀ Light' : '🌙 Dark'}
          </button>
        </div>
      </nav>

      {/* ---- HERO ---- */}
      <section className="lp-hero">
        <div className="lp-badge">
          <span className="lp-badge-dot" />
          Powered by Claude AI
        </div>

        <h1 className="lp-hero-title">
          The task manager<br />
          that <em>thinks</em> with you
        </h1>

        <p className="lp-hero-sub">
          TaskAI combines a powerful Kanban board with Claude AI — turning plain-English goals into structured tasks, surfacing risks, and keeping your team in flow.
        </p>

        <div className="lp-hero-actions">
          <Link to="/register" className="btn-hero">
            Start for free
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
          <Link to="/login" className="btn-hero-outline">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M6 5.5l4 2.5-4 2.5V5.5z" fill="currentColor"/>
            </svg>
            See demo
          </Link>
        </div>

        <div className="lp-social-proof">
          <div className="lp-avatars">
            {[['AK','var(--accent)'],['MR','var(--teal)'],['JS','var(--red)'],['PN','var(--amber)'],['RD','var(--green)']].map(([i, c]) => (
              <div key={i} className="lp-avatar" style={{ background: `color-mix(in srgb, ${c}, transparent 80%)`, color: c, border: `2px solid color-mix(in srgb, ${c}, transparent 70%)` }}>{i}</div>
            ))}
          </div>
          <span>Trusted by <strong style={{color:'var(--text)'}}>2,400+</strong> teams worldwide</span>
        </div>

        {/* Mock UI Screenshot */}
        <div className="lp-hero-screen">
          <div className="lp-screen-glow" />
          <div className="lp-screen-frame">
            <div className="lp-screen-bar">
              <div className="lp-screen-dot" style={{background:'#ff5f57'}} />
              <div className="lp-screen-dot" style={{background:'#ffbd2e'}} />
              <div className="lp-screen-dot" style={{background:'#28c840'}} />
            </div>
            <div className="lp-screen-content">
              <div className="lp-screen-sidebar">
                {['Dashboard','Board','AI Inbox','Analytics','Chat','Team','Documents'].map((item, i) => (
                  <div key={item} className={`lp-screen-item${i === 1 ? ' active' : ''}`}
                    style={{ height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', padding: '0 10px' }}>
                    <div style={{ fontSize: '0.7rem', color: i === 1 ? 'var(--accent-text)' : 'rgba(255,255,255,0.25)', fontFamily: 'DM Sans, sans-serif' }}>{item}</div>
                  </div>
                ))}
              </div>
              <div className="lp-screen-main">
                {['Backlog','In Progress','Review','Done'].map((col, ci) => (
                  <div key={col} className="lp-kanban-col">
                    <div className="lp-kanban-header" style={{ background: ci === 1 ? 'var(--accent-dim)' : undefined }} />
                    {[0,1,2].slice(0, 3 - ci).map(j => (
                      <div key={j} className="lp-task-card">
                        <div className="lp-task-line" />
                        <div className="lp-task-line short" />
                        <div style={{display:'flex',gap:4}}>
                          <div className={`lp-task-pill${ci===2?' green':ci===3?' red':''}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---- STATS ---- */}
      <div className="lp-stats">
        <div className="lp-stats-inner">
          {[['10×','faster task planning'],['94%','on-time delivery rate'],['60%','less standup time'],['4.9★','average team rating']].map(([n, l]) => (
            <div key={l} className="reveal">
              <div className="lp-stat-number">{n}</div>
              <div className="lp-stat-label">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ---- FEATURES ---- */}
      <section className="lp-section" id="features">
        <div className="lp-section-label">Features</div>
        <h2 className="lp-section-title reveal">
          Everything your team needs to <em>move fast</em>
        </h2>
        <p className="lp-section-sub reveal">
          Built for modern product teams — not just task lists, but an intelligent workspace that gets smarter as you work.
        </p>
        <div className="lp-features">
          {FEATURES.map((f, i) => (
            <div key={f.title} className="lp-feature-card reveal" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="lp-feature-icon" style={{ background: f.color }}>{f.icon}</div>
              <div className="lp-feature-title">{f.title}</div>
              <div className="lp-feature-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ---- HOW IT WORKS ---- */}
      <section className="lp-section" id="how-it-works" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="lp-section-label">How it works</div>
        <h2 className="lp-section-title reveal">
          Up and running in <em>minutes</em>
        </h2>
        <div className="lp-steps">
          {STEPS.map(s => (
            <div key={s.num} className="lp-step reveal">
              <div className={`lp-step-num${s.active ? ' active' : ''}`}>{s.num}</div>
              <div className="lp-step-title">{s.title}</div>
              <div className="lp-step-desc">{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ---- CTA ---- */}
      <section className="lp-cta" id="about">
        <h2 className="lp-cta-title reveal">
          Ready to build something great?
        </h2>
        <p className="lp-cta-sub reveal">
          Join thousands of teams using TaskAI to plan smarter, ship faster, and stay in flow.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }} className="reveal">
          <Link to="/register" className="btn-hero">
            Create free account
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
          <Link to="/login" className="btn-hero-outline">Log in instead</Link>
        </div>
      </section>

      {/* ---- FOOTER ---- */}
      <footer className="lp-footer">
        <div className="lp-logo" style={{ fontSize: '1rem' }}>
          <span className="lp-logo-dot" />
          TaskAI
        </div>
        <div className="lp-footer-links">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Support</a>
          <a href="#">GitHub</a>
        </div>
        <div>© 2025 TaskAI. Built with Claude AI.</div>
      </footer>
    </div>
  )
}
