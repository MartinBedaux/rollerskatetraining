'use client';

import { setAdminRegistrationSourceActive } from '../../../lib/api/admin/client/registration-sources';
import AdminActiveToggle from '../active-toggle/admin-active-toggle';

interface RegistrationSourceActiveToggleProps {
  registrationSourceId: number;
  isActive: boolean;
}

export default function RegistrationSourceActiveToggle({
  registrationSourceId,
  isActive,
}: RegistrationSourceActiveToggleProps) {
  return (
    <AdminActiveToggle
      isActive={isActive}
      onToggle={async (nextIsActive) => {
        await setAdminRegistrationSourceActive(
          registrationSourceId,
          nextIsActive,
        );
      }}
      translationNamespace="Admin.RegistrationSources.RegistrationSourceActiveToggle"
    />
  );
}