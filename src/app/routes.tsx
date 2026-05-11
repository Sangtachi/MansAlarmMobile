import { createBrowserRouter } from "react-router";
import { Home } from "./pages/Home";
import { Mission } from "./pages/Mission";
import { Reward } from "./pages/Reward";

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
]);
