import CompanyPage from "@/components/company/CompanyPage";
import { seoMetadata } from "@/lib/seo";
import { getCompanyHistory, getPageSections, getSite, listPartners } from "@/lib/api/public";

export function generateMetadata() {
  return seoMetadata("company");
}

export default async function Page() {
  const [sections, history, partners, site] = await Promise.all([
    getPageSections("company"),
    getCompanyHistory(),
    listPartners(),
    getSite(),
  ]);
  return (
    <CompanyPage
      sections={sections}
      history={history}
      partners={partners}
      contactCta={site.sections?.["contact-cta"]}
    />
  );
}
