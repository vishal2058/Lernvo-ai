"use client";

import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { adoptGuest, useStudy } from "@/lib/study";

/** Who is studying, and what they have finished. Work done before signing up moves into the account. */
export function useLearner() {
  const { user, loading } = useAuth();
  const study = useStudy(user?.uid);
  useEffect(() => {
    if (user) adoptGuest(user.uid);
  }, [user]);
  return { user, loading, study };
}
