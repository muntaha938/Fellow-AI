import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ShieldAlert, 
  Flag, 
  CheckCircle, 
  XCircle, 
  AlertOctagon, 
  ShieldCheck, 
  UserX, 
  Sparkles,
  Info
} from 'lucide-react';

export const ModerationPanel = () => {
  const { data, resolveReport } = useApp();

  const pendingReports = data.reports.filter(r => r.status === 'Pending Action');
  const resolvedReports = data.reports.filter(r => r.status !== 'Pending Action');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Moderation Strategy Banner */}
      <div className="glass-panel" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, color-mix(in srgb, var(--accent-violet) 15%, transparent), color-mix(in srgb, var(--accent-coral) 8%, transparent))', border: '1px solid color-mix(in srgb, var(--accent-violet) 30%, transparent)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
          <ShieldAlert size={24} color="var(--text-dim)" />
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Reports & Moderation</h2>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '780px' }}>
          Admin-approved accounts + automated word filter + karma reputation + 3-strike system (the third strike suspends the account).
        </p>

        {/* Layer Indicators */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem', marginTop: '1rem' }}>
          <div style={{ padding: '0.75rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontSize: '0.78rem' }}>
            <span style={{ fontWeight: 700, color: 'var(--accent-violet)' }}>Verified Identity Only</span>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>Admin sees the real author of anonymous posts</div>
          </div>
          <div style={{ padding: '0.75rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontSize: '0.78rem' }}>
            <span style={{ fontWeight: 700, color: 'var(--text-dim)' }}>Automated Word Filter</span>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>{data.bannedWords.length} Banned keywords active</div>
          </div>
          <div style={{ padding: '0.75rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontSize: '0.78rem' }}>
            <span style={{ fontWeight: 700, color: '#C9763F' }}>Strike Escalation</span>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>Warning → Mute → Ban</div>
          </div>
        </div>
      </div>

      {/* Reported Content Queue */}
      <div className="glass-panel" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Flag size={18} color="#C26A5C" />
          <span>Pending Reports Queue ({pendingReports.length})</span>
        </h3>

        {pendingReports.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            <CheckCircle size={32} color="var(--accent-violet)" style={{ marginBottom: '0.5rem' }} />
            <div>All clean! No pending reports in the queue.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {pendingReports.map(rep => (
              <div key={rep.id} style={{ padding: '1rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <span className="badge badge-moderator" style={{ background: 'color-mix(in srgb, var(--accent-coral) 20%, transparent)', color: '#C26A5C' }}>
                      {rep.contentType}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Reported User: <strong>{rep.reportedUser}</strong></span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>• {rep.timestamp}</span>
                  </div>

                  <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                    "{rep.targetText}"
                  </p>
                  <p style={{ fontSize: '0.75rem', color: '#C26A5C' }}>
                    Reason: {rep.reason} (Reported by {rep.reportedBy})
                  </p>
                </div>

                {/* Moderation Actions */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button 
                    onClick={() => resolveReport(rep.id, 'dismiss')}
                    className="btn btn-secondary btn-sm"
                  >
                    Dismiss
                  </button>

                  <button 
                    onClick={() => resolveReport(rep.id, 'warn')}
                    className="btn btn-secondary btn-sm"
                  >
                    Warn
                  </button>
                  <button 
                    onClick={() => resolveReport(rep.id, 'remove')}
                    className="btn btn-secondary btn-sm"
                  >
                    Remove content
                  </button>
                  <button 
                    onClick={() => resolveReport(rep.id, 'strike')}
                    className="btn btn-danger btn-sm"
                  >
                    <AlertOctagon size={14} /> Issue Strike
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resolved Log */}
      {resolvedReports.length > 0 && (
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            Resolved Incident History ({resolvedReports.length})
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {resolvedReports.map(rep => (
              <div key={rep.id} style={{ fontSize: '0.78rem', padding: '0.5rem 0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between' }}>
                <span>Target: "{rep.targetText}" ({rep.reportedUser})</span>
                <span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{rep.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
