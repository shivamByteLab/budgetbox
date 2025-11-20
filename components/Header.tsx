import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/authOptions";
import OfflineIndicator from "./OfflineIndicator";
import HeaderAuth from "./HeaderAuth";

export default async function Header() {
  const session = await getServerSession(authOptions);

  return (
    <header className="w-full bg-slate-800 p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="text-2xl font-bold text-white">BudgetBox</div>
      </div>

      <div className="flex items-center gap-4">
        <HeaderAuth session={session} />
        <OfflineIndicator />
      </div>
    </header>
  );
}
