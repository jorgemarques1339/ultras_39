import { Platform } from 'react-native';
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from '../config/supabase';
import { checkRateLimit, RATE_LIMIT_RULES } from '../utils/security';

// Chave pública VAPID (pública por natureza; pode também ser sobrescrita via EXPO_PUBLIC_VAPID_PUBLIC_KEY)
export const VAPID_PUBLIC_KEY =
  (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_VAPID_PUBLIC_KEY) ||
  'BNfWI99hZIr9Ca0uHj4Swm4PQN2a8DYFxfwxBLHB4o8gSZOSfgfK_NaODL2Vb6JlalN721rP0dV4WqK26ilMx0A';

export function isPushSupported() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  return (
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export function getNotificationPermissionState() {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return window.Notification.permission || 'default';
}

export function unlockAudioPlayback() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 150);
    return true;
  } catch (_) {
    return false;
  }
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function arrayBufferToBase64Url(buffer) {
  if (!buffer) return '';
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function getReadyServiceWorker() {
  let reg = await navigator.serviceWorker.getRegistration('/');
  if (!reg) {
    reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  }
  return navigator.serviceWorker.ready;
}

async function saveSubscriptionToSupabase(subscription, socioId = null) {
  if (!isSupabaseConfigured() || !subscription) {
    return { saved: false, error: 'Supabase não configurado.' };
  }

  const p256dh = arrayBufferToBase64Url(subscription.getKey('p256dh'));
  const auth = arrayBufferToBase64Url(subscription.getKey('auth'));
  if (!subscription.endpoint || !p256dh || !auth) {
    return { saved: false, error: 'Chaves de subscrição inválidas.' };
  }

  const payload = {
    endpoint: subscription.endpoint,
    p256dh,
    auth,
    socio_id: socioId ? String(socioId) : null,
    user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
    ativo: true,
    updated_at: new Date().toISOString(),
  };

  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/push_subscriptions?on_conflict=endpoint`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          Prefer: 'resolution=merge-duplicates,return=minimal',
        },
        body: JSON.stringify(payload),
      }
    );
    if (response.ok) return { saved: true };
    const errText = await response.text().catch(() => '');
    return { saved: false, error: `HTTP ${response.status}: ${errText.slice(0, 120)}` };
  } catch (err) {
    return { saved: false, error: err?.message || 'Erro de rede' };
  }
}

function isSameApplicationServerKey(subscription, expectedVapidKey) {
  try {
    const existingKeyBuffer = subscription?.options?.applicationServerKey;
    if (!existingKeyBuffer || !expectedVapidKey) return true;
    const existingBase64 = arrayBufferToBase64Url(existingKeyBuffer);
    const normalizedExpected = expectedVapidKey.replace(/=+$/, '');
    return existingBase64 === normalizedExpected;
  } catch (_) {
    return true;
  }
}

async function getOrCreateValidSubscription(registration) {
  if (!registration?.pushManager) return null;
  let subscription = await registration.pushManager.getSubscription();

  if (subscription && VAPID_PUBLIC_KEY && !isSameApplicationServerKey(subscription, VAPID_PUBLIC_KEY)) {
    await subscription.unsubscribe().catch(() => {});
    subscription = null;
  }

  if (!subscription && VAPID_PUBLIC_KEY) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
  }
  return subscription;
}

export async function registerPushSubscription(socioId = null) {
  if (!isPushSupported()) {
    return { ok: false, reason: 'unsupported' };
  }
  if (!checkRateLimit('push:register', RATE_LIMIT_RULES.pushRegister).allowed) {
    return { ok: false, reason: 'rate_limited' };
  }

  try {
    const permission = await window.Notification.requestPermission();
    if (permission !== 'granted') {
      return { ok: false, reason: 'denied' };
    }

    const registration = await getReadyServiceWorker();
    if (!VAPID_PUBLIC_KEY) {
      return { ok: true, pendingVapid: true };
    }

    const subscription = await getOrCreateValidSubscription(registration);
    if (!subscription) {
      return { ok: false, reason: 'subscription_failed' };
    }

    const saveRes = await saveSubscriptionToSupabase(subscription, socioId);
    if (!saveRes.saved) {
      return { ok: false, reason: saveRes.error || 'save_failed' };
    }
    return { ok: true, saved: true };
  } catch (err) {
    return { ok: false, reason: err?.message || 'error' };
  }
}

/**
 * Sincroniza silenciosamente a subscrição Push existente (e o `socio_id`, se autenticado)
 * sem pedir nova permissão, garantindo que o registo na Supabase está ativo e com a VAPID key atual.
 */
export async function syncPushSubscriptionSocio(socioId = null) {
  if (!isPushSupported()) return false;
  try {
    if (window.Notification.permission !== 'granted') return false;
    const registration = await getReadyServiceWorker();
    const subscription = await getOrCreateValidSubscription(registration);
    if (!subscription) return false;
    const res = await saveSubscriptionToSupabase(subscription, socioId);
    return Boolean(res?.saved);
  } catch (_) {
    return false;
  }
}

export async function checkPushSubscriptionStatus() {
  if (!isPushSupported()) return { active: false, reason: 'unsupported' };
  try {
    if (window.Notification.permission !== 'granted') {
      return { active: false, reason: window.Notification.permission };
    }
    const registration = await navigator.serviceWorker.getRegistration('/');
    const subscription = await registration?.pushManager?.getSubscription();
    return { active: Boolean(subscription) };
  } catch (_) {
    return { active: false, reason: 'error' };
  }
}

export async function unregisterPushSubscription() {
  if (!isPushSupported()) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration('/');
    const subscription = await registration?.pushManager?.getSubscription();
    if (subscription) {
      const endpoint = subscription.endpoint;
      await subscription.unsubscribe().catch(() => {});
      if (isSupabaseConfigured() && endpoint) {
        await fetch(
          `${SUPABASE_URL}/rest/v1/push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`,
          {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              apikey: SUPABASE_ANON_KEY,
              Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({ ativo: false, updated_at: new Date().toISOString() }),
          }
        ).catch(() => {});
      }
    }
  } catch (_) {}
}
