import { CartItem } from '../types';

export const PENDING_PAYMANT_CHECKOUT_KEY = 'netzenbd_paymant_pending_order';

export interface PendingPaymantCheckout {
  orderId: string;
  userId: string;
  date: string;
  createdAt: string;
  items: CartItem[];
  totalAmount: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
}

export interface PaymantVerifyResult {
  ok: boolean;
  verified: boolean;
  status: string;
  transaction_id: string;
  amount: number;
  payment_method: string;
  sender_number: string;
  message?: string;
}

export function savePendingCheckout(draft: PendingPaymantCheckout): void {
  try {
    localStorage.setItem(PENDING_PAYMANT_CHECKOUT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPendingCheckout(): PendingPaymantCheckout | null {
  try {
    const raw = localStorage.getItem(PENDING_PAYMANT_CHECKOUT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingPaymantCheckout;
    if (!parsed || !parsed.orderId || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingCheckout(): void {
  try {
    localStorage.removeItem(PENDING_PAYMANT_CHECKOUT_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

// Backward compatibility aliases
export const PENDING_EMONPAY_CHECKOUT_KEY = PENDING_PAYMANT_CHECKOUT_KEY;

export const PENDING_RESELLER_APP_KEY = 'netzenbd_reseller_pending_app';

export interface PendingResellerApp {
  id: string;
  uid: string;
  name: string;
  shopName: string;
  phone: string;
  volume: string;
  amount: number;
  createdAt: string;
}

export function savePendingResellerApp(draft: PendingResellerApp): void {
  try {
    localStorage.setItem(PENDING_RESELLER_APP_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPendingResellerApp(): PendingResellerApp | null {
  try {
    const raw = localStorage.getItem(PENDING_RESELLER_APP_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PendingResellerApp;
  } catch {
    return null;
  }
}

export function clearPendingResellerApp(): void {
  try {
    localStorage.removeItem(PENDING_RESELLER_APP_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export async function createPaymantCheckout(params: {
  fullname: string;
  email: string;
  amount: number;
  orderId: string;
  customerPhone: string;
  userId: string;
}): Promise<{ payment_url: string }> {
  const origin = window.location.origin;
  const basePath = window.location.pathname || '/';
  const cleanBase = `${origin}${basePath}`;
  const successUrl = `${cleanBase}?payment_status=success&order_id=${encodeURIComponent(params.orderId)}`;
  const cancelUrl = `${cleanBase}?payment_status=cancelled&order_id=${encodeURIComponent(params.orderId)}`;

  const res = await fetch('/api/paymant-checkout.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      fullname: params.fullname,
      email: params.email,
      amount: params.amount,
      orderId: params.orderId,
      success_url: successUrl,
      cancel_url: cancelUrl,
      webhook_url: `${origin}/api/paymant-webhook.php`,
      meta_data: {
        order_id: params.orderId,
        user_id: params.userId,
        phone: params.customerPhone
      }
    })
  });

  const data = (await res.json().catch(() => null)) as
    | { ok?: boolean; payment_url?: string; code?: string; message?: string }
    | null;

  if (!res.ok || !data?.payment_url) {
    throw new Error(
      data?.message || 'Paymant গেটওয়ে চালু করা যায়নি। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।'
    );
  }

  return { payment_url: data.payment_url };
}

export async function verifyPaymantPayment(
  transactionId: string
): Promise<PaymantVerifyResult> {
  const res = await fetch('/api/paymant-verify.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      transaction_id: transactionId
    })
  });

  const data = (await res.json().catch(() => null)) as Partial<PaymantVerifyResult> | null;
  if (!res.ok || !data) {
    return {
      ok: false,
      verified: false,
      status: 'ERROR',
      transaction_id: transactionId,
      amount: 0,
      payment_method: 'Paymant',
      sender_number: '',
      message: data?.message || 'পেমেন্ট ভেরিফাই করা যায়নি।'
    };
  }

  return {
    ok: Boolean(data.ok),
    verified: Boolean(data.verified),
    status: String(data.status || ''),
    transaction_id: String(data.transaction_id || transactionId),
    amount: Number(data.amount || 0),
    payment_method: String(data.payment_method || 'Paymant'),
    sender_number: String(data.sender_number || ''),
    message: data.message
  };
}

// Backward compatibility aliases
export const createEmonPayCheckout = createPaymantCheckout;
export const verifyEmonPayPayment = verifyPaymantPayment;
