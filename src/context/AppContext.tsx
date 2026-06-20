import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { Profile, Progress, User } from "../types";
import { PROFILES } from "../data/profiles";
import { INITIAL_PROGRESS } from "../data/progress";

type AppState = {
  user: User | null;
  profile: Profile | null;
  profiles: Profile[];
  myList: string[];
  progress: Progress[];
  recentSearches: string[];
};

type AppContextValue = AppState & {
  login: (email: string) => void;
  logout: () => void;
  selectProfile: (id: string) => void;
  exitProfile: () => void;
  toggleMyList: (titleId: string) => void;
  isInMyList: (titleId: string) => boolean;
  updateProgress: (p: Progress) => void;
  addRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

const LS = "streamflix.state.v1";

type Persisted = Pick<
  AppState,
  "user" | "profile" | "myList" | "progress" | "recentSearches"
>;

const isObject = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x);

const isStringArray = (x: unknown): x is string[] =>
  Array.isArray(x) && x.every((s) => typeof s === "string");

const isProgressArray = (x: unknown): boolean =>
  Array.isArray(x) &&
  x.every(
    (p) =>
      isObject(p) &&
      typeof p.titleId === "string" &&
      typeof p.positionSec === "number" &&
      typeof p.durationSec === "number" &&
      typeof p.updatedAt === "string" &&
      (p.episodeId === undefined || typeof p.episodeId === "string")
  );

const isUser = (x: unknown): boolean =>
  x === null ||
  (isObject(x) &&
    typeof x.id === "string" &&
    typeof x.email === "string" &&
    typeof x.name === "string" &&
    typeof x.plan === "string" &&
    typeof x.joinedAt === "string");

const isProfile = (x: unknown): boolean =>
  x === null ||
  (isObject(x) &&
    typeof x.id === "string" &&
    typeof x.name === "string" &&
    typeof x.avatar === "string" &&
    typeof x.isKid === "boolean" &&
    typeof x.color === "string");

const isPersisted = (x: unknown): x is Persisted => {
  if (!isObject(x)) return false;
  if (!("user" in x) || !isUser(x.user)) return false;
  if (!("profile" in x) || !isProfile(x.profile)) return false;
  if (!("myList" in x) || !isStringArray(x.myList)) return false;
  if (!("progress" in x) || !isProgressArray(x.progress)) return false;
  if (!("recentSearches" in x) || !isStringArray(x.recentSearches)) return false;
  return true;
};

const load = (): Persisted | null => {
  try {
    const raw = localStorage.getItem(LS);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isPersisted(parsed)) {
      // Corrupt or schema-drifted blob — drop it rather than crash.
      // eslint-disable-next-line no-console
      console.warn("[streamflix] dropping invalid persisted state");
      localStorage.removeItem(LS);
      return null;
    }
    return parsed;
  } catch {
    try {
      localStorage.removeItem(LS);
    } catch {
      /* ignore */
    }
    return null;
  }
};

const save = (s: Persisted) => {
  try {
    localStorage.setItem(LS, JSON.stringify(s));
  } catch {
    /* ignore */
  }
};

export function AppProvider({ children }: { children: ReactNode }) {
  const persisted = load();
  const [user, setUser] = useState<User | null>(persisted?.user ?? null);
  const [profile, setProfile] = useState<Profile | null>(
    persisted?.profile ?? null
  );
  const [myList, setMyList] = useState<string[]>(
    persisted?.myList ?? ["t9", "t16", "t24", "t27"]
  );
  const [progress, setProgress] = useState<Progress[]>(
    persisted?.progress ?? INITIAL_PROGRESS
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(
    persisted?.recentSearches ?? []
  );

  useEffect(() => {
    save({ user, profile, myList, progress, recentSearches });
  }, [user, profile, myList, progress, recentSearches]);

  const login = useCallback((email: string) => {
    const safe = email.trim() || "demo@streamflix.app";
    const name = safe.split("@")[0].replace(/[._-]/g, " ");
    setUser({
      id: "u_demo",
      email: safe,
      name: name.charAt(0).toUpperCase() + name.slice(1),
      plan: "Premium",
      joinedAt: new Date().toISOString(),
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setProfile(null);
  }, []);

  const selectProfile = useCallback((id: string) => {
    const p = PROFILES.find((x) => x.id === id) ?? null;
    setProfile(p);
  }, []);

  const exitProfile = useCallback(() => setProfile(null), []);

  const toggleMyList = useCallback((titleId: string) => {
    setMyList((cur) =>
      cur.includes(titleId)
        ? cur.filter((id) => id !== titleId)
        : [titleId, ...cur]
    );
  }, []);

  const isInMyList = useCallback(
    (titleId: string) => myList.includes(titleId),
    [myList]
  );

  const updateProgress = useCallback((p: Progress) => {
    setProgress((cur) => {
      const without = cur.filter(
        (x) => !(x.titleId === p.titleId && x.episodeId === p.episodeId)
      );
      return [p, ...without].slice(0, 50);
    });
  }, []);

  const addRecentSearch = useCallback((q: string) => {
    const term = q.trim();
    if (!term) return;
    setRecentSearches((cur) =>
      [term, ...cur.filter((x) => x.toLowerCase() !== term.toLowerCase())].slice(
        0,
        8
      )
    );
  }, []);

  const clearRecentSearches = useCallback(() => setRecentSearches([]), []);

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      profile,
      profiles: PROFILES,
      myList,
      progress,
      recentSearches,
      login,
      logout,
      selectProfile,
      exitProfile,
      toggleMyList,
      isInMyList,
      updateProgress,
      addRecentSearch,
      clearRecentSearches,
    }),
    [
      user,
      profile,
      myList,
      progress,
      recentSearches,
      login,
      logout,
      selectProfile,
      exitProfile,
      toggleMyList,
      isInMyList,
      updateProgress,
      addRecentSearch,
      clearRecentSearches,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
