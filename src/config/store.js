export const ADMIN_WHATSAPP_NUMBER = '917305685950';
export const ADMIN_PHONE_DISPLAY = '+91 73056 85950';
export const ADMIN_PHONE_TEL = 'tel:+917305685950';

export function buildAdminWhatsAppUrl(message) {
  return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
