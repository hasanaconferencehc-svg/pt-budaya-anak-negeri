// Reference security rules test suite documenting Dirty Dozen adversarial payloads
export const DIRTY_DOZEN_CASES = [
  { name: 'Unauthenticated site_content write', path: '/site_content/main', op: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'Unauthenticated messages list', path: '/messages', op: 'list', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin service mutation', path: '/services/s1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified email admin spoof', path: '/services/s1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Client message status bypass (selesai)', path: '/messages/m1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Client message forged timestamp', path: '/messages/m1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow field injection on messages', path: '/messages/m1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized 10KB notes string', path: '/messages/m1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized invalid document ID', path: '/services/' + 'a'.repeat(200), op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'XSS javascript: URL in documents', path: '/documents/d1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'XSS javascript: URL in news_articles', path: '/news_articles/n1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Public read of draft news article', path: '/news_articles/draft1', op: 'get', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin news_articles publish attempt', path: '/news_articles/n1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Unbounded array (>12 items) in messages', path: '/messages/m1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Self-registration in admins collection', path: '/admins/u_attacker', op: 'create', expected: 'PERMISSION_DENIED' },
];
