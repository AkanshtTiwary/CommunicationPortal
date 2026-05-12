import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, GraduationCap } from 'lucide-react';
import { login } from '../../api/auth';
import useAuthStore from '../../stores/authStore';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

/**
 * Login Page
 *
 * Email/password form with role-based redirect after successful login.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user, setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, setError } = useForm({
    resolver: zodResolver(loginSchema),
  });

  // Redirect if already authenticated
  if (isAuthenticated && user) {
    const dashboardMap = { admin: '/admin', teacher: '/teacher', parent: '/parent' };
    return <Navigate to={dashboardMap[user.role] || '/'} replace />;
  }

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await login(data);
      setAuth(response.user, response.token);
      toast.success(`Welcome back, ${response.user.name}!`);

      const dashboardMap = { admin: '/admin', teacher: '/teacher', parent: '/parent' };
      navigate(dashboardMap[response.user.role] || '/');
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      if (error.response?.data?.errors?.email) {
        setError('email', { message: error.response.data.errors.email[0] });
      } else {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-surface-900 flex items-center justify-center p-4">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-600 shadow-lg shadow-primary-600/30 mb-4">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">PT Portal</h1>
          <p className="text-primary-200">Parent-Teacher Communication Portal</p>
        </div>

        {/* Login card */}
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-8 animate-fade-in">
          <h2 className="text-xl font-semibold text-surface-900 mb-6">Sign in to your account</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@school.edu"
              icon={Mail}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              icon={Lock}
              error={errors.password?.message}
              {...register('password')}
            />

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Sign In
            </Button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 p-4 bg-surface-50 rounded-lg">
            <p className="text-xs font-medium text-surface-500 mb-2">Demo Credentials:</p>
            <div className="space-y-1 text-xs text-surface-600">
              <p><span className="font-medium">Admin:</span> admin@ptportal.test / password</p>
              <p><span className="font-medium">Teacher:</span> teacher1@ptportal.test / password</p>
              <p><span className="font-medium">Parent:</span> parent1@ptportal.test / password</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
