import { Link } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";

const pill =
  "rounded-full border border-white/30 px-3 py-1.5 text-sm text-white transition hover:bg-white/10";

export default function AccountMenu() {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <span className="hidden max-w-32 truncate text-sm text-white/80 md:inline">
          {user.displayName || user.email}
        </span>
        <button onClick={() => signOut(auth)} className={pill}>
          Log out
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link to="/login" className={pill}>Log in</Link>
      <Link to="/register" className="rounded-full bg-white px-3 py-1.5 text-sm font-medium text-blue-700 transition hover:bg-white/90">
        Sign up
      </Link>
    </div>
  );
}