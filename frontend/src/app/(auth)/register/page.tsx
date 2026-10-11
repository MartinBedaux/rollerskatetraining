'use client';

import { useState } from 'react';
import { register } from '@/lib/api/client/users';
import { useRouter } from 'next/navigation';
import Input from '@/ui/components/input';
import Button from '@/ui/components/button';
import type { SubmitEvent } from 'react';
import Link from 'next/link';

// TODO: move to i18n when translations are implemented
const textValues = {
  register: 'Register',
  name: 'Name',
  firstName: 'First name',
  lastName: 'Last name',
  middleName: 'Middle name',
  nickName: 'Nick name',
  email: 'Email',
  password: 'Password',
  passwordConfirmation: 'Password Confirmation',
  passwordsDoNotMatch: 'Passwords do not match',
  phoneNumber: 'Phone number',
  birthDate: 'Birth date',
  alreadyHaveAccount: 'Already have an account? ',
  goToLogin: 'Go to login',
  registrationFailed: 'Registration failed',
};

export default function RegisterPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [nickName, setNickName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    setMessage('');

    if (password !== passwordConfirmation) {
      setMessage(textValues.passwordsDoNotMatch);
      return;
    }

    setLoading(true);

    try {
      await register(
        email,
        password,
        firstName,
        lastName,
        middleName,
        nickName,
        phoneNumber,
        birthDate,
      );
      router.push('/login?registrationSuccess=true');
    } catch {
      setMessage(textValues.registrationFailed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>{textValues.register}</h1>

      <form onSubmit={handleSubmit}>
        <Input
          id="firstName"
          label={textValues.firstName}
          type="text"
          value={firstName}
          onChange={setFirstName}
          required
        />

        <Input 
          id="lastName"
          label={textValues.lastName}
          type="text"
          value={lastName}
          onChange={setLastName}
          required
        />

        <Input 
          id="middleName"
          label={textValues.middleName}
          type="text"
          value={middleName}
          onChange={setMiddleName}
        />

        <Input 
          id="nickName"
          label={textValues.nickName}
          type="text"
          value={nickName}
          onChange={setNickName}
        />

        <Input 
          id="email"
          label={textValues.email}
          type="email"
          value={email}
          onChange={setEmail}
          required
        />

        <Input 
          id="password"
          label={textValues.password}
          type="password"
          value={password}
          onChange={setPassword}
          required
        />

        <Input 
          id="passwordConfirmation"
          label={textValues.passwordConfirmation}
          type="password"
          value={passwordConfirmation}
          onChange={setPasswordConfirmation}
          required
        />

        <Input 
          id="phoneNumber"
          label={textValues.phoneNumber}
          type="tel"
          value={phoneNumber}
          onChange={setPhoneNumber}
        />

        <Input 
          id="birthDate"
          label={textValues.birthDate}
          type="date"
          value={birthDate}
          onChange={setBirthDate}
        />

        <Button
          label={loading ? '...' : textValues.register}
          type="submit"
          disabled={loading}>
        </Button>
      </form>

      {message && <p>{message}</p>}

      <p>
        {textValues.alreadyHaveAccount}
        <Link href="/login">{textValues.goToLogin}</Link>
      </p>
    </>
  );
}
