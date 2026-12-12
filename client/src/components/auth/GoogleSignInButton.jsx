import { GoogleLogin } from "@react-oauth/google";
import { useIsDark } from "../../hooks/useIsDark";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function GoogleSignInButton({
  onCredential,
  onError,
  disabled = false,
}) {
  const isDark = useIsDark();

  // Config नहीं है तो साफ़ बताओ — काम करता हुआ दिखने वाला नकली button नहीं
  if (!GOOGLE_CLIENT_ID) {
    return (
      <div>
        <button
          type="button"
          disabled
          className="w-full cursor-not-allowed rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
        >
          Google sign-in not configured
        </button>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          Add VITE_GOOGLE_CLIENT_ID to client/.env to enable it. Email and
          password sign-in works without it.
        </p>
      </div>
    );
  }

  return (
    <div className={disabled ? "pointer-events-none opacity-60" : ""}>
      <GoogleLogin
        onSuccess={(response) => {
          if (response?.credential) onCredential(response.credential);
          else onError("Google did not return a credential. Please try again.");
        }}
        onError={() => onError("Google sign-in failed. Please try again.")}
        theme={isDark ? "filled_black" : "outline"}
        size="large"
        shape="rectangular"
        text="continue_with"
        width="100%"
      />
    </div>
  );
}
