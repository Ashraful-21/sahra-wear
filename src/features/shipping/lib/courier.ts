export interface DispatchResult {
  provider: "direct_cod" | "contact_to_confirm";
  reference: string;
  instructionsEn: string;
  instructionsAr: string;
}

/**
 * Sahra Wear fulfillment adapter:
 * Uses direct Cash on Delivery (COD) and Contact-to-Confirm coordination
 * so our garments team can confirm sizing & delivery directly with customers.
 */
export function createDirectDispatch(
  orderNumber: string,
  mode: "cod" | "contact" = "cod",
): DispatchResult {
  if (mode === "contact") {
    return {
      provider: "contact_to_confirm",
      reference: `SW-CNT-${orderNumber}`,
      instructionsEn:
        "Our UAE garments team will contact you via WhatsApp/phone to confirm sizing, payment, and delivery slot.",
      instructionsAr:
        "سيتواصل معك فريق صحرا وير عبر واتساب أو الهاتف لتأكيد المقاس وطريقة الدفع وموعد التوصيل.",
    };
  }

  return {
    provider: "direct_cod",
    reference: `SW-COD-${orderNumber}`,
    instructionsEn:
      "Cash on Delivery dispatched via Sahra Wear UAE delivery. Pay in AED cash upon arrival.",
    instructionsAr:
      "تم تجهيز الطلب للدفع عند الاستلام داخل الإمارات. يرجى دفع المبلغ نقداً بالدرهم عند التوصيل.",
  };
}
