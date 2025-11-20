"use client";
import{ useEffect, useState } from "react";

export default function OfflineIndicator() {
  const [online, setOnline] = useState(true);

  async function checkConnection() {
    try {
      const res = await fetch("/api/ping", { method: "GET", cache: "no-store" });
      setOnline(res.ok);
    } catch {
      setOnline(false);
    }
  }

  useEffect(() => {
    setTimeout(checkConnection, 0);

    
    function handleOnline() { checkConnection(); }
    function handleOffline() { setOnline(false); }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

   
    const interval = setInterval(checkConnection, 8000);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(interval);
    };
  }, []);

  return (
    <div
      className={`px-3 py-1 rounded-md text-sm transition-all ${
        online
          ? "bg-green-100 text-green-800 border border-green-300"
          : "bg-red-100 text-red-800 border border-red-300"
      }`}
    >
      {online ? "Online" : "Offline"}
    </div>
  );
}
