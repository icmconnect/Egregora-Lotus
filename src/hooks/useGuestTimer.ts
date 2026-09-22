import { useState, useEffect, useCallback } from 'react';
import { useAppContext, isAdminEmail } from '../context/AppContext';

// Total trial time for visitors: 15 minutes (900 seconds)
export const GUEST_TRIAL_DURATION_SECONDS = 15 * 60;

const STORAGE_KEY_START = 'quantum_guest_start_time';
const STORAGE_KEY_EXPIRED = 'quantum_guest_expired';

export function useGuestTimer() {
  const { user, userProfile, isMasterAdmin } = useAppContext();

  // Determine if active user is a guest / visitor
  const isGuest = Boolean(
    !isMasterAdmin && 
    !isAdminEmail(user?.email || userProfile?.email) && 
    (user?.isAnonymous || userProfile?.isAnonymous || userProfile?.plan === 'visitante')
  );

  const [timeLeft, setTimeLeft] = useState<number>(() => {
    if (!isGuest) return GUEST_TRIAL_DURATION_SECONDS;
    
    if (localStorage.getItem(STORAGE_KEY_EXPIRED) === 'true') {
      return 0;
    }

    const storedStart = localStorage.getItem(STORAGE_KEY_START);
    if (!storedStart) {
      localStorage.setItem(STORAGE_KEY_START, Date.now().toString());
      return GUEST_TRIAL_DURATION_SECONDS;
    }

    const startTime = parseInt(storedStart, 10);
    const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
    const remaining = Math.max(0, GUEST_TRIAL_DURATION_SECONDS - elapsedSeconds);
    return remaining;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isGuest) {
      setTimeLeft(GUEST_TRIAL_DURATION_SECONDS);
      return;
    }

    // Initialize timer if not present
    let storedStart = localStorage.getItem(STORAGE_KEY_START);
    if (!storedStart) {
      storedStart = Date.now().toString();
      localStorage.setItem(STORAGE_KEY_START, storedStart);
    }

    const interval = setInterval(() => {
      const startTime = parseInt(storedStart || '0', 10);
      const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, GUEST_TRIAL_DURATION_SECONDS - elapsedSeconds);

      setTimeLeft(remaining);

      if (remaining <= 0) {
        localStorage.setItem(STORAGE_KEY_EXPIRED, 'true');
        setIsModalOpen(true);
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isGuest]);

  const isExpired = isGuest && timeLeft <= 0;

  // Format mm:ss
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  const progressPercent = Math.min(100, Math.max(0, (timeLeft / GUEST_TRIAL_DURATION_SECONDS) * 100));

  const triggerUpsell = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    // Only allow closing if timer hasn't expired completely
    if (!isExpired) {
      setIsModalOpen(false);
    }
  }, [isExpired]);

  return {
    isGuest,
    timeLeft,
    isExpired,
    formattedTime,
    progressPercent,
    isModalOpen,
    setIsModalOpen,
    triggerUpsell,
    closeModal
  };
}
