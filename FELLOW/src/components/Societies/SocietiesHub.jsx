import { ModalBackdrop } from '../common/ModalBackdrop';
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Users, 
  Briefcase, 
  Megaphone, 
  Calendar, 
  Mail, 
  ExternalLink, 
  PlusCircle, 
  CheckCircle, 
  X, 
  Send, 
  Search, 
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Building,
  Award
} from 'lucide-react';

export const SocietiesHub = () => {
  const { 
    data, 
    selectedSocietyId, 
    setSelectedSocietyId,
    selectedSociety,
    setIsCreateSocietyPostModalOpen,
    setIsApplySocietyModalOpen,
    setSelectedPosition,
    showToast
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [activeSocietyTab, setActiveSocietyTab] = useState('positions'); // 'positions', 'announcements', 'about'

  const societies = data.societies || [];

  const filteredSocieties = categoryFilter === 'all' 
    ? societies 
    : societies.filter(s => s.category === categoryFilter);

  const handleOpenSociety = (socId) => {
    setSelectedSocietyId(socId);
  };

  const handleApply = (pos) => {
    setSelectedPosition(pos);
    setIsApplySocietyModalOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Top Banner Header */}
      <div className="glass-panel" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, color-mix(in srgb, var(--accent-violet) 15%, transparent), color-mix(in srgb, var(--accent-amber) 8%, transparent))' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
              <Users size={26} color="var(--accent-primary)" />
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Campus Societies & Opportunities</h2>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '780px' }}>
              Discover official student organizations across all University of London departments. Apply for open executive seats, volunteer roles, and stay updated on student events.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <span className="badge badge-student" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>
              {societies.length} Societies Listed
            </span>
          </div>
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'All Societies' },
            { id: 'Tech & CS', label: 'Tech & Computing' },
            { id: 'Media & Creative', label: 'Media & Creative Arts' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.8rem',
                fontWeight: 600,
                border: categoryFilter === cat.id ? '1px solid var(--accent-primary)' : '1px solid var(--border-color)',
                background: categoryFilter === cat.id ? 'color-mix(in srgb, var(--accent-violet) 20%, transparent)' : 'rgba(255, 255, 255, 0.04)',
                color: categoryFilter === cat.id ? 'var(--text-main)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Societies Cards Grid */}
      <div className="modal-form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.25rem' }}>
        {filteredSocieties.map(soc => {
          const openRolesCount = soc.openPositions?.length || 0;

          return (
            <div 
              key={soc.id}
              className="glass-panel glass-panel-hover"
              style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            >
              <div>
                {/* Cover Image Banner */}
                <div style={{ height: '110px', width: '100%', position: 'relative', overflow: 'hidden' }}>
                  <img 
                    src={soc.coverImage} 
                    alt={soc.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to bottom, transparent 40%, var(--bg-card) 100%)' }} />
                  <span className="badge badge-senior" style={{ position: 'absolute', top: '10px', right: '10px', fontSize: '0.65rem' }}>
                    {soc.category}
                  </span>
                </div>

                {/* Society Profile Header */}
                <div style={{ padding: '0 1.25rem 1rem 1.25rem', marginTop: '-24px', position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.85rem', marginBottom: '0.75rem' }}>
                    <img 
                      src={soc.logo} 
                      alt={soc.name} 
                      style={{ width: '56px', height: '56px', borderRadius: '14px', objectFit: 'cover', border: '3px solid var(--bg-primary)', boxShadow: 'var(--shadow-card)' }}
                    />
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.2 }}>
                        {soc.name}
                      </h3>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {soc.membersCount} Active Members • {soc.president}
                      </span>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.45, marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {soc.description}
                  </p>

                  <div style={{ padding: '0.65rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Calendar size={14} color="var(--accent-amber)" />
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{soc.meetingSchedule}</span>
                  </div>

                  {openRolesCount > 0 && (
                    <div style={{ padding: '0.65rem', background: 'color-mix(in srgb, var(--accent-lime) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--accent-lime) 30%, transparent)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--accent-violet)', fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Briefcase size={14} />
                        <span>{openRolesCount} Open Seats / Roles</span>
                      </div>
                      <span style={{ fontSize: '0.7rem' }}>Hiring Now →</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)' }}>
                <button
                  onClick={() => handleOpenSociety(soc.id)}
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                >
                  View Society & Opportunities
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Society Detail Modal */}
      {selectedSocietyId && selectedSociety && (
        <ModalBackdrop label="Society details" onClose={() => setSelectedSocietyId(null)}>
          <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '840px', padding: '0', overflowY: 'auto' }}>
            
            {/* Modal Cover Header */}
            <div style={{ height: '180px', width: '100%', position: 'relative' }}>
              <img src={selectedSociety.coverImage} alt={selectedSociety.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to bottom, transparent 20%, var(--bg-card) 100%)' }} />
              
              <button aria-label="Close dialog" 
                onClick={() => setSelectedSocietyId(null)}
                style={{ position: 'absolute', top: '15px', right: '15px', background: 'rgba(31, 31, 34, 0.8)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '50%', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>

              <div style={{ position: 'absolute', bottom: '15px', left: '20px', right: '20px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <img src={selectedSociety.logo} alt={selectedSociety.name} style={{ width: '64px', height: '64px', borderRadius: '16px', border: '3px solid var(--bg-primary)' }} />
                  <div>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)' }}>{selectedSociety.name}</h2>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Led by {selectedSociety.president} • {selectedSociety.membersCount} Members</span>
                  </div>
                </div>

                <button 
                  onClick={() => setIsCreateSocietyPostModalOpen(true)}
                  className="btn btn-primary btn-sm"
                >
                  <PlusCircle size={15} /> Post Opportunity / Announcement
                </button>
              </div>
            </div>

            {/* Modal Content Body */}
            <div style={{ padding: '1.5rem' }}>
              
              {/* Tab Navigation */}
              <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.85rem', marginBottom: '1.25rem' }}>
                {[
                  { id: 'positions', label: `Open Seats & Hiring (${selectedSociety.openPositions?.length || 0})` },
                  { id: 'announcements', label: `Announcements (${selectedSociety.announcements?.length || 0})` },
                  { id: 'about', label: 'ℹAbout & Contact' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveSocietyTab(tab.id)}
                    style={{
                      padding: '0.45rem 0.85rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.825rem',
                      fontWeight: activeSocietyTab === tab.id ? 700 : 500,
                      background: activeSocietyTab === tab.id ? 'color-mix(in srgb, var(--accent-violet) 20%, transparent)' : 'transparent',
                      border: activeSocietyTab === tab.id ? '1px solid var(--accent-primary)' : '1px solid transparent',
                      color: activeSocietyTab === tab.id ? 'var(--text-main)' : 'var(--text-muted)',
                      cursor: 'pointer'
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab 1: Open Positions & Hiring Board */}
              {activeSocietyTab === 'positions' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {(!selectedSociety.openPositions || selectedSociety.openPositions.length === 0) ? (
                    <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      No active open seats at the moment. Check back soon or contact society executives!
                    </div>
                  ) : (
                    selectedSociety.openPositions.map(pos => (
                      <div key={pos.id} style={{ padding: '1.1rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                        <div style={{ maxWidth: '560px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                            <span className="badge badge-solution" style={{ fontSize: '0.68rem' }}>{pos.type}</span>
                            <span className="badge badge-student" style={{ fontSize: '0.68rem' }}>{pos.department}</span>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Deadline: {pos.deadline}</span>
                          </div>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
                            {pos.title}
                          </h4>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '0.5rem' }}>
                            {pos.description}
                          </p>
                          <div style={{ fontSize: '0.78rem', color: 'var(--accent-amber)' }}>
                            <strong>Requirements:</strong> {pos.requirements}
                          </div>
                        </div>

                        <button
                          onClick={() => handleApply(pos)}
                          className="btn btn-primary btn-sm"
                          style={{ padding: '0.5rem 1rem' }}
                        >
                          Apply for Seat
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 2: Announcements & Events */}
              {activeSocietyTab === 'announcements' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {selectedSociety.announcements?.map(ann => (
                    <div key={ann.id} style={{ padding: '1rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>{ann.title}</h4>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{ann.date} • by {ann.author}</span>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        {ann.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 3: About & Contacts */}
              {activeSocietyTab === 'about' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-main)' }}>
                  <div>
                    <h4 style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Mission Statement</h4>
                    <p style={{ color: 'var(--text-muted)', lineHeight: 1.5 }}>{selectedSociety.description}</p>
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Meeting Schedule & Location</h4>
                    <p style={{ color: 'var(--accent-amber)' }}>{selectedSociety.meetingSchedule}</p>
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Official Contacts & Links</h4>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                      {selectedSociety.socials?.discord && (
                        <a href={selectedSociety.socials.discord} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                          Discord Server
                        </a>
                      )}
                      {selectedSociety.socials?.github && (
                        <a href={selectedSociety.socials.github} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                          GitHub Repo
                        </a>
                      )}
                      {selectedSociety.socials?.whatsapp && (
                        <a href={selectedSociety.socials.whatsapp} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                          WhatsApp Group
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>
        </ModalBackdrop>
      )}

      {/* Create Society Post / Opportunity Modal */}
      <CreateSocietyPostModal />

      {/* Apply Society Seat Modal */}
      <ApplySocietyModal />

    </div>
  );
};

const CreateSocietyPostModal = () => {
  const { 
    isCreateSocietyPostModalOpen, 
    setIsCreateSocietyPostModalOpen, 
    selectedSociety, 
    createSocietyOpportunity 
  } = useApp();

  const [postType, setPostType] = useState('position'); // 'position' or 'announcement'
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Tech Team');
  const [deadline, setDeadline] = useState('Aug 31, 2026');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');

  if (!isCreateSocietyPostModalOpen || !selectedSociety) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    createSocietyOpportunity(selectedSociety.id, {
      postType,
      title,
      department,
      deadline,
      description,
      requirements
    });

    setTitle('');
    setDescription('');
    setRequirements('');
  };

  return (
    <ModalBackdrop label="Post opportunity or announcement" onClose={() => setIsCreateSocietyPostModalOpen(false)}>
      <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '620px', padding: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Post Society Opportunity / News</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>For {selectedSociety.name}</p>
          </div>
          <button aria-label="Close dialog" onClick={() => setIsCreateSocietyPostModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Post Category</label>
            <select value={postType} onChange={(e) => setPostType(e.target.value)} className="input-field">
              <option value="position">Open Seat / Hiring Position</option>
              <option value="announcement">Event / General Announcement</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Title *</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder={postType === 'position' ? "e.g., Executive Board: Web Lead" : "e.g., Hackathon 2026 Registration Open"}
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
            />
          </div>

          {postType === 'position' && (
            <div className="modal-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Team / Department</label>
                <input type="text" className="input-field" value={department} onChange={(e) => setDepartment(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Application Deadline</label>
                <input type="text" className="input-field" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </div>
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Description & Responsibilities *</label>
            <textarea className="input-field" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} required />
          </div>

          {postType === 'position' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Applicant Requirements</label>
              <input type="text" className="input-field" placeholder="e.g. React knowledge, Year 2+ preferred" value={requirements} onChange={(e) => setRequirements(e.target.value)} />
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={() => setIsCreateSocietyPostModalOpen(false)} className="btn btn-secondary btn-sm">Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm"><Sparkles size={14} /> Publish Post</button>
          </div>
        </form>
      </div>
    </ModalBackdrop>
  );
};

const ApplySocietyModal = () => {
  const { 
    isApplySocietyModalOpen, 
    setIsApplySocietyModalOpen, 
    selectedSociety, 
    selectedPosition, 
    applySocietyPosition 
  } = useApp();

  const [statement, setStatement] = useState('');

  if (!isApplySocietyModalOpen || !selectedPosition) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!statement.trim()) return;
    applySocietyPosition(selectedSociety.id, selectedPosition.id, statement);
  };

  return (
    <ModalBackdrop label="Apply for society position" onClose={() => setIsApplySocietyModalOpen(false)}>
      <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px', padding: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Apply for Open Seat</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{selectedPosition.title} • {selectedSociety?.name}</p>
          </div>
          <button aria-label="Close dialog" onClick={() => setIsApplySocietyModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', background: 'color-mix(in srgb, var(--accent-violet) 10%, transparent)', borderRadius: 'var(--radius-md)', fontSize: '0.78rem', color: 'var(--text-main)' }}>
            <strong>Requirements:</strong> {selectedPosition.requirements}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Statement of Interest & Relevant Experience *</label>
            <textarea 
              className="input-field" 
              placeholder="Why are you interested in this role and what relevant skills or experience do you bring?"
              value={statement} 
              onChange={(e) => setStatement(e.target.value)} 
              rows={4} 
              required 
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" onClick={() => setIsApplySocietyModalOpen(false)} className="btn btn-secondary btn-sm">Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm"><Send size={14} /> Submit Application</button>
          </div>
        </form>
      </div>
    </ModalBackdrop>
  );
};
