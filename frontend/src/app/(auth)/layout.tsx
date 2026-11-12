import Header from "../../components/header/header";
import { getTranslations } from "next-intl/server";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const tApp = await getTranslations('App');
  
  return (
    <>
      <Header title={tApp('title')} />
      <div className="flex justify-center items-center">
        <div className="flex-1 max-w-3xs">
          {children}
        </div>
      </div>
    </>
  );
}