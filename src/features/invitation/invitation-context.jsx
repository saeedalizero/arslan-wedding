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

const API_URL = import.meta.env.VITE_API_URL;
const STATIC_INVITATION_UID = import.meta.env.VITE_INVITATION_UID || null;
const IS_STATIC_INVITATION = !API_URL || Boolean(STATIC_INVITATION_UID);

export function InvitationProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const invitationUid = useMemo(() => {
    if (STATIC_INVITATION_UID) return STATIC_INVITATION_UID;
    if (!API_URL) return null;

    const basePath = import.meta.env.BASE_URL || "/";
    const normalizedPath = location.pathname.startsWith(basePath)
      ? location.pathname.slice(basePath.length)
      : location.pathname.replace(/^\/+/, "");
    const pathSegments = normalizedPath.split("/").filter(Boolean);
    let uidFromUrl = pathSegments.length > 0 ? pathSegments[0] : null;

    if (!uidFromUrl) {
      const urlParams = new URLSearchParams(location.search);
      uidFromUrl = urlParams.get("uid");
    }

    if (uidFromUrl) {
      storeWeddingUid(uidFromUrl);
      return uidFromUrl;
    }

    return getWeddingUid() || null;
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

    if (!IS_STATIC_INVITATION) {
      const hasUidInPath = location.pathname !== "/" && location.pathname !== "";
      const hasGuestParam = urlParams.has("guest");
      const hasUidParam = urlParams.has("uid");
      if ((hasUidInPath || hasGuestParam || hasUidParam) && hasInvitationData()) {
        window.history.replaceState({}, "", import.meta.env.BASE_URL);
      }
    }
  }, [location.pathname, location.search, navigate]);

  const { data: config, isLoading, error } = useQuery({
    queryKey: ["invitation", API_URL || "static", invitationUid],
    queryFn: async () => {
      const response = await fetchInvitation(invitationUid);
      if (response.success) return response.data;
      throw new Error("Failed to load invitation");
    },
    enabled: !IS_STATIC_INVITATION && !!invitationUid,
    staleTime: 10 * 60 * 1000,
  });

  return (
    <InvitationContext.Provider value={{
      uid: invitationUid,
      config,
      isLoading: IS_STATIC_INVITATION ? false : isLoading,
      error: IS_STATIC_INVITATION ? null : error?.message,
    }}>
      {children}
    </InvitationContext.Provider>
  );
}
