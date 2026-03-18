// ============================================================
// src/components/layout/AppLayout.jsx
// The main shell that wraps every protected page.
// Contains: Sidebar (left nav) + Topbar (top bar) + page content
// The <Outlet /> from React Router renders the current page inside
// ============================================================

import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar  from './Topbar'
import AIPanel from '../ai/AIPanel'
import { useAppContext } from '../../context/AppContext'
import styles from './AppLayout.module.css'

export default function AppLayout() {
  const { state } = useAppContext()
  const [sidebarOpen, setSidebarOpen] = useState(true)  // toggle on mobile

  return (
    <div className={styles.shell}>
      {/* Left navigation sidebar */}
      <Sidebar collapsed={!sidebarOpen} />

      {/* Right side: topbar + page content */}
      <div className={styles.right}>
        <Topbar onMenuClick={() => setSidebarOpen(p => !p)} />

        {/* Page content rendered here by React Router */}
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>

      {/* AI floating panel (slides in from the right) */}
      {state.aiPanelOpen && <AIPanel />}
    </div>
  )
}
