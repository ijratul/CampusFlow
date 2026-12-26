/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { ConfirmationCard } from './components/ConfirmationCard';
import { CampusProvider, useCampus } from './context/CampusContext';
import { AdminConsolePage } from './pages/AdminConsolePage';
import { EquipmentPage } from './pages/EquipmentPage';
import { EventDetailPage, EventPassPage } from './pages/EventDetailPage';
import { EventsPage } from './pages/EventsPage';
import { FlowGuidePage } from './pages/FlowGuidePage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { LostFoundActionPage, LostFoundDetailPage } from './pages/LostFoundDetailPage';
import { LostFoundPage } from './pages/LostFoundPage';
import { LostFoundPostPage } from './pages/LostFoundPostPage';
import { NoticeDetailPage, NoticesPage, NotificationsPage } from './pages/NoticesNotificationsPages';
import { ProfilePage } from './pages/ProfilePage';
import { ReportDetailPage, ReportsPage, SafetyReportPage } from './pages/ReportsPage';

const ConfirmationRoute: React.FC = () => {
  const loc = useLocation();
  const state = (loc.state as {
    title?: string;
    statusText?: string;
    body?: string;
    primaryLabel?: string;
    primaryTo?: string;
    secondaryLabel?: string;
    secondaryTo?: string;
  }) || {
    title: 'Submitted',
    statusText: 'Pending review',
    body: 'Your submission has been received by the Varendra University team.',
    primaryLabel: 'Back to home',
    primaryTo: '/',
  };
  return (
    <ConfirmationCard
      title={state.title || 'Submitted'}
      statusText={state.statusText || 'Pending review'}
      body={state.body || 'Your submission has been received.'}
      primaryLabel={state.primaryLabel || 'Back to home'}
      primaryTo={state.primaryTo || '/'}
      secondaryLabel={state.secondaryLabel}
      secondaryTo={state.secondaryTo}
    />
  );
};

const Shell: React.FC = () => {
  const { loading } = useCampus();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F8FC] flex items-center justify-center">
        <div className="text-sm font-semibold text-[#5B3CE6]">Loading CampusFlow…</div>
      </div>
    );
  }

  if (location.pathname === '/login') {
    return <LoginPage />;
  }

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route path="/events/:id/pass" element={<EventPassPage />} />
        <Route path="/lost-found" element={<LostFoundPage />} />
        <Route path="/lost-found/post" element={<LostFoundPostPage />} />
        <Route path="/lost-found/confirmed" element={<ConfirmationRoute />} />
        <Route path="/lost-found/:id" element={<LostFoundDetailPage />} />
        <Route path="/lost-found/:id/claim" element={<LostFoundActionPage mode="claim" />} />
        <Route path="/lost-found/:id/match" element={<LostFoundActionPage mode="match" />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/reports/submitted" element={<ConfirmationRoute />} />
        <Route path="/reports/:id" element={<ReportDetailPage />} />
        <Route path="/safety-report" element={<SafetyReportPage />} />
        <Route path="/equipment" element={<EquipmentPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/notices" element={<NoticesPage />} />
        <Route path="/notices/:id" element={<NoticeDetailPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/guide" element={<FlowGuidePage />} />
        <Route path="/admin" element={<AdminConsolePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <CampusProvider>
        <Shell />
      </CampusProvider>
    </BrowserRouter>
  );
}
