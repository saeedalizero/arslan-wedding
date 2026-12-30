import { useMemo, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchInvitation } from "@/services/api";
import {
  getWeddingUid,
  storeWeddingUid,
  storeGuestName,
  hasInvitationData,
} from "@/lib/invitation-storage";
import { safeBase64 } from "@/lib/base64";
import { InvitationContext } from "./invitation-context-definition";

// A Pages deployment is a static invitation unless an API URL is explicitly
// configured at build time. Never call localhost from the public website.
const API_URL = import.meta.env.VITE_API_URL;
const IS_STATIC_INVITATION = !API_URL;

export function InvitationProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const invitationUid = useMemo(() => {
    // The wedding details are bundled with the static site. Do not interpret
    // the GitHub Pages base path (for example, /arslan-wedding/) as a UID.
    if (IS_STATIC_INVITATION) return null;

    let uidFromUrl = null;
    const pathSegments = location.pathname.split("/").filter(Boolean);

    if (pathSegments.length > 0) {
      uidFromUrl = pathSegments[0];
    }

    if (!uidFromUrl) {
      const urlParams = new URLSearchParams(location.search);
      uidFromUrl = urlParams.get("uid");
    }

    const storedUid = getWeddingUid();

    if (uidFromUrl && uidFromUrl !== storedUid) {
      storeWeddingUid(uidFromUrl);
      return uidFromUrl;
    }

    if (uidFromUrl) {
      storeWeddingUid(uidFromUrl);
      return uidFromUrl;
    }

    return storedUid || import.meta.env.VITE_INVITATION_UID || null;
  }, [location.pathname, location.search]);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const guestParam = urlParams.get("guest");

    if (guestParam) {
      try {
        const decodedName = safeBase64.decode(guestParam);
        if (decodedName) storeGuestName(decodedName);
      } catch (error) {
        console.error("Error decoding guest name:", error);
      }
    }

    // Only API-backed personalized invitation routes should be cleaned.
    // In static mode this would incorrectly remove the GitHub Pages base path.
    if (!IS_STATIC_INVITATION) {
      const hasUidInPath = location.pathname !== "/" && location.pathname !== "";
      const hasGuestParam = urlParams.has("guest");
      const hasUidParam = urlParams.has("uid");

      if (
        (hasUidInPath || hasGuestParam || hasUidParam) &&
        hasInvitationData()
      ) {
        window.history.replaceState({}, "", import.meta.env.BASE_URL);
      }
    }
  }, [location.pathname, location.search, navigate]);

  const {
    data: config,
    isLoading,
    error,
  } = useQuery({
    queryKey: [
      "invitation",
      IS_STATIC_INVITATION ? "static" : API_URL,
      invitationUid,
    ],
    queryFn: async () => {
      const response = await fetchInvitation(invitationUid);
      if (response.success) return response.data;
      throw new Error("Failed to load invitation");
    },
    enabled: !IS_STATIC_INVITATION && !!invitationUid,
    staleTime: 10 * 60 * 1000,
  });

  return (
    <InvitationContext.Provider
      value={{
        uid: invitationUid,
        config,
        isLoading: IS_STATIC_INVITATION ? false : isLoading,
        error: IS_STATIC_INVITATION ? null : error?.message,
      }}
    >
      {children}
    </InvitationContext.Provider>
  );
}
