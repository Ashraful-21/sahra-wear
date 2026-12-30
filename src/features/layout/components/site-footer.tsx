import { useTranslations } from "next-intl";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./language-switcher";

export function SiteFooter() {
  const t = useTranslations("footer");
  const tBrand = useTranslations("brand");
  const tNav = useTranslations("nav");
  const tCol = useTranslations("collections");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-sand-light">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link
              href="/"
              className="font-serif text-2xl font-semibold tracking-wider text-espresso"
            >
              {tBrand("name")}
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-espresso-soft">
              {tBrand("tagline")}
            </p>
            <LanguageSwitcher />
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-espresso">
              {t("shopHeading")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-espresso-soft">
              <li>
                <Link href="/category/women" className="hover:text-terracotta">
                  {tNav("women")}
                </Link>
              </li>
              <li>
                <Link href="/category/men" className="hover:text-terracotta">
                  {tNav("men")}
                </Link>
              </li>
              <li>
                <Link href="/category/kids" className="hover:text-terracotta">
                  {tNav("kids")}
                </Link>
              </li>
              <li>
                <Link href="/category/accessories" className="hover:text-terracotta">
                  {tNav("accessories")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-espresso">
              {t("collectionsHeading")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-espresso-soft">
              <li>
                <Link href="/collections/new-in" className="hover:text-terracotta">
                  {tCol("newIn")}
                </Link>
              </li>
              <li>
                <Link href="/collections/ramadan-eid" className="hover:text-terracotta">
                  {tCol("ramadanEid")}
                </Link>
              </li>
              <li>
                <Link href="/collections/national-day" className="hover:text-terracotta">
                  {tCol("nationalDay")}
                </Link>
              </li>
              <li>
                <Link href="/collections/summer" className="hover:text-terracotta">
                  {tCol("summer")}
                </Link>
              </li>
              <li>
                <Link href="/collections/sale" className="hover:text-terracotta">
                  {tCol("sale")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-espresso">
              {t("careHeading")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-espresso-soft">
              <li>
                <Link href="/track-order" className="hover:text-terracotta">
                  {t("trackOrder")}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-terracotta">
                  {t("contactToOrder")}
                </Link>
              </li>
              <li>
                <Link href="/info/shipping" className="hover:text-terracotta">
                  {t("shipping")}
                </Link>
              </li>
              <li>
                <Link href="/info/returns" className="hover:text-terracotta">
                  {t("returns")}
                </Link>
              </li>
              <li>
                <Link href="/info/size-guide" className="hover:text-terracotta">
                  {t("sizeGuide")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <p>{t("copyright", { year })}</p>
            <Link href="/info/about" className="hover:text-espresso">
              {t("about")}
            </Link>
            <Link href="/info/privacy" className="hover:text-espresso">
              {t("privacy")}
            </Link>
            <Link href="/info/terms" className="hover:text-espresso">
              {t("terms")}
            </Link>
          </div>
          <p>{t("currency")}</p>
        </div>
      </Container>
    </footer>
  );
}
