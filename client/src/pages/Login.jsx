import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { LogIn } from "lucide-react";
import AuthShell from "../components/auth/AuthShell";
import GoogleSignInButton from "../components/auth/GoogleSignInButton";
import PasswordField from "../components/auth/PasswordField";
import Button from "../components/Button";
import Input from "../components/Input";
import { useAuth } from "../context/AuthContext";
import { validateEmail, validateLoginPassword } from "../utils/authValidation";

export default function Login() {
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const busy = submitting || googleBusy;

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {
      email: validateEmail(email),
      password: validateLoginPassword(password),
    };
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      toast.success("Welcome back!");
      navigate("/", { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle(credential) {
    setGoogleBusy(true);
    try {
      await googleLogin(credential);
      toast.success("Signed in with Google");
      navigate("/", { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setGoogleBusy(false);
    }
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Sign in to keep your profile with you. Your study data stays in this browser."
      footer={
        <span className="text-slate-600 dark:text-slate-400">
          New here?{" "}
          <Link
            to="/signup"
            className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Create an account
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <Input
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />

        <PasswordField
          id="login-password"
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />

        <Button
          type="submit"
          loading={submitting}
          disabled={busy}
          className="w-full"
        >
          <LogIn size={16} /> Sign in
        </Button>
      </form>

      <div className="my-4 flex items-center gap-3 text-xs text-slate-400 dark:text-slate-500">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        OR
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>

      <GoogleSignInButton
        onCredential={handleGoogle}
        onError={(message) => toast.error(message)}
        disabled={busy}
      />

      <Link
        to="/"
        className="mt-4 block text-center text-sm font-medium text-slate-600 hover:underline dark:text-slate-400"
      >
        Continue as guest →
      </Link>
    </AuthShell>
  );
}
