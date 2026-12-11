import RegistrationSourceForm from '../../../../../../components/admin/registration-sources/registration-source-form';
import { getAdminRegistrationSource } from '../../../../../../lib/api/admin/server/registration-sources';

type AdminRegistrationSourceEditPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditRegistrationSourcePage({
  params,
}: AdminRegistrationSourceEditPageProps) {
  const { id } = await params;
  const registrationSource = await getAdminRegistrationSource(id);

  return (
    <RegistrationSourceForm
      mode="edit"
      registrationSource={registrationSource}
    />
  );
}