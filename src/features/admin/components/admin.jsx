import { useEffect, useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  Heart,
  LogOut,
  LockKeyhole,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const INVITATION_UID = import.meta.env.VITE_INVITATION_UID || "arslan-wedding";
const SESSION_KEY = "arslan-wedding-admin-session";

async function adminRequest(path, token, options = {}) {
  if (!API_URL) {
    throw new Error("Admin API is not connected. Configure VITE_API_URL first.");
  }

  const response = await fetch(`${API_URL}/api/admin${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "The request could not be completed");
    error.status = response.status;
    throw error;
  }
  return data;
}

function formatWishDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function AdminPage() {
  const [token, setToken] = useState(
    () => (typeof window !== "undefined" ? sessionStorage.getItem(SESSION_KEY) : null),
  );
  const [password, setPassword] = useState("");
  const [filter, setFilter] = useState("unread");
  const [wishes, setWishes] = useState([]);
  const [isChecking, setIsChecking] = useState(Boolean(token));
  const [isLoading, setIsLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [busyWishId, setBusyWishId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!token) {
      setIsChecking(false);
      return undefined;
    }

    let active = true;
    setIsChecking(true);
    adminRequest("/session", token)
      .catch(() => {
        if (active) {
          sessionStorage.removeItem(SESSION_KEY);
          setToken(null);
          setError("Your admin session expired. Please sign in again.");
        }
      })
      .finally(() => {
        if (active) setIsChecking(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (!token || isChecking || !API_URL) return undefined;

    let active = true;
    setIsLoading(true);
    setError("");
    adminRequest(
      `/wishes/${encodeURIComponent(INVITATION_UID)}?filter=${filter}`,
      token,
    )
      .then((response) => {
        if (active) setWishes(response.data || []);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
          if (requestError.status === 401) {
            sessionStorage.removeItem(SESSION_KEY);
            setToken(null);
            setWishes([]);
          }
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, filter, isChecking]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!API_URL) {
      setError("Admin API is not configured yet. Add VITE_API_URL to the website build settings.");
      return;
    }

    setLoginLoading(true);
    try {
      const response = await adminRequest("/login", null, {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      sessionStorage.setItem(SESSION_KEY, response.token);
      setPassword("");
      setIsChecking(true);
      setToken(response.token);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoginLoading(false);
    }
  };

  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY);
    setToken(null);
    setWishes([]);
    setNotice("");
  }

  const updateWish = async (wish, shouldShow) => {
    setBusyWishId(wish.id);
    setError("");
    setNotice("");

    try {
      const response = await adminRequest(
        `/wishes/${encodeURIComponent(INVITATION_UID)}/${wish.id}`,
        token,
        {
          method: "PATCH",
          body: JSON.stringify({
            is_read: true,
            is_visible: shouldShow,
          }),
        },
      );

      if (filter === "unread") {
        setWishes((current) => current.filter((item) => item.id !== wish.id));
      } else {
        setWishes((current) =>
          current.map((item) => item.id === wish.id ? response.data : item),
        );
      }

      setNotice(
        shouldShow
          ? "Wish approved and shown on the invitation."
          : "Wish hidden from the invitation.",
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyWishId(null);
    }
  };

  const refreshWishes = async () => {
    if (!token) return;
    setIsLoading(true);
    setError("");
    try {
      const response = await adminRequest(
        `/wishes/${encodeURIComponent(INVITATION_UID)}?filter=${filter}`,
        token,
      );
      setWishes(response.data || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!token || isChecking) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-stone-50 via-rose-50 to-pink-50 px-4 py-10">
        <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-100 text-rose-600 shadow-sm">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.28em] text-rose-500">
              Private area
            </p>
            <h1 className="font-serif text-4xl text-stone-800">Admin Login</h1>
            <p className="mt-3 text-sm leading-6 text-stone-500">
              Sign in to review and manage guest wishes.
            </p>
          </div>

          {!API_URL && (
            <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
              The admin page is ready, but the API is not connected. Set
              <code className="mx-1 rounded bg-amber-100 px-1.5 py-0.5">VITE_API_URL</code>
              in your deployment settings and deploy the backend.
            </div>
          )}

          {isChecking ? (
            <div className="rounded-3xl border border-white/80 bg-white/85 p-8 text-center shadow-xl shadow-rose-100/50">
              <RefreshCw className="mx-auto h-6 w-6 animate-spin text-rose-500" />
              <p className="mt-3 text-sm text-stone-500">Checking secure session…</p>
            </div>
          ) : (
            <form
              onSubmit={handleLogin}
              className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-xl shadow-rose-100/50 backdrop-blur"
            >
              <label htmlFor="admin-password" className="mb-2 block text-sm font-medium text-stone-700">
                Admin password
              </label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter admin password"
                  required
                  className="h-12 w-full rounded-2xl border border-stone-200 bg-stone-50 pl-12 pr-4 text-sm text-stone-800 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
                />
              </div>

              {error && (
                <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loginLoading || !API_URL}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-rose-500 px-5 font-semibold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loginLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />}
                {loginLoading ? "Signing in…" : "Login"}
              </button>
            </form>
          )}
          <p className="mt-8 text-center text-xs text-stone-400">
            Wedding wishes · Admin dashboard
          </p>
        </div>
      </main>
    );
  }

  const unreadCount = wishes.filter((wish) => !wish.is_read).length;
  const visibleCount = wishes.filter((wish) => wish.is_visible).length;

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-rose-500">
              Wedding dashboard
            </p>
            <h1 className="font-serif text-3xl text-stone-800 sm:text-4xl">Guest Wishes</h1>
            <p className="mt-2 text-sm text-stone-500">
              Review messages and choose which wishes appear publicly.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={refreshWishes}
              disabled={isLoading}
              className="flex h-10 items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 text-sm font-medium text-stone-600 transition hover:bg-stone-100 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex h-10 items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 text-sm font-medium text-stone-600 transition hover:bg-stone-100"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </header>

        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-stone-400">
              <MessageCircle className="h-4 w-4" />
              <span className="text-xs font-medium">Loaded wishes</span>
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-stone-800">{wishes.length}</p>
          </div>
          <div className="rounded-2xl border border-white bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-stone-400">
              <Users className="h-4 w-4" />
              <span className="text-xs font-medium">Unread</span>
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-stone-800">{unreadCount}</p>
          </div>
          <div className="col-span-2 rounded-2xl border border-white bg-white p-4 shadow-sm sm:col-span-1">
            <div className="flex items-center gap-2 text-stone-400">
              <Heart className="h-4 w-4" />
              <span className="text-xs font-medium">Shown in this filter</span>
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-stone-800">{visibleCount}</p>
          </div>
        </section>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-2xl border border-stone-200 bg-white p-1 shadow-sm">
            {[
              { value: "all", label: "All" },
              { value: "unread", label: "Unread" },
              { value: "read", label: "Read" },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition ${filter === item.value ? "bg-rose-500 text-white shadow-sm" : "text-stone-500 hover:bg-stone-100"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-stone-400">Showing up to 200 wishes</span>
        </div>

        {notice && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <Check className="h-4 w-4 shrink-0" />
            {notice}
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="rounded-3xl border border-white bg-white py-16 text-center shadow-sm">
            <RefreshCw className="mx-auto h-6 w-6 animate-spin text-rose-500" />
            <p className="mt-3 text-sm text-stone-500">Loading wishes…</p>
          </div>
        ) : wishes.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white/70 px-6 py-16 text-center">
            <MessageCircle className="mx-auto h-10 w-10 text-stone-300" />
            <h2 className="mt-4 font-serif text-2xl text-stone-700">No wishes here</h2>
            <p className="mt-2 text-sm text-stone-500">
              New messages will appear here when guests submit them.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {wishes.map((wish) => (
              <article key={wish.id} className="rounded-3xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-stone-800">{wish.name}</h2>
                    <p className="mt-1 text-xs text-stone-400">{formatWishDate(wish.created_at)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${wish.is_read ? "bg-stone-100 text-stone-600" : "bg-amber-100 text-amber-700"}`}>
                      {wish.is_read ? "Read" : "Unread"}
                    </span>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${wish.is_visible ? "bg-emerald-100 text-emerald-700" : "bg-stone-100 text-stone-500"}`}>
                      {wish.is_visible ? "Shown" : "Hidden"}
                    </span>
                  </div>
                </div>

                <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-stone-600">
                  {wish.message}
                </p>

                <div className="mt-5 flex flex-wrap gap-3 border-t border-stone-100 pt-4">
                  <button
                    type="button"
                    onClick={() => updateWish(wish, true)}
                    disabled={busyWishId === wish.id}
                    className="flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Eye className="h-4 w-4" />
                    Show
                  </button>
                  <button
                    type="button"
                    onClick={() => updateWish(wish, false)}
                    disabled={busyWishId === wish.id}
                    className="flex h-10 items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 text-sm font-semibold text-stone-600 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <EyeOff className="h-4 w-4" />
                    Hide
                  </button>
                  {busyWishId === wish.id && (
                    <span className="flex items-center text-xs text-stone-400">Saving…</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
