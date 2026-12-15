import { useCallback, useEffect, useRef, useState } from 'react';

import { normaliseUrl, type Settings } from '@/lib/settings';

export type SessionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export type SessionState = {
  status: SessionStatus;
  /** Last real error or status message. Never invented. */
  message: string;
  /** Round-trip time of the last successful health check, in ms. */
  latencyMs: number | null;
  /** What the server reported about itself, if anything. */
  serverInfo: string | null;
  /** When the last successful check happened. */
  checkedAt: number | null;
};

const INITIAL: SessionState = {
  status: 'disconnected',
  message: 'No authorized server connected.',
  latencyMs: null,
  serverInfo: null,
  checkedAt: null,
};

const TIMEOUT_MS = 12000;

/**
 * Real connection state machine. It only ever reports what an actual HTTPS request to
 * the owner's server returned. With no address configured, or on any failure, the state
 * is "not connected" — the app never pretends a cloud session exists.
 */
export function useSession(settings: Settings) {
  const [state, setState] = useState<SessionState>(INITIAL);
  const abortRef = useRef<AbortController | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const disconnect = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState(INITIAL);
  }, []);

  const connect = useCallback(async () => {
    const base = normaliseUrl(settings.serverUrl);
    if (!base) {
      setState({
        ...INITIAL,
        status: 'error',
        message: 'No server address set. Add your cloud Android server in Connection.',
      });
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    setState((prev) => ({
      ...prev,
      status: 'connecting',
      message: 'Contacting your server…',
      latencyMs: null,
    }));

    const started = Date.now();
    try {
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (settings.token.trim()) headers.Authorization = `Bearer ${settings.token.trim()}`;

      const response = await fetch(`${base}/health`, {
        method: 'GET',
        headers,
        signal: controller.signal,
      });
      const latencyMs = Date.now() - started;

      if (!mounted.current) return;

      if (!response.ok) {
        setState({
          status: 'error',
          message:
            response.status === 401 || response.status === 403
              ? `Server refused the token (HTTP ${response.status}). Check the access token.`
              : `Server answered HTTP ${response.status}. It is not ready for a session.`,
          latencyMs: null,
          serverInfo: null,
          checkedAt: Date.now(),
        });
        return;
      }

      let info: string | null = null;
      try {
        const body = (await response.json()) as Record<string, unknown>;
        const parts: string[] = [];
        if (typeof body.name === 'string') parts.push(body.name);
        if (typeof body.gpu === 'string') parts.push(`GPU: ${body.gpu}`);
        if (typeof body.ready === 'boolean') parts.push(body.ready ? 'ready' : 'not ready');
        info = parts.length ? parts.join(' · ') : null;
      } catch {
        info = null;
      }

      setState({
        status: 'connected',
        message: 'Connected to your server.',
        latencyMs,
        serverInfo: info,
        checkedAt: Date.now(),
      });
    } catch (error) {
      if (!mounted.current) return;
      const aborted = error instanceof Error && error.name === 'AbortError';
      setState({
        status: 'error',
        message: aborted
          ? `No answer within ${TIMEOUT_MS / 1000}s. The server is unreachable.`
          : 'Could not reach the server. Check the address and your connection.',
        latencyMs: null,
        serverInfo: null,
        checkedAt: Date.now(),
      });
    } finally {
      clearTimeout(timer);
    }
  }, [settings.serverUrl, settings.token]);

  /** Re-measures latency against the connected server without changing state. */
  const ping = useCallback(async (): Promise<number | null> => {
    const base = normaliseUrl(settings.serverUrl);
    if (!base) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const started = Date.now();
    try {
      const headers: Record<string, string> = {};
      if (settings.token.trim()) headers.Authorization = `Bearer ${settings.token.trim()}`;
      const response = await fetch(`${base}/health`, { headers, signal: controller.signal });
      if (!response.ok) return null;
      const ms = Date.now() - started;
      if (mounted.current) setState((prev) => ({ ...prev, latencyMs: ms, checkedAt: Date.now() }));
      return ms;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }, [settings.serverUrl, settings.token]);

  return { state, connect, disconnect, ping };
}

/** The URL the stream view loads once connected. */
export function streamUrl(settings: Settings): string {
  const base = normaliseUrl(settings.serverUrl);
  const path = settings.streamPath.startsWith('/') ? settings.streamPath : `/${settings.streamPath}`;
  const params = new URLSearchParams({
    res: settings.resolution,
    fps: String(settings.fps),
  });
  if (settings.token.trim()) params.set('token', settings.token.trim());
  return `${base}${path}?${params.toString()}`;
}
