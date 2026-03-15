'use client';

import { useMemo } from 'react';
import { loadWhopElements } from '@whop/embedded-components-vanilla-js';
import { ChatElement, ChatSession, Elements } from '@whop/embedded-components-react-js';

/**
 * Embeds Whop live chat for a DM channel. Requires a valid user OAuth token
 * from /api/chat/token (see docs/WHOP_CHAT_SETUP.md). Falls back to Supabase
 * chat if token or channel is missing.
 */
export function WhopChatEmbed({ channelId }: { channelId: string }) {
  const elementsPromise = useMemo(() => loadWhopElements(), []);

  const getToken = async () => {
    const res = await fetch('/api/chat/token');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'No token');
    return data.token;
  };

  const chatOptions = useMemo(() => ({ channelId }), [channelId]);

  return (
    <Elements elements={elementsPromise}>
      <ChatSession token={getToken}>
        <ChatElement
          options={chatOptions}
          style={{ height: '100%', width: '100%', minHeight: 200 }}
        />
      </ChatSession>
    </Elements>
  );
}
