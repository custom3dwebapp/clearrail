"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Auth from "@/components/dashboard/elements/Auth";
import { useMe } from "@/lib/convexUtil";

export default function LoginPage() {
  const me = useMe();
  const router = useRouter();

  useEffect(() => {
    if (me) router.replace("/dashboard");
  }, [me, router]);

  return <Auth />;
}
