'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { loadWhopElements } from '@whop/embedded-components-vanilla-js';
import { ChatElement, ChatSession, Elements } from '@whop/embedded-components-react-js';
import { C } from '@/components/gigflow/design-system';

const CHAT_READY_TIMEOUT_MS = 15_000;

export interface WhopChatEmbedProps {
  channelId: string;
  /** When provided and Whop auth is not available, we call this and render nothing so the parent can show fallback chat (e.g. Supabase). */
  onAuthRequired?: () => void;
}

/**
 * Embeds Whop live chat for a DM channel. Uses /api/chat/token for auth.
 * See docs/WHOP_CHAT_SETUP.md.
 */
export function WhopChatEmbed({ channelId, onAuthRequired }: WhopChatEmbedProps) {
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [elements, setElements] = useState<Awaited<ReturnType<typeof loadWhopElements>> | null>(null);
  const [showSlowHint, setShowSlowHint] = useState(false);
  const [chatReady, setChatReady] = useState(false);
  const [tokenOk, setTokenOk] = useState<boolean | null>(null);
  const [tokenProbeStatus, setTokenProbeStatus] = useState<number | null>(null);
  const [cachedToken, setCachedToken] = useState<string | null>(null);

  useEffect(() => {
    loadWhopElements({ environment: 'production' }).then(setElements);
  }, []);

  // Probe token and cache it so we can pass a token string to the session (embed may never call getToken)
  useEffect(() => {
    let cancelled = false;
    fetch('/api/chat/token', { credentials: 'include' })
      .then(async (res) => {
        if (cancelled) return;
        setTokenProbeStatus(res.status);
        setTokenOk(res.ok);
        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          if (data?.token && !cancelled) setCachedToken(data.token);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTokenProbeStatus(0);
          setTokenOk(false);
        }
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (chatReady || !elements) return;
    const t = setTimeout(() => setShowSlowHint(true), CHAT_READY_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [chatReady, elements]);

  const getToken = useCallback(async () => {
    try {
      const response = await fetch('/api/chat/token', { credentials: 'include' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'No token');
      if (!data.token) throw new Error('No token');
      return data.token;
    } catch (err) {
      setTokenError(err instanceof Error ? err.message : 'Could not load chat.');
      throw err;
    }
  }, []);

  const chatOptions = useMemo(() => ({ channelId }), [channelId]);

  // No auth token = chat cannot mount the user.
  const needAuth =
    tokenProbeStatus === 401 ||
    tokenProbeStatus === 403 ||
    tokenProbeStatus === 503 ||
    tokenProbeStatus === 0 ||
    tokenError;

  // Let parent show fallback chat (e.g. Supabase) when Whop auth isn't available.
  useEffect(() => {
    if (needAuth && onAuthRequired) onAuthRequired();
  }, [needAuth, onAuthRequired]);

  if (tokenError || needAuth) {
    if (onAuthRequired) return null;
    const message =
      tokenProbeStatus === 401
        ? 'Sign in to use chat.'
        : tokenProbeStatus === 403 || tokenError
          ? 'Chat needs your Whop account. Link it once in Account Settings to use chat.'
          : tokenProbeStatus === 503 || tokenProbeStatus === 0
            ? 'Chat is temporarily unavailable.'
            : tokenError || 'Chat needs authentication.';
    const showAccountLink = tokenProbeStatus === 401 || tokenProbeStatus === 403 || tokenError;
    return (
      <div
        className="flex flex-1 flex-col items-center justify-center p-6 gap-3"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.border}` }}
      >
        <p className="text-center text-sm" style={{ color: C.muted }}>
          {message}
        </p>
        {showAccountLink && (
          <Link
            href="/account/settings"
            className="text-sm font-medium underline"
            style={{ color: C.brand }}
          >
            Account Settings
          </Link>
        )}
      </div>
    );
  }

  if (!elements) {
    return (
      <div
        className="flex flex-1 items-center justify-center p-6"
        style={{ backgroundColor: C.surface, color: C.muted }}
      >
        <p className="text-sm">Loading Whop chat…</p>
      </div>
    );
  }

  // Only mount chat when we have (or can get) an auth token
  return (
    <div className="flex flex-1 flex-col min-h-0">
      {showSlowHint && !chatReady && (
        <div
          className="flex-shrink-0 px-3 py-2 text-xs"
          style={{ backgroundColor: 'rgba(234,179,8,0.1)', borderBottom: `1px solid ${C.border}`, color: C.muted }}
        >
          {tokenOk === false ? (
            <>
              Chat needs a Whop account.{' '}
              <Link href="/account/settings" className="underline" style={{ color: C.brand }}>
                Link Whop in Account Settings
              </Link>
              .
            </>
          ) : (
            <>Chat is taking longer than usual. Try refreshing the page.</>
          )}
        </div>
      )}
      <div className="flex-1 min-h-0">
        <Elements elements={elements}>
          <ChatSession token={cachedToken ?? getToken}>
            <ChatElement
              options={chatOptions}
              style={{ height: '100%', width: '100%' }}
              fallback={
                <div
                  className="flex items-center justify-center p-6"
                  style={{ backgroundColor: C.surface, color: C.muted }}
                >
                  <p className="text-sm">Connecting to chat…</p>
                </div>
              }
              onReady={() => setChatReady(true)}
            />
          </ChatSession>
        </Elements>
      </div>
    </div>
  );
}
