import { Gift, Sparkles, Users } from "lucide-react";
import { getLocale } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { GiftCardChecker } from "@/features/growth/components/gift-card-checker";
import { Link } from "@/i18n/navigation";

export default async function RewardsPage() {
  const isAr = (await getLocale()) === "ar";

  return (
    <Container className="space-y-12 py-12 sm:py-16">
      <header className="max-w-2xl">
        <h1 className="font-serif text-4xl font-medium tracking-tight text-espresso sm:text-5xl">
          {isAr
            ? "نقاط المكافآت والإحالات وبطاقات الهدايا"
            : "Rewards, Referrals & Gift Cards"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-espresso-soft sm:text-base">
          {isAr
            ? "اكسب نقاطاً مع كل طلب، وشارك صحرا وير مع أصدقائك، وقدّم هدية الأناقة الصحراوية."
            : "Earn points on every order, invite friends to Sahra Wear, and share digital gift cards across the UAE."}
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-sm border border-border bg-white/80 p-6">
          <Sparkles className="h-5 w-5 text-terracotta" aria-hidden="true" />
          <h2 className="mt-4 font-serif text-2xl font-medium text-espresso">
            {isAr ? "نقاط المكافآت" : "Reward Points"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-espresso-soft">
            {isAr
              ? "اكسب نقطة واحدة مقابل كل 10 دراهم تنفقها. كل 10 نقاط تساوي خصم 1 درهم."
              : "Earn 1 point for every AED 10 spent. Redeem 10 points for AED 1 off future orders."}
          </p>
        </div>

        <div className="rounded-sm border border-border bg-white/80 p-6">
          <Users className="h-5 w-5 text-terracotta" aria-hidden="true" />
          <h2 className="mt-4 font-serif text-2xl font-medium text-espresso">
            {isAr ? "برنامج الإحالة" : "Refer a Friend"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-espresso-soft">
            {isAr
              ? "شارك رمزك الخاص ليحصل صديقك وأنت على 100 نقطة مكافأة بعد أول طلب مكتمل."
              : "Share your referral code and both you and your friend earn 100 bonus points after their first delivered order."}
          </p>
        </div>

        <div className="rounded-sm border border-border bg-white/80 p-6">
          <Gift className="h-5 w-5 text-terracotta" aria-hidden="true" />
          <h2 className="mt-4 font-serif text-2xl font-medium text-espresso">
            {isAr ? "بطاقات الهدايا" : "Digital Gift Cards"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-espresso-soft">
            {isAr
              ? "بطاقات هدايا رقمية بالدرهم الإماراتي مناسبة للأعياد والمناسبات. تواصل معنا لطلب بطاقة مخصصة."
              : "Digital AED gift cards ideal for Eid and celebrations. Contact our team to request a custom value."}
          </p>
          <Link
            href="/contact?product=Gift+Card"
            className="mt-4 inline-block text-xs font-semibold text-terracotta hover:underline"
          >
            {isAr ? "اطلب بطاقة هدية" : "Request a Gift Card"}
          </Link>
        </div>
      </div>

      <GiftCardChecker />
    </Container>
  );
}
