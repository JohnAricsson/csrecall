"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useGameStore } from "@/stores/gameStore";

export function StoreHydrator() {
  const { status } = useSession();
  const pathname = usePathname();
  const hydrateFromServer = useGameStore((s) => s.hydrateFromServer);
  const inFlightRef = useRef(false);
  const hydratedAuthRef = useRef(false);

  useEffect(() => {
    if (status === "authenticated") {
      // /profile hydrates the store directly from its projected SSR query — avoid duplicate API fetch
      if (pathname === "/profile") {
        hydratedAuthRef.current = true;
        return;
      }

      if (hydratedAuthRef.current || inFlightRef.current) return;

      inFlightRef.current = true;
      fetch("/api/user/progress")
        .then((res) => res.json())
        .then((payload) => {
          if (payload?.ok && payload?.data) {
            hydratedAuthRef.current = true;
            hydrateFromServer(payload.data);
          }
        })
        .catch((err) => {
          console.error(
            "[StoreHydrator] Error fetching progress from database:",
            err,
          );
        })
        .finally(() => {
          inFlightRef.current = false;
        });
    } else if (status === "unauthenticated") {
      hydratedAuthRef.current = false;
      hydrateFromServer({
        xp: 0,
        streakDays: 0,
        completedChapterIds: [],
        completedTopics: [],
        defusedTrapIds: [],
        masteredFlashcardIds: [],
      });
    }
  }, [status, pathname, hydrateFromServer]);

  return null;
}
