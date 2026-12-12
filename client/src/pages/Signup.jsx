import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { UserPlus } from "lucide-react";
import AuthShell from "../components/auth/AuthShell";
import GoogleSignInButton from "../components/auth/GoogleSignInButton";
import PasswordField from "../components/auth/PasswordField";
import Button from "../components/Button";
import Input from "../components/Input";
import { useAuth } from "../context/AuthContext";
import {
  validateEmail,
  validateName,
  validatePassword,
} from "../utils/authValidation";

export default function Signup() {
  const { signup, googleLogin } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const busy = submitting || googleBusy;

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password),
    };
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.email || nextErrors.password) return;

    setSubmitting(true);
    try {
      await signup({ name: name.trim(), email: email.trim(), password });
      toast.success("Account created. Welcome!");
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
      title="Create an account"
      subtitle="Signing in is optional — every feature works as a guest too."
      footer={
        <span className="text-slate-600 dark:text-slate-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Sign in
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <Input
          id="signup-name"
          label="Name"
          type="text"
          autoComplete="name"
          placeholder="e.g. Aarav Sharma"
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />

        <Input
          id="signup-email"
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
          id="signup-password"
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          hint="At least 8 characters, with one letter and one number."
          autoComplete="new-password"
          placeholder="Create a password"
        />

        <Button
          type="submit"
          loading={submitting}
          disabled={busy}
          className="w-full"
        >
          <UserPlus size={16} /> Create account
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
