import { supabase } from "@/lib/supabase";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "");

/**
 * Return the approved wishes for the public invitation.
 * Row Level Security also enforces visibility in the database.
 */
export async function fetchWishes(uid, options = {}) {
  if (!supabase) throw new Error("Wishes are not configured yet.");

  const { limit = 50, offset = 0 } = options;
  const { data, error, count } = await supabase
    .from("wishes")
    .select("id, name, message, attendance, created_at", { count: "exact" })
    .eq("invitation_uid", uid)
    .eq("is_visible", true)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw new Error(error.message);
  return {
    success: true,
    data: data || [],
    pagination: { total: count || 0, limit, offset },
  };
}

/**
 * Submit a wish. New rows are hidden until the admin approves them.
 */
export async function createWish(uid, wishData) {
  if (!supabase) throw new Error("Wishes are not configured yet.");

  const { data, error } = await supabase
    .from("wishes")
    .insert({
      invitation_uid: uid,
      name: wishData.name,
      message: wishData.message,
      attendance: wishData.attendance || "MAYBE",
    })
    .select("id, name, message, attendance, created_at")
    .single();

  if (error) {
    const requestError = new Error(
      error.code === "23505"
        ? "You have already submitted a wish."
        : error.message,
    );
    if (error.code === "23505") requestError.code = "DUPLICATE_WISH";
    throw requestError;
  }

  return { success: true, data };
}

/**
 * Check for an existing guest wish without exposing hidden wish contents.
 */
export async function checkWishSubmitted(uid, name) {
  if (!supabase) throw new Error("Wishes are not configured yet.");

  const { data, error } = await supabase.rpc("has_guest_submitted_wish", {
    p_invitation_uid: uid,
    p_name: name,
  });

  if (error) throw new Error(error.message);
  return { success: true, hasSubmitted: Boolean(data) };
}

export async function deleteWish(uid, wishId) {
  if (!supabase) throw new Error("Wishes are not configured yet.");
  const { error } = await supabase
    .from("wishes")
    .delete()
    .eq("id", wishId)
    .eq("invitation_uid", uid);
  if (error) throw new Error(error.message);
  return { success: true };
}

export async function fetchAttendanceStats(uid) {
  if (!supabase) throw new Error("Wishes are not configured yet.");
  const { data, error } = await supabase
    .from("wishes")
    .select("attendance")
    .eq("invitation_uid", uid)
    .eq("is_visible", true);
  if (error) throw new Error(error.message);

  const rows = data || [];
  return {
    success: true,
    data: {
      attending: rows.filter((row) => row.attendance === "ATTENDING").length,
      not_attending: rows.filter((row) => row.attendance === "NOT_ATTENDING").length,
      maybe: rows.filter((row) => row.attendance === "MAYBE").length,
      total: rows.length,
    },
  };
}

/**
 * Retained for API-backed invitation configurations outside GitHub Pages.
 */
export async function fetchInvitation(uid) {
  const response = await fetch(`${API_URL}/api/invitation/${encodeURIComponent(uid)}`);
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "Failed to fetch invitation");
  }
  return response.json();
}
