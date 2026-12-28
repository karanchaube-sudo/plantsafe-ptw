import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Smartphone,
  Terminal,
  X,
} from 'lucide-react';

interface InstallAppModalProps {
  open: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstall: () => Promise<boolean>;
}

function normalizeOrigin(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return typeof window !== 'undefined' ? window.location.origin : '';
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    return parsed.origin;
  } catch {
    return trimmed;
  }
}

export function InstallAppModal({
  open,
  onClose,
  isInstallable,
  isInstalled,
  isIOS,
  onInstall,
}: InstallAppModalProps) {
  const [appUrlInput, setAppUrlInput] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.origin : '',
  );
  const [copiedKey, setCopiedKey] = useState<'url' | 'manifest' | 'cli' | null>(null);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (open && typeof window !== 'undefined' && !appUrlInput) {
      setAppUrlInput(window.location.origin);
    }
  }, [open, appUrlInput]);

  if (!open) return null;

  const appUrl = normalizeOrigin(appUrlInput);
  const isDevPreview = appUrl.includes('ais-dev-');
  const manifestUrl = `${appUrl}/manifest.webmanifest`;
  const bubblewrapCmd = `npx @bubblewrap/cli init --manifest ${manifestUrl}`;
  const hostName = (() => {
    try {
      return new URL(appUrl).host;
    } catch {
      return 'app.example.com';
    }
  })();

  function handleDownloadTwaConfig() {
    const config = {
      packageId: 'com.britannia.ptw',
      host: hostName,
      name: 'Britannia PTW',
      launcherName: 'Britannia',
      display: 'standalone',
      themeColor: '#0F172A',
      navigationColor: '#0F172A',
      backgroundColor: '#F4F6F9',
      enableNotifications: true,
      startUrl: '/',
      iconUrl: `${appUrl}/pwa-512x512.png`,
      maskableIconUrl: `${appUrl}/pwa-maskable-512x512.png`,
      splashScreenFadeOutDuration: 300,
      signingKey: {
        path: './android.keystore',
        alias: 'britannia-ptw',
      },
      appVersionName: '1.0.0',
      appVersionCode: 1,
      shortcuts: [],
      generatorApp: 'bubblewrap-cli',
      webManifestUrl: manifestUrl,
      fallbackType: 'customtabs',
      features: {},
      orientation: 'portrait-primary',
    };
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'twa-manifest.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function copyText(text: string, key: 'url' | 'manifest' | 'cli') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2200);
    } catch {
      // Clipboard fallback ignored if blocked in sandbox
    }
  }

  async function handleInstallClick() {
    setInstalling(true);
    try {
      const accepted = await onInstall();
      if (accepted) onClose();
    } finally {
      setInstalling(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 overflow-y-auto p-4 flex items-center justify-center no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-app-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl shadow-2xl overflow-hidden my-auto">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-blue-400" />
            <h2 id="install-app-title" className="text-base font-bold">
              Install App, APK &amp; Play Store (.aab)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
            aria-label="Close install dialog"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* Option 1: Direct PWA Install (works immediately on Android & desktop) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                1. Instant Mobile App Install (Recommended)
              </h3>
              {isInstalled && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  Installed
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Britannia is configured as an installable Progressive Web App with offline caching, home screen icon, and full-screen launch — no Play Store or manual APK sideloading needed.
            </p>

            {isInstalled ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
                This app is already running as an installed app on your device.
              </div>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={handleInstallClick}
                disabled={installing}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                {installing ? 'Opening Installer...' : 'Install Britannia App'}
              </button>
            ) : isIOS ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700 space-y-1.5">
                <div className="font-semibold text-slate-900">On iPhone / iPad (Safari):</div>
                <p>1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.</p>
                <p>2. Scroll down and tap <strong>Add to Home Screen</strong>.</p>
                <p>3. Tap <strong>Add</strong> to launch Britannia full-screen.</p>
              </div>
            ) : (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700 space-y-1.5">
                <div className="font-semibold text-slate-900">On Android (Chrome / Edge):</div>
                <p>1. Open this app&apos;s shared link directly in Chrome on your phone (not inside an embedded preview).</p>
                <p>2. Tap the <strong>⋮ menu</strong> in the top-right corner.</p>
                <p>3. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>
              </div>
            )}
          </section>

          <hr className="border-slate-200" />

          {/* Option 2: Downloadable .APK Package */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              2. Export Android APK &amp; Play Store Bundle (.aab)
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              This workspace cannot compile a signed Android <code>.apk</code> or <code>.aab</code> binary directly. Because the app manifest, icons, and service worker are already configured, you can generate both files (<strong>.apk</strong> for direct install and <strong>.aab</strong> for Google Play Store) in minutes using free PWABuilder:
            </p>

            {/* Editable App URL */}
            <div className="space-y-1.5">
              <label htmlFor="apk-app-url" className="block text-xs font-semibold text-slate-700">
                Published App URL (paste your live HTTPS link)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="apk-app-url"
                  type="url"
                  value={appUrlInput}
                  onChange={(e) => setAppUrlInput(e.target.value)}
                  placeholder="https://your-published-app-url"
                  className="flex-1 min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                />
                <button
                  type="button"
                  onClick={() => copyText(appUrl, 'url')}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedKey === 'url' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              {isDevPreview && (
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-amber-800">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Ye temporary dev preview URL hai — APK banane se pehle apna Published link yahan paste karein.
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={`https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(appUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Download APK / .AAB (PWABuilder)
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={handleDownloadTwaConfig}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileCode2 className="w-3.5 h-3.5 text-[#0052CC]" />
                twa-manifest.json
              </button>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => copyText(manifestUrl, 'manifest')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0052CC] hover:underline cursor-pointer"
              >
                {copiedKey === 'manifest' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    Manifest URL copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Manifest URL
                  </>
                )}
              </button>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 space-y-1.5">
              <div className="font-semibold">Steps for APK / Google Play Store:</div>
              <p>
                1. First <strong>Publish</strong> this app so you get your permanent HTTPS URL (do not use the temporary dev preview).
              </p>
              <p>
                2. Paste the published URL above and click <strong>Download APK / .AAB (PWABuilder)</strong> → <strong>Package for Stores → Android → Generate Package → Download</strong>.
              </p>
              <p>
                3. Unzip the download: share <code>.apk</code> directly for sideloading, or upload <code>.aab</code> to <strong>Google Play Console</strong> (note: add <code>assetlinks.json</code> to remove the browser bar, and provide a test <code>@britindia.com</code> login for Play Store review or use Managed Google Play for internal staff).
              </p>
            </div>

            {/* IT CLI option */}
            <details className="rounded-lg border border-slate-200 bg-slate-50">
              <summary className="px-3.5 py-2.5 text-xs font-semibold text-slate-700 cursor-pointer flex items-center gap-2 select-none">
                <Terminal className="w-3.5 h-3.5 text-slate-500" />
                For IT Teams: Build APK with Bubblewrap CLI
              </summary>
              <div className="px-3.5 pb-3 pt-1 space-y-2 border-t border-slate-200">
                <p className="text-xs text-slate-600">
                  Run locally with Node.js and Android SDK to generate a custom-signed APK:
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 min-w-0 overflow-x-auto bg-slate-900 text-slate-100 rounded px-2.5 py-2 text-[11px] font-mono whitespace-nowrap">
                    {bubblewrapCmd}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(bubblewrapCmd, 'cli')}
                    className="min-h-[32px] px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedKey === 'cli' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </details>
          </section>
        </div>
      </div>
    </div>
  );
}
