import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, getFieldErrors } from '../api/client';
import AuthLayout from '../components/AuthLayout';
import FormField from '../components/FormField';
import { EMAIL_PATTERN, PASSWORD_PATTERN } from '../utils/validation';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, getValues, setError, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async ({ confirmPassword, ...data }) => {
    setServerError('');
    try {
      await registerUser(data);
      toast.success('Account created!');
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      fieldErrors.forEach(({ field, message }) => setError(field, { type: 'server', message }));
      if (!fieldErrors.length) setServerError(getErrorMessage(error, 'Could not create your account.'));
    }
  };

  return (
    <AuthLayout title="Create an account" subtitle="Start tracking your applications in under a minute.">
      <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <div className="alert alert--error" role="alert">{serverError}</div>}

        <FormField label="Name" htmlFor="name" error={errors.name?.message}>
          <input
            id="name"
            autoComplete="name"
            {...register('name', {
              required: 'Name is required',
              minLength: { value: 2, message: 'Name must be at least 2 characters' },
              maxLength: { value: 50, message: 'Name must be at most 50 characters' },
            })}
          />
        </FormField>

        <FormField label="Email" htmlFor="email" error={errors.email?.message}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: EMAIL_PATTERN, message: 'Enter a valid email address' },
            })}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
          hint="At least 8 characters, with a letter and a number."
        >
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
              pattern: { value: PASSWORD_PATTERN, message: 'Password needs at least one letter and one number' },
            })}
          />
        </FormField>

        <FormField label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (value) => value === getValues('password') || 'Passwords do not match',
            })}
          />
        </FormField>

        <button type="submit" className="btn btn--primary btn--block" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="auth__switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}
