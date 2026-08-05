import { createBrowserRouter } from "react-router";
import { Home } from "./pages/Home";
import { Mission } from "./pages/Mission";
import { Reward } from "./pages/Reward";
import { Store } from "./pages/Store";
import { Club } from "./pages/Club";

/** Kept for compatibility; App.tsx owns the live router instance for alarm deep links. */
export const router = createBrowserRouter([
  {
    path: "/",
    Component: Home,
  },
  {
    path: "/mission",
    Component: Mission,
  },
  {
    path: "/reward",
    Component: Reward,
  },
  {
    path: "/store",
    Component: Store,
  },
  {
    path: "/club",
    Component: Club,
  },
]);
