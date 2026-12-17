import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';
import AuthLayout from '../components/AuthLayout';
import FormField from '../components/FormField';
import { EMAIL_PATTERN } from '../utils/validation';

export default function LoginPage() {
  const { login } = useAuth();
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  // After a successful login, GuestRoute redirects to the page the user wanted.
  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values);
      toast.success('Welcome back!');
    } catch (error) {
      setServerError(getErrorMessage(error, 'Login failed. Please try again.'));
    }
  };

  return (
    <AuthLayout title="Log in" subtitle="Track every application in one place.">
      <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <div className="alert alert--error" role="alert">{serverError}</div>}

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

        <FormField label="Password" htmlFor="password" error={errors.password?.message}>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            {...register('password', { required: 'Password is required' })}
          />
        </FormField>

        <button type="submit" className="btn btn--primary btn--block" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="auth__switch">
        New here? <Link to="/register">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
