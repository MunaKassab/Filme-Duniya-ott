import { Navigate, Route, Routes } from "react-router-dom";
import { lazy, Suspense } from "react";
import type { ReactElement } from "react";
import { useApp } from "./context/AppContext";

const Landing = lazy(() => import("./pages/Landing"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Profiles = lazy(() => import("./pages/Profiles"));
const Browse = lazy(() => import("./pages/Browse"));
const Search = lazy(() => import("./pages/Search"));
const MyList = lazy(() => import("./pages/MyList"));
const Watch = lazy(() => import("./pages/Watch"));
const Account = lazy(() => import("./pages/Account"));

function Protected({ children, requireProfile = true }: { children: ReactElement; requireProfile?: boolean }) {
  const { user, profile } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  if (requireProfile && !profile) return <Navigate to="/profiles" replace />;
  return children;
}

function Loader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <div className="w-10 h-10 border-2 border-white/20 border-t-brand-500 rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/profiles"
          element={
            <Protected requireProfile={false}>
              <Profiles />
            </Protected>
          }
        />
        <Route
          path="/browse"
          element={
            <Protected>
              <Browse />
            </Protected>
          }
        />
        <Route
          path="/browse/:category"
          element={
            <Protected>
              <Browse />
            </Protected>
          }
        />
        <Route
          path="/search"
          element={
            <Protected>
              <Search />
            </Protected>
          }
        />
        <Route
          path="/my-list"
          element={
            <Protected>
              <MyList />
            </Protected>
          }
        />
        <Route
          path="/watch/:id"
          element={
            <Protected>
              <Watch />
            </Protected>
          }
        />
        <Route
          path="/account"
          element={
            <Protected>
              <Account />
            </Protected>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
