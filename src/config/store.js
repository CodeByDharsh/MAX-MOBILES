export const ADMIN_WHATSAPP_NUMBER = '917305685950';
export const ADMIN_PHONE_DISPLAY = '+91 73056 85950';
export const ADMIN_PHONE_TEL = 'tel:+917305685950';
export const SUPPORT_EMAIL = 'maxmobilescv@gmail.com';
export const STORE_ADDRESS_OMR =
  '399A, OMR Main Road, OMR Service Road, Chennai – 600096, Tamil Nadu, India.';
export const STORE_HOURS_DAILY = '10:00 AM – 10:00 PM (Daily)';

export function buildAdminWhatsAppUrl(message) {
  return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
