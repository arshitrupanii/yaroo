import { useState } from "react";
import { useAuthStore } from "../store/useAuhstore";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  isStrongPassword,
  isValidEmail,
  isValidUsername,
  normalizeEmail,
  normalizeUsername,
} from "../lib/authValidation";

const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    firstname: "",
    username: "",
    email: "",
    password: "",
  });

  const { signup, isLoading } = useAuthStore();
  const validateForm = () => {
    const trimmedFirstname = formData.firstname.trim();
    if (!trimmedFirstname) return toast.error("Enter your name.");
    if (trimmedFirstname.length < 2 || trimmedFirstname.length > 30) {
      return toast.error("Name must be 2-30 chars.");
    }
    if (!isValidUsername(formData.username))
      return toast.error("Use 3-24 chars: letters, numbers, underscores.");
    if (!formData.email.trim()) return toast.error("Enter email.");
    if (!isValidEmail(formData.email)) return toast.error("Invalid email.");
    if (!formData.password) return toast.error("Create a password.");
    if (!isStrongPassword(formData.password)) {
      return toast.error("Use 8-128 chars, upper/lowercase, and a number.");
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    const success = validateForm();
    if (success === true) {
      await signup({
        firstname: formData.firstname.trim(),
        username: normalizeUsername(formData.username),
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
            <h1 className="text-2xl font-bold">Create account</h1>
          </div>

          <form noValidate onSubmit={handleSubmit} aria-busy={isLoading} className="space-y-4">
            <div className="form-control">
              <label className="label" htmlFor="signup-name">
                <span className="label-text font-medium">Full name</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="size-5 text-base-content/40" />
                </div>
                <input
                  type="text"
                  id="signup-name"
                  required
                  minLength={2}
                  maxLength={30}
                  className="input input-bordered w-full pl-10"
                  placeholder="John Doe"
                  autoComplete="name"
                  value={formData.firstname}
                  onChange={(e) =>
                    setFormData({ ...formData, firstname: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-control">
              <label className="label" htmlFor="signup-email">
                <span className="label-text font-medium">Email</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="size-5 text-base-content/40" />
                </div>
                <input
                  type="email"
                  id="signup-email"
                  required
                  maxLength={254}
                  autoCapitalize="none"
                  className="input input-bordered w-full pl-10"
                  placeholder="you@example.com"
                  autoComplete="email"
                  inputMode="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-control">
              <label className="label" htmlFor="signup-username">
                <span className="label-text font-medium">Username</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="size-5 text-base-content/40" />
                </div>
                <input
                  type="text"
                  id="signup-username"
                  aria-describedby="signup-username-help"
                  required
                  minLength={3}
                  maxLength={24}
                  autoCapitalize="none"
                  className="input input-bordered w-full pl-10"
                  placeholder="john_doe"
                  autoComplete="username"
                  inputMode="text"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value.toLowerCase() })
                  }
                />
              </div>
              <p id="signup-username-help" className="mt-1 px-1 text-xs text-base-content/55">
                3-24 chars: letters, numbers, underscores.
              </p>
            </div>

            <div className="form-control">
              <label className="label" htmlFor="signup-password">
                <span className="label-text font-medium">Password</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="size-5 text-base-content/40" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  id="signup-password"
                  aria-describedby="signup-password-help"
                  required
                  minLength={8}
                  maxLength={128}
                  className="input input-bordered w-full pl-10 pr-10"
                  placeholder="Password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex items-center rounded-r-lg px-3 text-base-content/50 hover:text-base-content focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="size-5 text-base-content/40" />
                  ) : (
                    <Eye className="size-5 text-base-content/40" />
                  )}
                </button>
              </div>
              <p id="signup-password-help" className="mt-1 px-1 text-xs text-base-content/55">
                8-128 chars, upper/lowercase, and a number.
              </p>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                  Creating account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="text-center">
            <p className="text-base-content/60">
              Already have an account?{" "}
              <Link to="/login" className="link link-primary">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default SignUpPage;
