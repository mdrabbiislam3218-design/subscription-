import { MaintenanceConfig } from '../types';

export const MAINTENANCE_STORAGE_KEY = 'netzenbd_site_maintenance';
export const MAINTENANCE_PRODUCT_DOC_ID = 'site-maintenance-config';
export const MAINTENANCE_PRODUCT_CATEGORY = '__site_maintenance__';

export const DEFAULT_MAINTENANCE_CONFIG: MaintenanceConfig = {
  enabled: false,
  title: 'ওয়েবসাইট আপডেট ও রক্ষণাবেক্ষণের কাজ চলছে',
  message:
    'আমাদের প্রিয় গ্রাহকদের আরও দ্রুত ও উন্নত সেবা দেওয়ার জন্য ওয়েবসাইটে নতুন প্রোডাক্ট ও সিস্টেম আপগ্রেডের কাজ চলছে। নির্ধারিত সময় শেষে ওয়েবসাইটটি অটোমেটিক পুনরায় চালু হয়ে যাবে।',
  reasonTag: 'সিস্টেম আপডেট',
  startsAt: '',
  endsAt: '',
  durationMinutes: 60,
  updatedAt: '',
  updatedBy: ''
};

export function maintenanceToProductPayload(config: MaintenanceConfig) {
  return {
    id: MAINTENANCE_PRODUCT_DOC_ID,
    name: (config.title || DEFAULT_MAINTENANCE_CONFIG.title).slice(0, 200),
    category: MAINTENANCE_PRODUCT_CATEGORY,
    price: Math.min(43200, Math.max(0, Math.round(Number(config.durationMinutes) || 0))),
    originalPrice: 0,
    rating: 5,
    reviewsCount: 0,
    soldCount: 0,
    image: (config.updatedAt || new Date().toISOString()).slice(0, 1024),
    description: (config.message || DEFAULT_MAINTENANCE_CONFIG.message).slice(0, 1000),
    badge: (config.reasonTag || DEFAULT_MAINTENANCE_CONFIG.reasonTag).slice(0, 64),
    features: [(config.updatedBy || 'Admin').slice(0, 128)],
    inStock: Boolean(config.enabled),
    warranty: (config.startsAt || '').slice(0, 128),
    deliveryType: (config.endsAt || '').slice(0, 64),
    productType: 'note' as const
  };
}

export function productPayloadToMaintenance(data: Record<string, any>): MaintenanceConfig {
  return {
    enabled: Boolean(data.inStock),
    title: typeof data.name === 'string' && data.name ? data.name : DEFAULT_MAINTENANCE_CONFIG.title,
    message:
      typeof data.description === 'string' && data.description
        ? data.description
        : DEFAULT_MAINTENANCE_CONFIG.message,
    reasonTag:
      typeof data.badge === 'string' && data.badge
        ? data.badge
        : DEFAULT_MAINTENANCE_CONFIG.reasonTag,
    startsAt: typeof data.warranty === 'string' ? data.warranty : '',
    endsAt: typeof data.deliveryType === 'string' ? data.deliveryType : '',
    durationMinutes: typeof data.price === 'number' ? data.price : 60,
    updatedAt: typeof data.image === 'string' ? data.image : '',
    updatedBy:
      Array.isArray(data.features) && typeof data.features[0] === 'string'
        ? data.features[0]
        : 'Admin'
  };
}

export const MAINTENANCE_REASON_PRESETS = [
  {
    tag: 'সিস্টেম আপডেট',
    title: 'ওয়েবসাইট আপডেট ও রক্ষণাবেক্ষণের কাজ চলছে',
    message:
      'আমাদের প্রিয় গ্রাহকদের আরও দ্রুত ও উন্নত সেবা দেওয়ার জন্য ওয়েবসাইটে নতুন ফিচার ও সিস্টেম আপগ্রেডের কাজ চলছে। নির্ধারিত সময় শেষে ওয়েবসাইটটি অটোমেটিক পুনরায় চালু হয়ে যাবে।'
  },
  {
    tag: 'নতুন প্রোডাক্ট যোগ করা হচ্ছে',
    title: 'নতুন সাবস্ক্রিপশন ও প্রোডাক্ট আপডেট চলছে',
    message:
      'স্টোরে নতুন ডিজিটাল প্রোডাক্ট, অফার ও প্রাইস আপডেট যুক্ত করা হচ্ছে। কাজ শেষ হলেই আপনারা আগের মতোই অর্ডার করতে পারবেন।'
  },
  {
    tag: 'সার্ভার ও সিকিউরিটি আপগ্রেড',
    title: 'সার্ভার মেইনটেন্যান্স ও সিকিউরিটি আপগ্রেড চলছে',
    message:
      'ওয়েবসাইটের স্পিড ও নিরাপত্তা আরও শক্তিশালী করার জন্য জরুরি সার্ভার মেইনটেন্যান্স কাজ চলছে। সাময়িক অসুবিধার জন্য আমরা আন্তরিকভাবে দুঃখিত।'
  },
  {
    tag: 'পেমেন্ট সিস্টেম আপডেট',
    title: 'পেমেন্ট ও ডেলিভারি সিস্টেম আপডেট চলছে',
    message:
      'বিকাশ ভেরিফিকেশন ও অর্ডার ডেলিভারি সিস্টেম আরও দ্রুত করার জন্য আপডেট চলছে। জরুরি অর্ডারের জন্য WhatsApp-এ যোগাযোগ করুন।'
  }
];

export function isMaintenanceCurrentlyActive(
  config: MaintenanceConfig | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!config || !config.enabled) return false;

  const startMs = config.startsAt ? Date.parse(config.startsAt) : NaN;
  const updatedMs = config.updatedAt ? Date.parse(config.updatedAt) : NaN;
  const endMs = config.endsAt ? Date.parse(config.endsAt) : NaN;

  // Only delay activation if admin intentionally scheduled >2 minutes after saving
  const isExplicitFutureSchedule =
    !Number.isNaN(startMs) &&
    (Number.isNaN(updatedMs) || startMs - updatedMs > 120000);

  if (isExplicitFutureSchedule && nowMs < startMs) {
    return false;
  }
  if (!Number.isNaN(endMs) && nowMs >= endMs) {
    return false;
  }
  return true;
}

export function isMaintenanceExpired(
  config: MaintenanceConfig | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!config || !config.enabled || !config.endsAt) return false;
  const endMs = Date.parse(config.endsAt);
  return !Number.isNaN(endMs) && nowMs >= endMs;
}

export interface CountdownParts {
  hasCountdown: boolean;
  expired: boolean;
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  progressPercent: number;
}

export function getCountdownParts(
  startsAt: string,
  endsAt: string,
  nowMs: number = Date.now()
): CountdownParts {
  if (!endsAt) {
    return {
      hasCountdown: false,
      expired: false,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      progressPercent: 0
    };
  }

  const endMs = Date.parse(endsAt);
  if (Number.isNaN(endMs)) {
    return {
      hasCountdown: false,
      expired: false,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      progressPercent: 0
    };
  }

  const remainingMs = Math.max(0, endMs - nowMs);
  const expired = remainingMs <= 0;

  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  let progressPercent = 0;
  const startMs = startsAt ? Date.parse(startsAt) : NaN;
  if (!Number.isNaN(startMs) && endMs > startMs) {
    const elapsed = Math.max(0, Math.min(endMs - startMs, nowMs - startMs));
    progressPercent = Math.round((elapsed / (endMs - startMs)) * 100);
  }

  return {
    hasCountdown: true,
    expired,
    totalMs: remainingMs,
    days,
    hours,
    minutes,
    seconds,
    progressPercent
  };
}

export function formatBengaliDateTime(isoString: string): string {
  if (!isoString) return 'নির্ধারিত নয়';
  const ms = Date.parse(isoString);
  if (Number.isNaN(ms)) return 'নির্ধারিত নয়';

  try {
    return new Intl.DateTimeFormat('bn-BD', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Dhaka'
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleString();
  }
}

export function formatBengaliTimeOnly(isoString: string): string {
  if (!isoString) return '';
  const ms = Date.parse(isoString);
  if (Number.isNaN(ms)) return '';

  try {
    return new Intl.DateTimeFormat('bn-BD', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Dhaka'
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}

export function formatDurationLabel(minutes: number): string {
  const safeMin = Math.max(0, Math.round(minutes));
  if (safeMin === 0) return 'ম্যানুয়াল (নির্দিষ্ট সময় ছাড়া)';
  const hrs = Math.floor(safeMin / 60);
  const mins = safeMin % 60;
  if (hrs > 0 && mins > 0) return `${hrs} ঘণ্টা ${mins} মিনিট`;
  if (hrs > 0) return `${hrs} ঘণ্টা`;
  return `${mins} মিনিট`;
}

export function toLocalDateTimeInputValue(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
