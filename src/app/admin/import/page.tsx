import { CsvImporter } from "@/features/admin/components/csv-importer";
import { CSV_TEMPLATE } from "@/features/admin/lib/csv";
import { requireStaffPage } from "@/features/auth/lib/guards";
import { ROLES } from "@/lib/permissions";

export default async function AdminImportPage() {
  await requireStaffPage([ROLES.MANAGER, ROLES.SUPER_ADMIN]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-espresso">
          Bulk CSV Upload
        </h1>
        <p className="mt-1 text-sm text-espresso-soft">
          Create or update multiple bilingual products and variants in one
          validated import.
        </p>
      </div>
      <CsvImporter templateCsv={CSV_TEMPLATE} />
    </div>
  );
}
