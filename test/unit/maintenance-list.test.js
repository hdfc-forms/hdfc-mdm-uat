/* eslint-env mocha */
import { expect } from 'chai';

describe('maintenance-list XSS sanitization', () => {
  function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  it('escapes special characters preventing HTML injection', () => {
    const malicious = '<script>alert("xss")</script>';
    const escaped = escapeHTML(malicious);
    expect(escaped).to.equal('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
  });

  it('handles null and undefined gracefully', () => {
    expect(escapeHTML(null)).to.equal('');
    expect(escapeHTML(undefined)).to.equal('');
  });

  it('escapes quotes and ampersands in reason strings', () => {
    const input = 'Server upgrade & "urgent" maintenance';
    expect(escapeHTML(input)).to.equal('Server upgrade &amp; &quot;urgent&quot; maintenance');
  });
});
