/**
 * Browser Web Push & Echo Test Notification Utility (Service Worker PWA Supported)
 */

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    alert('Seu navegador não suporta Notificações Push.');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  alert('As notificações estão bloqueadas no seu navegador. Habilite nas configurações do navegador.');
  return false;
}

export function sendEchoTestNotification(
  egoResistancePattern: string,
  counterAttackCommand: string
): boolean {
  if (!('Notification' in window)) return false;

  if (Notification.permission === 'granted') {
    const title = '🧪 Teste do Eco - Égrégora Lotus';
    const body = `⚠️ RESISTÊNCIA: ${egoResistancePattern.slice(0, 100)}...\n⚡ CONTRA-ATAQUE: ${counterAttackCommand.slice(0, 100)}`;

    try {
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.ready.then((reg) => {
          reg.showNotification(title, {
            body,
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            tag: 'echo-test-alert',
            data: { url: '/app/checkin' }
          });
        }).catch(() => {
          new Notification(title, { body, icon: '/favicon.ico', tag: 'echo-test-alert' });
        });
      } else {
        const notification = new Notification(title, {
          body,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: 'echo-test-alert',
          requireInteraction: true,
        });

        notification.onclick = () => {
          window.focus();
          notification.close();
        };
      }

      return true;
    } catch (e) {
      console.error('Erro ao disparar notificação:', e);
      return false;
    }
  }

  return false;
}

/**
 * Sends a polite, clear, and impactful inactivity alert push notification via Service Worker PWA
 */
export function sendInactivityPushNotification(
  daysInactive: number,
  decayPercent: number,
  effectiveCoherence: number
): boolean {
  if (!('Notification' in window)) return false;

  if (Notification.permission === 'granted') {
    const title = '⚡ Alerta de Campo Quântico - Égrégora Lotus';
    const body = `Notamos que você está há ${daysInactive} dias sem registrar sua frequência.\nSeu Salto Quântico está em declínio (-${decayPercent}% de Coerência).\nReancore sua Persona B hoje!`;

    try {
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.ready.then((reg) => {
          reg.showNotification(title, {
            body,
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            tag: 'inactivity-quantum-alert',
            data: { url: '/app' }
          });
        }).catch(() => {
          new Notification(title, { body, icon: '/favicon.ico', tag: 'inactivity-quantum-alert' });
        });
      } else {
        const notification = new Notification(title, {
          body,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: 'inactivity-quantum-alert',
          requireInteraction: true,
        });

        notification.onclick = () => {
          window.focus();
          notification.close();
        };
      }

      return true;
    } catch (e) {
      console.error('Erro ao disparar notificação de inatividade:', e);
      return false;
    }
  }

  return false;
}

/**
 * Checks if current local time matches any scheduled strategic times
 */
export function isScheduledTimeNow(scheduledTimes: string[] = ['09:00', '14:00', '20:00']): boolean {
  const now = new Date();
  const currentHours = String(now.getHours()).padStart(2, '0');
  const currentMinutes = String(now.getMinutes()).padStart(2, '0');
  const currentTime = `${currentHours}:${currentMinutes}`;

  return scheduledTimes.includes(currentTime);
}
