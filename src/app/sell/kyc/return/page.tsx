'use client';

import { useEffect } from 'react';

export default function KycReturnPage() {
  useEffect(() => {
    // When loaded in iframe (from modal), tell parent to close and refresh
    if (window.self !== window.top) {
      window.parent.postMessage({ type: 'whop-verification-complete' }, '*');
    } else if (window.opener) {
      // Loaded in popup - close popup
      window.opener.postMessage?.({ type: 'whop-verification-complete' }, '*');
      window.close();
    } else {
      // Loaded directly (e.g. full redirect) - navigate to KYC page
      window.location.href = '/sell/kyc';
    }
  }, []);

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center p-8"
      style={{ backgroundColor: 'var(--gray-100)' }}
    >
      <div
        className="rounded-2xl p-8 text-center"
        style={{ backgroundColor: 'var(--white)', maxWidth: '24rem' }}
      >
        <div
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full"
          style={{ backgroundColor: '#D1FAE5' }}
        >
          <span className="text-3xl">✓</span>
        </div>
        <h1 className="mb-2 text-xl font-bold" style={{ color: 'var(--black)' }}>
          Verification complete
        </h1>
        <p className="text-sm" style={{ color: 'var(--gray-600)' }}>
          You can close this window and return to gigflow.
        </p>
      </div>
    </div>
  );
}
