import { useState } from "react";
import { useAuthStore } from "../store/useAuhstore";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { isValidEmail, normalizeEmail } from "../lib/authValidation";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const { login, isLoading } = useAuthStore();

  const validateForm = () => {
    if (!formData.email.trim()) return toast.error("Enter email.");
    if (!isValidEmail(formData.email)) return toast.error("Invalid email.");
    if (!formData.password) return toast.error("Enter password.");

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    const success = validateForm();
    if (success === true) {
      await login({
        email: normalizeEmail(formData.email),
        password: formData.password,
      });
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-base-200 px-4 py-4 sm:px-6 sm:py-8">
      <div className="my-auto mx-auto w-full max-w-lg rounded-2xl border border-base-300/70 bg-base-100 p-6 shadow-sm sm:p-8">
        <div className="w-full space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Sign in</h1>
          </div>

          <form noValidate onSubmit={handleSubmit} aria-busy={isLoading} className="space-y-5">
            <div className="form-control">
              <label className="label" htmlFor="login-email">
                <span className="label-text font-medium">Email</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-base-content/40" />
                </div>
                <input
                  type="email"
                  id="login-email"
                  required
                  maxLength={254}
                  className="input input-bordered w-full pl-10"
                  placeholder="you@example.com"
                  autoComplete="email"
                  inputMode="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="form-control">
              <label className="label" htmlFor="login-password">
                <span className="label-text font-medium">Password</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-base-content/40" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  id="login-password"
                  required
                  maxLength={128}
                  className="input input-bordered w-full pl-10 pr-10"
                  placeholder="Password"
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex items-center rounded-r-lg px-3 text-base-content/50 hover:text-base-content focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-base-content/40" />
                  ) : (
                    <Eye className="h-5 w-5 text-base-content/40" />
                  )}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <div className="text-center">
            <p className="text-base-content/60">
              Don&apos;t have an account?{" "}
              <Link to="/signup" className="link link-primary">
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default LoginPage;
