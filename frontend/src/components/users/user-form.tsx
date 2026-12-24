'use client';

import { useState, type ReactNode, type SubmitEvent } from 'react';
import Input from '../input';
import Button from '../button';
import Fieldset from '../fieldset';
import Select from '../select';
import { EU_SHOE_SIZES } from '../../constants/shoe-sizes';
import { useTranslations } from 'next-intl';
import { useFeedback } from '../feedback/use-feedback';

export interface UserFormValues {
  firstName: string;
  lastName: string;
  middleName: string;
  nickName: string;
  email: string;
  phoneNumber: string;
  birthDate: string;
  hasOwnSkates: boolean | null;
  shoeSize: number | undefined;
}

interface UserFormProps {
  initialValues?: Partial<UserFormValues>;
  submitLabel: string;
  loading?: boolean;
  onSubmit: (values: UserFormValues) => void | Promise<void>;
  children?: ReactNode;
}

export default function UserForm({
  initialValues,
  submitLabel,
  loading = false,
  onSubmit,
  children,
}: UserFormProps) {
  const [firstName, setFirstName] = useState(initialValues?.firstName ?? '');
  const [lastName, setLastName] = useState(initialValues?.lastName ?? '');
  const [middleName, setMiddleName] = useState(initialValues?.middleName ?? '');
  const [nickName, setNickName] = useState(initialValues?.nickName ?? '');
  const [email, setEmail] = useState(initialValues?.email ?? '');
  const [phoneNumber, setPhoneNumber] = useState(initialValues?.phoneNumber ?? '');
  const [birthDate, setBirthDate] = useState(initialValues?.birthDate ?? '');
  const [hasOwnSkates, setHasOwnSkates] = useState<boolean | null>(
    initialValues?.hasOwnSkates ?? null,
  );
  const [shoeSize, setShoeSize] = useState(
    initialValues?.shoeSize != null ? String(initialValues.shoeSize) : '',
  );

  const tUser = useTranslations('Common.User');
  const { showToast } = useFeedback();

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    if (hasOwnSkates === null) {
      showToast({ 
        type: 'error',
        message: tUser('confirmHasOwnSkates'),
        autoCloseMs: 0
      });
      return;
    }

    if (!hasOwnSkates && !shoeSize) {
      showToast({
        type: 'error',
        message: tUser('selectShoeSize'),
        autoCloseMs: 0,
      });
      return;
    }

    await onSubmit({
      firstName,
      lastName,
      middleName,
      nickName,
      email,
      phoneNumber,
      birthDate,
      hasOwnSkates,
      shoeSize: shoeSize ? Number(shoeSize) : undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <Input
        id="firstName"
        label={tUser('firstName')}
        type="text"
        value={firstName}
        onChange={setFirstName}
        autoComplete="given-name"
        required
      />

      <Input
        id="lastName"
        label={tUser('lastName')}
        type="text"
        value={lastName}
        onChange={setLastName}
        autoComplete="family-name"
        required
      />

      <Input
        id="middleName"
        label={tUser('middleName')}
        type="text"
        value={middleName}
        onChange={setMiddleName}
      />

      <Input
        id="nickName"
        label={tUser('nickname')}
        type="text"
        value={nickName}
        onChange={setNickName}
        autoComplete="nickname"
      />

      <Input
        id="email"
        label={tUser('email')}
        type="email"
        value={email}
        onChange={setEmail}
        autoComplete="email"
        maxLength={254}
        required
      />

      <Input
        id="phoneNumber"
        label={tUser('phoneNumber')}
        type="tel"
        value={phoneNumber}
        onChange={setPhoneNumber}
        autoComplete="tel"
      />
      
      <Input
        id="birthDate"
        label={tUser('birthDate')}
        type="date"
        value={birthDate}
        onChange={setBirthDate}
      />

      <Fieldset
        id="hasOwnSkates"
        label={tUser('hasOwnSkates')}
        type="radio"
        value={hasOwnSkates === null ? '' : hasOwnSkates ? 'yes' : 'no'}
        onChange={(value) => setHasOwnSkates(value === 'yes')}
        required
        options={[
          { label: tUser('yes'), value: 'yes' },
          { label: tUser('no'), value: 'no' },
        ]}
      />

      {hasOwnSkates === false && (
        <Select
          id="shoeSize"
          label={tUser('shoeSize')}
          value={shoeSize}
          onChange={setShoeSize}
          required
          options={EU_SHOE_SIZES.map((size) => ({
            label: String(size),
            value: String(size),
          }))}
        />
      )}

      {children}

      <Button
        label={submitLabel}
        type="submit"
        loading={loading}
      />
    </form>
  );
}