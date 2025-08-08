import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useState } from 'react';
import { User, Lock, Eye, EyeOff, Router } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useRouter } from 'next/router';

const formSchema = z.object({
  username: z.string().min(1, { message: 'Username is required.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
  rememberMe: z.boolean().optional(),
});

export default function StaticLoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (data) => {
    if (data.username !== 'admin' || data.password !== 'Admin@123') {
      toast.error('Invalid username or password.');
      return;
    }

    const token = Math.random().toString(36).substring(2, 15);
    localStorage.setItem('token', token);

    toast.success('Login successfully');
    router.push('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background/95 to-background/90 px-4 py-8 sm:py-12 relative overflow-hidden">
      <div className="w-full max-w-md space-y-8 relative z-10">
        <Card className="w-full shadow-2xl border-0 backdrop-blur-md bg-card/98 relative overflow-hidden group">
          <CardHeader className="bg-gradient-to-b from-card/50 to-transparent relative">
            <CardTitle className="text-center my-6">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl shadow-md ring-1 ring-primary/10">
                <Router className="w-10 h-10 text-primary drop-shadow-sm" />
              </div>
            </CardTitle>

            <div className="space-y-3">
              <CardDescription className="text-center text-base text-muted-foreground/90 font-medium leading-relaxed">
                Sign in to access your IP-PBX portal
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-8 p-8 pt-10">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-7">
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-foreground/90 tracking-wide">Username</Label>
                <div className="relative group">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2">
                    <User className="h-5 w-5 text-muted-foreground group-focus-within:text-primary" />
                  </div>
                  <Input
                    placeholder="Enter your username"
                    {...register('username')}
                    type="text"
                    className="pl-11 pr-4 h-12 bg-background/50 text-base font-medium placeholder:text-muted-foreground/60"
                  />
                </div>
                {errors.username && <p className="text-xs text-destructive font-medium">{errors.username.message}</p>}
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-semibold text-foreground/90 tracking-wide">Password</Label>
                <div className="relative group">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 transition-all duration-200">
                    <Lock className="h-5 w-5 text-muted-foreground group-focus-within:text-primary" />
                  </div>
                  <Input
                    placeholder="Enter your password"
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    className="pl-11 pr-12 h-12 bg-background/50 text-base font-medium placeholder:text-muted-foreground/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-all duration-200 hover:bg-background/80 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-destructive font-medium">{errors.password.message}</p>}
              </div>

              <div className="pt-2">
                <Button className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg active:scale-[0.98] rounded-xl shadow-md hover:shadow-primary/25 relative overflow-hidden group">
                  Sign In
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
