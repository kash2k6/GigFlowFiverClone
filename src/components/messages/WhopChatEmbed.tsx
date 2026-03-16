'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { loadWhopElements } from '@whop/embedded-components-vanilla-js';
import { ChatElement, ChatSession, Elements } from '@whop/embedded-components-react-js';
import type { ChatElementOptions } from '@whop/embedded-components-vanilla-js/types';
import { C } from '@/components/gigflow/design-system';

export interface WhopChatEmbedProps {
  channelId: string;
  /** When provided and Whop auth is not available, we call this and render nothing so the parent can show fallback chat (e.g. Supabase). */
  onAuthRequired?: () => void;
}

/**
 * Embeds Whop live chat — matches Whop docs: https://docs.whop.com/developer/guides/chat/quickstart
 * Token endpoint: https://docs.whop.com/developer/guides/chat/authentication#token-endpoint
 */
export function WhopChatEmbed({ channelId, onAuthRequired }: WhopChatEmbedProps) {
  const [elements, setElements] = useState<Awaited<ReturnType<typeof loadWhopElements>> | null>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [tokenDebug, setTokenDebug] = useState<{ status: number; body: string } | null>(null);

  const whopEnv = (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_WHOP_ENVIRONMENT) || 'production';
  useEffect(() => {
    loadWhopElements({ environment: whopEnv as 'production' | 'sandbox' }).then(setElements);
  }, [whopEnv]);

  // Probe token on mount so we can show status/error immediately (see what the error is)
  useEffect(() => {
    let cancelled = false;
    fetch('/api/token', { credentials: 'include' })
      .then(async (res) => {
        if (cancelled) return;
        const data = await res.json().catch(() => ({}));
        const body = res.ok ? JSON.stringify({ ok: true }) : JSON.stringify(data, null, 2);
        setTokenDebug({ status: res.status, body });
      })
      .catch(() => {
        if (!cancelled) setTokenDebug({ status: 0, body: 'Network error' });
      });
    return () => { cancelled = true; };
  }, []);

  const getToken = useCallback(async () => {
    try {
      const response = await fetch('/api/token', { credentials: 'include' });
      const data = await response.json().catch(() => ({}));
      setTokenDebug({
        status: response.status,
        body:
          response.ok && (data as { token?: string }).token
            ? JSON.stringify({ token: '[redacted]', ok: true }, null, 2)
            : JSON.stringify(data, null, 2),
      });
      if (!response.ok) throw new Error((data as { error?: string }).error || `HTTP ${response.status}`);
      const token = (data as { token?: string }).token;
      if (!token) throw new Error('No token in response');
      setTokenError(null);
      return token;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not load chat';
      setTokenError(msg);
      throw err;
    }
  }, []);

  const chatOptions: ChatElementOptions = useMemo(
    () => ({ channelId }),
    [channelId],
  );

  const needAuth =
    tokenDebug?.status === 401 ||
    tokenDebug?.status === 403 ||
    tokenDebug?.status === 503 ||
    tokenError;

  useEffect(() => {
    if (needAuth && onAuthRequired) onAuthRequired();
  }, [needAuth, onAuthRequired]);

  if (!elements) {
    return (
      <div className="flex flex-1 items-center justify-center p-6" style={{ backgroundColor: C.surface, color: C.muted }}>
        <p className="text-sm">Loading Whop chat…</p>
      </div>
    );
  }

  if (needAuth && onAuthRequired) return null;

  return (
    <div className="flex flex-1 flex-col min-h-0">
      {/* Always show status so we can see token + channel (no error = nothing was obvious) */}
      {tokenDebug && (
        <div
          className="flex-shrink-0 mx-2 mt-2 px-3 py-1.5 rounded-lg text-xs font-mono border"
          style={{
            backgroundColor: tokenDebug.status === 200 ? '#f0fdf4' : '#fef2f2',
            borderColor: tokenDebug.status === 200 ? '#86efac' : '#fecaca',
            color: '#1f2937',
          }}
        >
          <span>Token: {tokenDebug.status === 200 ? '200 ✓' : tokenDebug.status}</span>
          <span className="mx-2">·</span>
          <span>Channel: {channelId}</span>
          {tokenDebug.status === 200 && (
            <span className="block mt-1 text-[11px] opacity-80">No chat UI? Check DevTools → Console and → Issues (e.g. iframe/CSP).</span>
          )}
          {tokenError && (
            <>
              <span className="mx-2">·</span>
              <span style={{ color: '#b91c1c' }}>{tokenError}</span>
            </>
          )}
          {tokenDebug.status !== 200 && tokenDebug.body && (
            <pre className="mt-1.5 whitespace-pre-wrap break-all text-[11px]">{tokenDebug.body}</pre>
          )}
          {(tokenDebug.status === 403 || tokenDebug.status === 401) && (
            <Link href="/account/settings" className="inline-block mt-1.5 font-medium underline" style={{ color: C.brand }}>
              Link Whop in Account Settings →
            </Link>
          )}
        </div>
      )}

      {/* Give the embed a definite height; 100dvh broke inside the messages panel */}
      <div className="flex-1 min-h-0 flex flex-col" style={{ minHeight: 360 }}>
        <Elements elements={elements}>
          <ChatSession token={getToken}>
            <ChatElement
              options={chatOptions}
              style={{ height: '100%', minHeight: 360, width: '100%' }}
              fallback={
                <div className="flex items-center justify-center p-6" style={{ backgroundColor: C.surface, color: C.muted, minHeight: 360 }}>
                  <p className="text-sm">Connecting to chat…</p>
                </div>
              }
            />
          </ChatSession>
        </Elements>
      </div>
    </div>
  );
}
