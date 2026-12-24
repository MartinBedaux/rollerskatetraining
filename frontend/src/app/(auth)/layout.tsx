import Header from "../../components/header/header";
import { getTranslations } from "next-intl/server";
import PageContent from "../../components/page-content/page-content";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const tApp = await getTranslations('App');
  
  return (
    <>
      <Header title={tApp('title')} fallbackHref="/" />
      <PageContent>
        <div className="flex justify-center">
          <div className="max-w-72">
            {children}
          </div>
        </div>
      </PageContent>
    </>
  );
}