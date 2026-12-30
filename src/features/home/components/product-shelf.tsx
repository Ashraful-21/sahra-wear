import { ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { Container } from "@/components/ui/container";
import { ProductGrid } from "@/features/catalog/components/product-grid";
import type { ProductCardDto } from "@/features/catalog/lib/filters";
import { Link } from "@/i18n/navigation";

interface ProductShelfProps {
  title: string;
  subtitle: string;
  products: ProductCardDto[];
  viewAllHref: string;
  viewAllLabel: string;
  muted?: boolean;
}

export function ProductShelf({
  title,
  subtitle,
  products,
  viewAllHref,
  viewAllLabel,
  muted = false,
}: ProductShelfProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section
      className={
        muted
          ? "border-t border-border bg-sand-light/40 py-16 sm:py-24"
          : "border-t border-border py-16 sm:py-24"
      }
    >
      <Container>
        <FadeIn className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <h2 className="font-serif text-3xl font-medium tracking-tight text-espresso sm:text-4xl">
              {title}
            </h2>
            <p className="mt-2 text-sm text-espresso-soft sm:text-base">
              {subtitle}
            </p>
          </div>
          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-terracotta hover:underline"
          >
            {viewAllLabel}
            <ArrowRight
              className="h-3.5 w-3.5 rtl:rotate-180"
              aria-hidden="true"
            />
          </Link>
        </FadeIn>

        <ProductGrid products={products} />
      </Container>
    </section>
  );
}
