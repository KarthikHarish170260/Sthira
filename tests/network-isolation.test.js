import { describe, it, expect, vi } from 'vitest';

describe('Network Block Isolation & Air-Gap Security Suite', () => {
  // Pure implementation of the Electron main process air-gap firewall logic
  function evaluateFirewallRule(urlStr, isDevMode = false) {
    const parsed = new URL(urlStr);
    const proto = parsed.protocol;
    const hostname = parsed.hostname;

    // Allowed offline protocols
    if (
      proto === 'file:' || 
      proto === 'devtools:' || 
      proto === 'data:' || 
      proto === 'blob:' || 
      proto === 'sthira-asset:'
    ) {
      return { cancel: false, reason: 'Allowed offline protocol' };
    }

    // Allowed dev server loopback
    if (isDevMode && (hostname === 'localhost' || hostname === '127.0.0.1')) {
      return { cancel: false, reason: 'Allowed local development server' };
    }

    // BLOCK all other outbound traffic
    return { cancel: true, reason: 'Blocked by Sthira Air-Gap Firewall' };
  }

  function generateProductionCSP() {
    return [
      "default-src 'self'",
      "script-src 'self' 'wasm-unsafe-eval' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "media-src 'self' blob:",
      "connect-src 'self' sthira-asset:"
    ].join('; ');
  }

  it('permits local sthira-asset:// protocol requests for bundled MediaPipe models', () => {
    const res = evaluateFirewallRule('sthira-asset://models/pose_landmarker_lite.task');
    expect(res.cancel).toBe(false);
  });

  it('permits offline file:, data:, and blob: protocols', () => {
    expect(evaluateFirewallRule('file:///C:/Sthira/index.html').cancel).toBe(false);
    expect(evaluateFirewallRule('data:image/png;base64,iVBORw0KGgo=').cancel).toBe(false);
    expect(evaluateFirewallRule('blob:null/1234-5678').cancel).toBe(false);
  });

  it('BLOCKS unauthorized external CDN requests in production', () => {
    const cdnUrl = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/vision_bundle.js';
    const res = evaluateFirewallRule(cdnUrl, false);
    expect(res.cancel).toBe(true);
    expect(res.reason).toContain('Blocked by Sthira Air-Gap Firewall');
  });

  it('BLOCKS remote telemetry, analytics, and tracking servers', () => {
    const telemetryUrls = [
      'https://www.google-analytics.com/collect',
      'https://api.mixpanel.com/track',
      'https://telemetry.electron.org/event',
      'http://192.168.1.100:8080/data'
    ];

    for (const url of telemetryUrls) {
      const res = evaluateFirewallRule(url, false);
      expect(res.cancel).toBe(true);
    }
  });

  it('enforces strict Content Security Policy (CSP) blocking external connect-src in production', () => {
    const csp = generateProductionCSP();

    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("connect-src 'self' sthira-asset:");
    expect(csp).not.toContain('http:');
    expect(csp).not.toContain('https:');
    expect(csp).not.toContain('*');
  });

  it('asserts runtime fetch trap fails immediately if remote outbound URL is attempted', async () => {
    // Mock offline network guard
    const guardedFetch = (url) => {
      const decision = evaluateFirewallRule(url, false);
      if (decision.cancel) {
        return Promise.reject(new Error(`[Network Isolation Error]: Request to ${url} blocked by Sthira Air-Gap policy.`));
      }
      return Promise.resolve({ ok: true });
    };

    // Attempting remote request must reject
    await expect(guardedFetch('https://api.fitness-app.com/v1/sessions')).rejects.toThrow(
      'blocked by Sthira Air-Gap policy'
    );

    // Local request succeeds
    await expect(guardedFetch('sthira-asset://models/pose_landmarker_lite.task')).resolves.toEqual({ ok: true });
  });
});