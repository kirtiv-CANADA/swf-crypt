import { useEffect, useState } from 'react';

interface RufflePlayerInstance {
  load: (options: string | { url: string; allowScriptAccess?: boolean }) => Promise<void> | void;
}

interface RufflePlayerElement extends HTMLElement {
  ruffle?: () => RufflePlayerInstance;
  load?: (options: string | { url: string; allowScriptAccess?: boolean }) => Promise<void> | void;
}

interface RuffleConfig {
  publicPath?: string;
  polyfills?: boolean;
  autoplay?: 'auto' | 'on' | 'off';
}

interface RufflePublicApi {
  newest?: () => { createPlayer?: () => RufflePlayerElement };
  createPlayer?: () => RufflePlayerElement;
}

declare global {
  interface Window {
    RufflePlayer?: RuffleConfig | RufflePublicApi;
    __swfCryptRuffleScriptPromise?: Promise<void>;
  }
}

function loadRuffleScript(): Promise<void> {
  const existingApi = window.RufflePlayer as RufflePublicApi | undefined;
  if (existingApi && (typeof existingApi.newest === 'function' || typeof existingApi.createPlayer === 'function')) {
    return Promise.resolve();
  }
  if (window.__swfCryptRuffleScriptPromise) {
    return window.__swfCryptRuffleScriptPromise;
  }

  window.RufflePlayer = {
    ...(typeof window.RufflePlayer === 'object' && window.RufflePlayer !== null ? window.RufflePlayer : {}),
    publicPath: '/ruffle/',
    polyfills: false,
    autoplay: 'on',
  };

  window.__swfCryptRuffleScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-ruffle-loader="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load /ruffle/ruffle.js')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = '/ruffle/ruffle.js';
    script.async = true;
    script.dataset.ruffleLoader = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load /ruffle/ruffle.js'));
    document.body.appendChild(script);
  });

  return window.__swfCryptRuffleScriptPromise;
}

interface RufflePlayerProps {
  swfUrl: string | null;
  title: string;
}

export function RufflePlayer({ swfUrl, title }: RufflePlayerProps) {
  const [hostEl, setHostEl] = useState<HTMLDivElement | null>(null);
  const [loadedState, setLoadedState] = useState<{
    url: string | null;
    status: 'loading' | 'ready' | 'error';
    errorMessage: string | null;
  }>({
    url: null,
    status: 'loading',
    errorMessage: null,
  });

  useEffect(() => {
    if (!hostEl) return;

    hostEl.replaceChildren();

    if (!swfUrl) {
      return;
    }

    let cancelled = false;

    loadRuffleScript()
      .then(async () => {
        if (cancelled) return;

        const api = window.RufflePlayer as RufflePublicApi | undefined;
        const factory = api?.newest?.() ?? api;
        const player = factory?.createPlayer?.();

        if (!player) {
          throw new Error('Ruffle player factory unavailable');
        }

        player.style.width = '100%';
        player.style.height = '100%';
        player.style.display = 'block';

        hostEl.replaceChildren();
        hostEl.appendChild(player);

        const target = typeof player.ruffle === 'function' ? player.ruffle() : player;
        if (typeof target.load === 'function') {
          await target.load({ url: swfUrl, allowScriptAccess: false });
        }

        if (!cancelled) {
          setLoadedState({ url: swfUrl, status: 'ready', errorMessage: null });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadedState({
            url: swfUrl,
            status: 'error',
            errorMessage: err instanceof Error ? err.message : 'Unable to initialize Ruffle player',
          });
        }
      });

    return () => {
      cancelled = true;
      hostEl.replaceChildren();
    };
  }, [hostEl, swfUrl]);

  const activeStatus = !swfUrl
    ? 'idle'
    : loadedState.url === swfUrl
      ? loadedState.status
      : 'loading';

  const activeError = swfUrl && loadedState.url === swfUrl ? loadedState.errorMessage : null;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden shadow-lg">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/80 text-xs">
        <span className="font-semibold tracking-wide text-amber-300">RUFFLE SANDBOX // {title}</span>
        <span className="text-slate-400">
          {activeStatus === 'idle' && 'Static Preview Mode (No SWF Binary Attached)'}
          {activeStatus === 'loading' && 'Loading /ruffle/ruffle.js...'}
          {activeStatus === 'ready' && 'Playback Active'}
          {activeStatus === 'error' && 'Player Fallback'}
        </span>
      </div>

      <div className="relative aspect-video w-full bg-black flex items-center justify-center">
        <div ref={setHostEl} className="w-full h-full" />

        {activeStatus === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/90">
            <p className="text-sm font-medium text-slate-200">
              No live SWF stream attached for this demo entry.
            </p>
            <p className="mt-1.5 max-w-md text-xs text-slate-400">
              When connected to the backend with an uploaded SWF binary, self-hosted Ruffle loads from{' '}
              <code className="text-amber-300">/ruffle/ruffle.js</code> with script access disabled.
            </p>
          </div>
        )}

        {activeStatus === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/95">
            <p className="text-sm font-medium text-rose-300">Ruffle could not play this SWF</p>
            <p className="mt-1 text-xs text-slate-400">{activeError}</p>
          </div>
        )}
      </div>
    </div>
  );
}
