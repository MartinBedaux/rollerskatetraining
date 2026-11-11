'use client';

import { useState, type SubmitEvent } from 'react';
import { useTranslations } from 'next-intl';
import Input from '@/ui/components/input';
import Button from '@/ui/components/button';
import { useFeedback } from '@/ui/components/feedback/use-feedback';
import { useUnsavedChanges } from '@/ui/components/feedback/use-unsaved-changes';
import type { Location } from '@/types/location';
import {
  AdminLocationInput,
  createAdminLocation,
  updateAdminLocation,
  type CreateAdminLocationInput,
  type UpdateAdminLocationInput,
} from '@/lib/api/admin/client/locations';

type LocationFormProps = {
  mode: 'create';
  location?: never;
} | {
  mode: 'edit';
  location: Location;
};

function buildInitialValues(location?: Location) {
  return {
    name: location?.name ?? '',
    street: location?.street ?? '',
    number: location?.number ?? '',
    postalCode: location?.postalCode ?? '',
    city: location?.city ?? '',
    capacity: location?.capacity != null
      ? String(location.capacity)
      : '',
  };
}

export default function LocationForm({
  mode,
  location,
}: LocationFormProps) {
  const [name, setName] = useState(location?.name ?? '');
  const [street, setStreet] = useState(location?.street ?? '');
  const [number, setNumber] = useState(
    location?.number != null ? String(location.number) : '',
  );
  const [postalCode, setPostalCode] = useState(
    location?.postalCode ?? '',
  );
  const [city, setCity] = useState(location?.city ?? '');
  const [capacity, setCapacity] = useState(
    location?.capacity != null ? String(location.capacity) : '',
  );

  const [loading, setLoading] = useState(false);

  const { showToast, showDialog, runWithLoading } = useFeedback();

  const tCommon = useTranslations('Common');
  const tForm = useTranslations('Common.Form');
  const tLocation = useTranslations('Admin.Locations.Location');
  const tLocationForm = useTranslations('Admin.Locations.LocationForm');

  const [initialValues, setInitialValues] = useState(
    () => buildInitialValues(location),
  );

  const currentValues = {
    name,
    street,
    number,
    postalCode,
    city,
    capacity,
  };

  const hasChanges =
    JSON.stringify(currentValues) !== JSON.stringify(initialValues);

  useUnsavedChanges(hasChanges);

  function buildLocationInput(): AdminLocationInput {
    return {
      name: name.trim(),
      street: street.trim() || undefined,
      number: number.trim() || undefined,
      postalCode: postalCode.trim() || undefined,
      city: city.trim() || undefined,
      capacity: capacity.trim() === '' ? undefined : Number(capacity),
    };
  }

  function buildCreateLocationInput(): CreateAdminLocationInput {
    return buildLocationInput();
  }

  function buildUpdateLocationInput(): UpdateAdminLocationInput {
    return buildLocationInput();
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    if (!name.trim()) {
      showToast({
        type: 'error',
        message: tForm('missingRequiredFields'),
      });
      return;
    }

    if (
      capacity.trim() !== '' &&
      (
        !Number.isInteger(Number(capacity)) ||
        Number(capacity) < 1
      )
    ) {
      showToast({
        type: 'error',
        message: tLocationForm('capacityMustBePositive'),
      });
      return;
    }

    setLoading(true);

    try {
      if (mode === 'create') {
        await runWithLoading(() =>
          createAdminLocation(buildCreateLocationInput()),
        );

        showToast({
          type: 'success',
          message: tLocationForm('successCreate'),
        });

        setName('');
        setStreet('');
        setNumber('');
        setPostalCode('');
        setCity('');
        setCapacity('');

        setInitialValues(buildInitialValues());
      } else {
        await runWithLoading(() =>
          updateAdminLocation(
            location.id,
            buildUpdateLocationInput(),
          ),
        );

        showToast({
          type: 'success',
          message: tLocationForm('successUpdate'),
        });

        setInitialValues(currentValues);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : tLocationForm('errorSave');

      showDialog({
        type: 'error',
        title: tForm('error'),
        message: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>
        {mode === 'create' ? tLocationForm('addLocation') : tLocationForm('editLocation')}
      </h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-6">

          <Input
            id="name"
            label={tLocation('name')}
            type="text"
            value={name}
            onChange={setName}
            required
          />

          <Input
            id="street"
            label={`${tLocation('street')} ${tForm('optional')}`}
            type="text"
            value={street}
            onChange={setStreet}
          />

          <Input
            id="number"
            label={`${tLocation('number')} ${tForm('optional')}`}
            type="number"
            value={number}
            onChange={setNumber}
          />

          <Input
            id="postalCode"
            label={`${tLocation('postalCode')} ${tForm('optional')}`}
            type="text"
            value={postalCode}
            onChange={setPostalCode}
          />

          <Input
            id="city"
            label={`${tLocation('city')} ${tForm('optional')}`}
            type="text"
            value={city}
            onChange={setCity}
          />

          <Input
            id="capacity"
            label={`${tLocation('capacity')} ${tForm('optional')}`}
            type="number"
            value={capacity}
            onChange={setCapacity}
          />

        </div>

        <div className="flex flex-row justify-end">
          <Button
            label={loading ? tForm('saving') : tForm('save')}
            type="submit"
            disabled={loading}
          />
        </div>
      </form>
    </>
  );
}