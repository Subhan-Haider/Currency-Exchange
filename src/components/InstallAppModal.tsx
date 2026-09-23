import React from 'react';
import {
  X,
  Smartphone,
  Monitor,
  Apple,
  Share2,
  PlusSquare,
  CheckCircle2,
  Zap,
  WifiOff,
  Bell,
  Download
} from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  deferredPrompt: BeforeInstallPromptEvent | null;
  onInstallSuccess: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  onClose,
  deferredPrompt,
  onInstallSuccess,
}) => {
  const [isIOS, setIsIOS] = React.useState(false);
  const [isStandalone, setIsStandalone] = React.useState(false);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const userAgent = window.navigator.userAgent.toLowerCase();
      const isAppleMobile = /iphone|ipad|ipod/.test(userAgent);
      setIsIOS(isAppleMobile);

      // Check if already launched in standalone mode
      const isInStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      setIsStandalone(isInStandalone);
    }
  }, []);

  const handleNativeInstall = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        onInstallSuccess();
        onClose();
      }
    } catch (e) {
      console.warn('Native install prompt error', e);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25 flex-shrink-0">
              <Download className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                Install Currency Exchange App
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Add to your phone or computer for fast 1-tap access
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close install modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* If already running as installed app */}
          {isStandalone ? (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <h4 className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
                Already Running in App Mode!
              </h4>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                You are currently using the standalone installed version of Currency Exchange.
              </p>
            </div>
          ) : deferredPrompt ? (
            /* 1-Click Native Install Prompt */
            <div className="p-5 bg-gradient-to-b from-emerald-50 to-teal-50/40 dark:from-emerald-950/40 dark:to-slate-800/40 rounded-2xl border border-emerald-200 dark:border-emerald-800/80 text-center space-y-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
                <Zap className="w-3.5 h-3.5 text-emerald-600" />
                1-Click Installation Ready
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Install directly onto your home screen or desktop application drawer with a single click.
              </p>
              <button
                type="button"
                onClick={handleNativeInstall}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-bold text-sm shadow-md shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Install App Now</span>
              </button>
            </div>
          ) : (
            /* Manual instructions for platforms */
            <div className="space-y-4">
              {isIOS ? (
                /* iOS Safari instructions */
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                    <Apple className="w-4 h-4" />
                    <span>How to install on iPhone & iPad (Safari)</span>
                  </div>
                  <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-2 list-decimal list-inside pl-1">
                    <li className="leading-relaxed">
                      Tap the <strong className="text-slate-900 dark:text-white inline-flex items-center gap-1"><Share2 className="w-3.5 h-3.5 text-blue-500" /> Share button</strong> in Safari's bottom toolbar.
                    </li>
                    <li className="leading-relaxed">
                      Scroll down the share sheet and tap <strong className="text-slate-900 dark:text-white inline-flex items-center gap-1"><PlusSquare className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" /> "Add to Home Screen"</strong>.
                    </li>
                    <li className="leading-relaxed">
                      Tap <strong className="text-slate-900 dark:text-white">"Add"</strong> in the top-right corner to finish.
                    </li>
                  </ol>
                </div>
              ) : (
                /* Android / Chrome / Desktop instructions */
                <div className="space-y-3">
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                        <Smartphone className="w-4 h-4 text-emerald-500" />
                        <span>On Android (Chrome / Edge / Samsung Internet)</span>
                      </div>
                      <span className="text-[10px] font-mono bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                        tech.subhan.currencyexchange
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Tap the browser menu <strong className="text-slate-900 dark:text-white">(⋮ three dots)</strong> in the top-right corner, then tap <strong className="text-slate-900 dark:text-white">"Install app"</strong> or <strong className="text-slate-900 dark:text-white">"Add to Home screen"</strong>.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                      <Monitor className="w-4 h-4 text-emerald-500" />
                      <span>On Desktop (Mac, Windows, ChromeOS)</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Click the <strong className="text-slate-900 dark:text-white">Install icon (⊕)</strong> located on the right side of your browser's address bar, or click browser menu → <strong>"Install Currency Exchange..."</strong>.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Benefits Grid */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Why Install the App?
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                <Zap className="w-4 h-4 text-amber-500 mb-1.5" />
                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">Instant Access</h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Launches like a native app from dock or home screen without browser bars.
                </p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                <WifiOff className="w-4 h-4 text-emerald-500 mb-1.5" />
                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">Works Offline</h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Cached baseline rates let you convert currencies even without internet connection.
                </p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                <Bell className="w-4 h-4 text-blue-500 mb-1.5" />
                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">Rate Alerts</h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Keep tabs on USD/CAD target prices with sound chimes and notifications.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
