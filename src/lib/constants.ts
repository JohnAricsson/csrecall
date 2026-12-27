/**
 * Shared site-wide commercial & partner constants.
 * Single configurable source of truth for the Barqix Academy Offline Pack CTA.
 */
export const WHATSAPP_BUSINESS_NUMBER = "8801618620213";

export const WHATSAPP_OFFLINE_PACK_MESSAGE =
  "হ্যালো! আমি ২০০ টাকার ২টি PDF প্যাক (CSRecall Interview Vault — ৫০০ ইন্টারভিউ + ফুল CS Recall অফলাইন গাইড) নিতে চাই।";

export const WHATSAPP_OFFLINE_PACK_URL = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(WHATSAPP_OFFLINE_PACK_MESSAGE)}`;
