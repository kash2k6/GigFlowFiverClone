'use client';

import { useEffect, useCallback, useState } from 'react';
import { X } from 'lucide-react';

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

export function VerificationModal({ isOpen, onClose, onComplete }: VerificationModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState<boolean | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [startingVerification, setStartingVerification] = useState(false);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/sell/kyc/status');
      const data = await res.json();
      if (!res.ok) {
        setError('Could not load status. Please try again.');
        setLoading(false);
        return;
      }
      setVerified(data.verified);
      setStatus(data.status || null);
    } catch {
      setError('Failed to load status. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setVerified(null);
      setStatus(null);
      setError(null);
      fetchStatus();
    }
  }, [isOpen, fetchStatus]);

  const handleStartVerification = useCallback(async () => {
    setStartingVerification(true);
    try {
      const res = await fetch('/api/sell/onboard/link');
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.error === 'whop_not_configured'
          ? 'Verification is not configured. Please contact support.'
          : 'Could not start verification. Please try again.');
        setStartingVerification(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError('Failed to start verification. Please try again.');
      setStartingVerification(false);
    }
  }, []);

  const handleVerifiedClose = useCallback(() => {
    onClose();
    onComplete?.();
  }, [onClose, onComplete]);

  const handleClose = useCallback(() => {
    setVerified(null);
    setStatus(null);
    setError(null);
    onClose();
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={handleClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl shadow-xl"
        style={{ backgroundColor: 'var(--white)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex shrink-0 items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid var(--gray-200)' }}
        >
          <h2 className="text-lg font-semibold" style={{ color: 'var(--black)' }}>
            Verification status
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full p-2 transition-colors hover:bg-[var(--gray-100)]"
            aria-label="Close"
          >
            <X size={20} style={{ color: 'var(--gray-600)' }} />
          </button>
        </div>
        <div className="flex min-h-[320px] flex-col items-center justify-center gap-6 p-8">
          {loading && (
            <>
              <div
                className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--gray-200)]"
                style={{ borderTopColor: 'var(--primary)' }}
              />
              <p style={{ color: 'var(--gray-600)' }}>Checking status...</p>
            </>
          )}
          {error && !loading && (
            <>
              <p className="text-center text-sm" style={{ color: '#DC2626' }}>
                {error}
              </p>
              <button
                type="button"
                onClick={fetchStatus}
                className="rounded-full px-6 py-2 text-sm font-medium"
                style={{ backgroundColor: 'var(--primary)', color: 'white' }}
              >
                Try again
              </button>
            </>
          )}
          {!loading && !error && verified !== null && (
            <>
              {verified ? (
                <>
                  <div
                    className="flex h-16 w-16 items-center justify-center rounded-full"
                    style={{ backgroundColor: '#D1FAE5' }}
                  >
                    <span className="text-3xl">✓</span>
                  </div>
                  <div className="text-center">
                    <p className="font-medium" style={{ color: 'var(--black)' }}>
                      Verified
                    </p>
                    <p className="mt-1 text-sm" style={{ color: 'var(--gray-600)' }}>
                      Your identity has been verified. You can publish gigs.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifiedClose}
                    className="rounded-full px-6 py-2 text-sm font-medium"
                    style={{ backgroundColor: 'var(--primary)', color: 'white' }}
                  >
                    Done
                  </button>
                </>
              ) : (
                <>
                  <div className="text-center">
                    <p className="font-medium" style={{ color: 'var(--black)' }}>
                      Status: {status || 'not_started'}
                    </p>
                    <p className="mt-1 text-sm" style={{ color: 'var(--gray-600)' }}>
                      Complete identity verification to publish gigs and receive payouts.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleStartVerification}
                    disabled={startingVerification}
                    className="rounded-full px-6 py-2 text-sm font-medium disabled:opacity-70"
                    style={{ backgroundColor: 'var(--primary)', color: 'white' }}
                  >
                    {startingVerification ? 'Opening...' : 'Complete verification'}
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
