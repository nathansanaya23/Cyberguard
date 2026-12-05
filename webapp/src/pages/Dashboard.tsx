import React, { useState } from 'react';
import WelcomeSection from '../components/WelcomeSection';
import MetricCards from '../components/MetricCards';
import ScannerPanel from '../components/ScannerPanel';
import RecentActivityPanel from '../components/RecentActivityPanel';
import AssistantPanel from '../components/AssistantPanel';
import { historyService } from '../services/HistoryService';
import type { AnalysisRecord, HistoryStats } from '../types/history';
import { Link } from 'react-router-dom';
import { Heart, Users, BarChart3, Sliders } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState<HistoryStats>(historyService.getStats());
  const [records, setRecords] = useState<AnalysisRecord[]>(historyService.getRecords());

  const refreshData = () => {
    setStats(historyService.getStats());
    setRecords(historyService.getRecords());
  };

  const handleLoadSample = () => {
    historyService.loadSampleData();
    refreshData();
  };

  const handleClearHistory = () => {
    historyService.clearHistory();
    refreshData();
  };

  const handleDeleteRecord = (id: string) => {
    historyService.deleteRecord(id);
    refreshData();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Welcome Banner with Master Shield */}
      <WelcomeSection />

      {/* Metric Cards connected to local history */}
      <MetricCards
        stats={stats}
        onLoadSampleData={handleLoadSample}
        onClearHistory={handleClearHistory}
      />

      {/* Main Interactive Grid: Scanner & Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 360px', gap: '24px', alignItems: 'stretch' }} className="dashboard-grid">
        <ScannerPanel onScanCompleted={refreshData} />
        <RecentActivityPanel
          records={records}
          onDeleteRecord={handleDeleteRecord}
          onClearAll={handleClearHistory}
        />
      </div>

      {/* Communication Assistant */}
      <AssistantPanel />

      {/* Quick Navigation Cards to specialized domains */}
      <div>
        <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '16px' }}>
          Explore CyberGuard Intelligence & Governance Suites:
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
          <Link
            to="/wellness"
            className="card"
            style={{
              padding: '20px', display: 'flex', alignItems: 'center', gap: '16px',
              textDecoration: 'none', color: 'inherit', transition: 'all 0.2s'
            }}
          >
            <div style={{
              width: '44px', height: '44px', borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.35)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Heart size={22} color="var(--accent-success)" />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.98rem' }}>Wellness Dashboard</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Exposure history & safety digests</div>
            </div>
          </Link>

          <Link
            to="/moderator"
            className="card"
            style={{
              padding: '20px', display: 'flex', alignItems: 'center', gap: '16px',
              textDecoration: 'none', color: 'inherit', transition: 'all 0.2s'
            }}
          >
            <div style={{
              width: '44px', height: '44px', borderRadius: '12px',
              background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.35)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Users size={22} color="#F59E0B" />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.98rem' }}>Moderator Studio</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Priority queue & case investigation</div>
            </div>
          </Link>

          <Link
            to="/community"
            className="card"
            style={{
              padding: '20px', display: 'flex', alignItems: 'center', gap: '16px',
              textDecoration: 'none', color: 'inherit', transition: 'all 0.2s'
            }}
          >
            <div style={{
              width: '44px', height: '44px', borderRadius: '12px',
              background: 'rgba(146, 41, 232, 0.15)', border: '1px solid rgba(146, 41, 232, 0.35)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <BarChart3 size={22} color="var(--accent-primary)" />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.98rem' }}>Community Intelligence</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Toxicity pulse & crisis alerts</div>
            </div>
          </Link>

          <Link
            to="/settings"
            className="card"
            style={{
              padding: '20px', display: 'flex', alignItems: 'center', gap: '16px',
              textDecoration: 'none', color: 'inherit', transition: 'all 0.2s'
            }}
          >
            <div style={{
              width: '44px', height: '44px', borderRadius: '12px',
              background: 'rgba(56, 189, 248, 0.15)', border: '1px solid rgba(56, 189, 248, 0.35)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Sliders size={22} color="#38BDF8" />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.98rem' }}>Safety & Privacy Settings</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Filters, thresholds & local history</div>
            </div>
          </Link>
        </div>
      </div>

      <style>{`
        @media (max-width: 992px) {
          .dashboard-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
