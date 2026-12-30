export interface InfoPageSection {
  headingEn: string;
  headingAr: string;
  bodyEn: string;
  bodyAr: string;
}

export interface InfoPageData {
  slug: string;
  titleEn: string;
  titleAr: string;
  updatedEn: string;
  updatedAr: string;
  isDraftLegal?: boolean;
  sections: InfoPageSection[];
}

export const INFO_PAGES: InfoPageData[] = [
  {
    slug: "about",
    titleEn: "About Sahra Wear",
    titleAr: "عن صحرا وير",
    updatedEn: "December 2026",
    updatedAr: "ديسمبر 2026",
    sections: [
      {
        headingEn: "Modern Desert Luxury",
        headingAr: "أناقة صحراوية عصرية",
        bodyEn:
          "Sahra Wear is a UAE-born fashion house crafting modest, traditional, and contemporary garments for women, men, and kids. Our palette and silhouettes draw from sand, warm light, and Emirati heritage.",
        bodyAr:
          "صحرا وير دار أزياء إماراتية تقدم ملابس محتشمة وتقليدية وعصرية للنساء والرجال والأطفال، مستوحاة من الرمال والضوء والتراث الإماراتي.",
      },
      {
        headingEn: "Thoughtful Ordering",
        headingAr: "خدمة طلب مخصصة",
        bodyEn:
          "Because garments deserve the right fit, every customer can check out with Cash on Delivery across the UAE or contact our team directly via WhatsApp or phone for sizing and fabric guidance.",
        bodyAr:
          "نحرص على اختيار المقاس الأنسب لك، لذلك نوفر الدفع عند الاستلام في جميع الإمارات السبع مع إمكانية التواصل المباشر عبر واتساب أو الهاتف للاستشارة.",
      },
    ],
  },
  {
    slug: "shipping",
    titleEn: "UAE Delivery & Shipping",
    titleAr: "التوصيل والشحن داخل الإمارات",
    updatedEn: "Draft for review — December 2026",
    updatedAr: "مسودة للمراجعة — ديسمبر 2026",
    sections: [
      {
        headingEn: "Delivery Rates & Free Threshold",
        headingAr: "رسوم التوصيل والتوصيل المجاني",
        bodyEn:
          "Dubai, Sharjah, and Ajman: AED 20. Abu Dhabi, Umm Al Quwain, Ras Al Khaimah, and Fujairah: AED 30. Orders of AED 300 or more (after discounts) qualify for FREE UAE delivery.",
        bodyAr:
          "دبي والشارقة وعجمان: 20 درهماً. أبوظبي وأم القيوين ورأس الخيمة والفجيرة: 30 درهماً. التوصيل مجاني للطلبات بقيمة 300 درهم فأكثر بعد الخصم.",
      },
      {
        headingEn: "Payment Options",
        headingAr: "خيارات الدفع",
        bodyEn:
          "Cash on Delivery (COD) is available across all seven emirates. You may also contact us via WhatsApp or phone to confirm your order and delivery slot.",
        bodyAr:
          "يتوفر الدفع عند الاستلام في جميع الإمارات السبع، كما يمكنك التواصل معنا عبر واتساب أو الهاتف لتأكيد الطلب وموعد التوصيل.",
      },
    ],
  },
  {
    slug: "returns",
    titleEn: "Returns & Exchanges",
    titleAr: "الإرجاع والاستبدال",
    updatedEn: "Draft for review — December 2026",
    updatedAr: "مسودة للمراجعة — ديسمبر 2026",
    sections: [
      {
        headingEn: "Eligibility",
        headingAr: "شروط الإرجاع والاستبدال",
        bodyEn:
          "Unworn items with original tags may be exchanged or returned within 14 days of delivery. Custom-tailored garments and intimate items are final sale unless defective.",
        bodyAr:
          "يمكن استبدال أو إرجاع القطع غير المستخدمة مع بطاقاتها الأصلية خلال 14 يوماً من تاريخ الاستلام. لا يشمل ذلك القطع المفصّلة خصيصاً إلا في حال وجود عيب.",
      },
      {
        headingEn: "How to Request",
        headingAr: "كيفية تقديم الطلب",
        bodyEn:
          "Submit a return request from your Account Order page or contact our team on WhatsApp with your order number.",
        bodyAr:
          "يمكنك تقديم طلب الاستبدال أو الإرجاع من صفحة طلباتك في الحساب أو عبر التواصل معنا على واتساب مع رقم الطلب.",
      },
    ],
  },
  {
    slug: "size-guide",
    titleEn: "Size Guide",
    titleAr: "دليل المقاسات",
    updatedEn: "Draft for review — December 2026",
    updatedAr: "مسودة للمراجعة — ديسمبر 2026",
    sections: [
      {
        headingEn: "Abayas & Kanduras",
        headingAr: "العبايات والكندورة",
        bodyEn:
          "Traditional length sizes (50, 52, 54, 56, 58, 60) correspond to garment length in inches measured from the shoulder. Contact our team on WhatsApp if you are between sizes.",
        bodyAr:
          "مقاسات الطول التقليدية (50، 52، 54، 56، 58، 60) تمثل طول القطعة بالإنش من الكتف. تواصل معنا عبر واتساب إذا كنت متردداً بين مقاسين.",
      },
    ],
  },
  {
    slug: "privacy",
    titleEn: "Privacy Policy (Draft)",
    titleAr: "سياسة الخصوصية (مسودة)",
    updatedEn: "Draft for legal review — December 2026",
    updatedAr: "مسودة للمراجعة القانونية — ديسمبر 2026",
    isDraftLegal: true,
    sections: [
      {
        headingEn: "Data We Collect",
        headingAr: "البيانات التي نجمعها",
        bodyEn:
          "We collect your name, phone number, email (if provided), and UAE delivery address solely to process orders, provide customer support, and send order status notifications.",
        bodyAr:
          "نجمع الاسم ورقم الهاتف والبريد الإلكتروني وعنوان التوصيل داخل الإمارات لغرض تنفيذ الطلبات وتقديم الدعم وإرسال تحديثات الطلب فقط.",
      },
      {
        headingEn: "Your Rights",
        headingAr: "حقوقك",
        bodyEn:
          "In line with UAE Personal Data Protection Law (PDPL), you may request access, correction, or deletion of your personal data by contacting us.",
        bodyAr:
          "وفقاً لقانون حماية البيانات الشخصية في دولة الإمارات، يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها بالتواصل معنا.",
      },
    ],
  },
  {
    slug: "terms",
    titleEn: "Terms & Conditions (Draft)",
    titleAr: "الشروط والأحكام (مسودة)",
    updatedEn: "Draft for legal review — December 2026",
    updatedAr: "مسودة للمراجعة القانونية — ديسمبر 2026",
    isDraftLegal: true,
    sections: [
      {
        headingEn: "Pricing & VAT",
        headingAr: "الأسعار وضريبة القيمة المضافة",
        bodyEn:
          "All prices are displayed in UAE Dirhams (AED) and include 5% UAE Value Added Tax (VAT). Orders are subject to stock availability at the time of confirmation.",
        bodyAr:
          "جميع الأسعار معروضة بالدرهم الإماراتي وتشمل ضريبة القيمة المضافة بنسبة 5%. تخضع الطلبات لتوفر المخزون عند التأكيد.",
      },
      {
        headingEn: "Governing Law",
        headingAr: "القانون المعمول به",
        bodyEn:
          "These terms are governed by the laws of the United Arab Emirates. Please review and replace this draft with counsel-approved wording prior to launch.",
        bodyAr:
          "تخضع هذه الشروط لقوانين دولة الإمارات العربية المتحدة. يرجى مراجعة هذه المسودة واعتمادها قانونياً قبل الإطلاق.",
      },
    ],
  },
];

export function getInfoPage(slug: string): InfoPageData | null {
  return INFO_PAGES.find((p) => p.slug === slug) ?? null;
}
