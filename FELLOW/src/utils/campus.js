export const CAMPUS_DOMAIN = 'bic.edu.pk';
export const normalizeEmail = value => String(value || '').trim().toLowerCase();
export const isCampusEmail = value => /^[^\s@]+@bic\.edu\.pk$/i.test(normalizeEmail(value));
export const studentIdFromEmail = value => normalizeEmail(value).match(/\.(\d+)@bic\.edu\.pk$/)?.[1] || '';
export const safeHttpUrl = value => {
  try { const u = new URL(String(value || '').trim()); return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password ? u.href : ''; } catch { return ''; }
};
