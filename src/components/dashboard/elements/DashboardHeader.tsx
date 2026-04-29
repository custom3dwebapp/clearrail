"use client";

import Image from "next/image";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { useAuthUser } from "@/lib/useAuthUser";

export default function DashboardHeader() {
  const user = useAuthUser();
  const { signOut } = useAuthActions();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut();
      router.push("/login");
    } catch (err) {
      console.error("Error signing out:", err);
    }
  };

  return (
    <header className="sticky top-0 left-0 right-0 z-50 bg-white shadow flex items-center justify-between px-6 py-3 shrink-0">
      <Image
        src="/images/Clearrail logo 66ccfc (1).avif"
        alt="Clearrail"
        width={140}
        height={40}
        priority
        className="h-10 w-auto"
      />
      <div className="flex items-center gap-4">
        {user?.email && (
          <span className="text-sm text-gray-700">{user.email}</span>
        )}
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white text-sm font-medium py-2 px-4 rounded"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
