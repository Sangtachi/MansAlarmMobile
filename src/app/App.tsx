import { useEffect } from "react";
import { RouterProvider, createBrowserRouter, Outlet } from "react-router";
import { Home } from "./pages/Home";
import { Mission } from "./pages/Mission";
import { Reward } from "./pages/Reward";
import { Store } from "./pages/Store";
import { Club } from "./pages/Club";
import { BottomNav } from "./components/BottomNav";
import { consumePendingAlarmRoute, getAlarmStatusNative, isMissionCompletedTodayNative } from "@/lib/nativeAlarm";

function RootLayout() {
  return (
    <div className="min-h-screen bg-black flex flex-col relative">
      {/*
          1층 (바닥): 광고 슬롯 (웹 플레이스홀더 / 네이티브 AdMob)
          2층: BottomNav 메뉴
          3층: Page Content
      */}
      <div className="flex-1">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: "/", Component: Home },
      { path: "/mission", Component: Mission },
      { path: "/reward", Component: Reward },
      { path: "/store", Component: Store },
      { path: "/club", Component: Club },
    ],
  },
]);

function AlarmRouteBridge() {
  useEffect(() => {
    let cancelled = false;
    const checkInitialState = async () => {
      try {
        const status = await getAlarmStatusNative();
        const completed = await isMissionCompletedTodayNative();
        if (status.enabled && !completed) {
          void router.navigate("/mission?from=app_launch");
          return;
        }
        const path = await consumePendingAlarmRoute();
        if (!cancelled && path) void router.navigate(path);
      } catch {}
    };
    void checkInitialState();
  }, []);

  return <RouterProvider router={router} />;
}

export default function App() {
  return <AlarmRouteBridge />;
}
