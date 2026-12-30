import { motion, AnimatePresence } from "motion/react";
import Confetti from "@/components/ui/confetti";
import Marquee from "@/components/ui/marquee";
import { cn } from "@/lib/utils";
import {
  Clock,
  MessageCircle,
  Send,
  CheckCircle,
  XCircle,
  HelpCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { formatEventDate } from "@/lib/format-event-date";
import { useInvitation } from "@/features/invitation";
import { fetchWishes, createWish, checkWishSubmitted } from "@/services/api";
import { getGuestName } from "@/lib/invitation-storage";
import { useMotionPreset, staggerContainer, stagger } from "@/lib/motion";
import { useTranslation } from "@/lib/i18n";
import componentStyles from "@/config/components.json";
import { supabase } from "@/lib/supabase";

export default function Wishes() {
  const { uid } = useInvitation();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const fade = useMotionPreset("fade");
  const fadeUp = useMotionPreset("fadeUp");
  const scaleIn = useMotionPreset("scaleIn");
  const [showConfetti, setShowConfetti] = useState(false);
  const [newWish, setNewWish] = useState("");
  const [guestName, setGuestName] = useState("");
  const [isNameFromInvitation, setIsNameFromInvitation] = useState(false);
  const [hasSubmittedWish, setHasSubmittedWish] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedWish, setSelectedWish] = useState(null);
  const apiEnabled = Boolean(supabase);

  useEffect(() => {
    const storedGuestName = getGuestName();
    if (storedGuestName) {
      setGuestName(storedGuestName);
      setIsNameFromInvitation(true);
    }
  }, []);

  useEffect(() => {
    const checkSubmissionStatus = async () => {
      if (apiEnabled && uid && guestName && isNameFromInvitation) {
        try {
          const response = await checkWishSubmitted(uid, guestName);
          if (response.success && response.hasSubmitted) setHasSubmittedWish(true);
        } catch (error) {
          console.error("Error checking wish status:", error);
        }
      }
    };
    checkSubmissionStatus();
  }, [apiEnabled, uid, guestName, isNameFromInvitation]);

  const { data: wishes = [], isLoading, error } = useQuery({
    queryKey: ["wishes", uid],
    queryFn: async () => {
      const response = await fetchWishes(uid);
      if (response.success) return response.data;
      throw new Error(t("wishes.failedLoad"));
    },
    enabled: apiEnabled && !!uid,
    staleTime: 30 * 1000,
  });

  const createWishMutation = useMutation({
    mutationFn: (wishData) => createWish(uid, wishData),
    onSuccess: (response) => {
      if (response.success) {
        queryClient.setQueryData(["wishes", uid], (old = []) => old);
        setNewWish("");
        setHasSubmittedWish(true);
        setErrorMessage("");
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
      }
    },
    onError: (err) => {
      console.error("Error submitting wish:", err);
      if (err.code === "DUPLICATE_WISH" || err.message.includes("already submitted")) {
        setHasSubmittedWish(true);
        setErrorMessage("");
      } else {
        setErrorMessage(t("wishes.failedSubmit"));
        setTimeout(() => setErrorMessage(""), 5000);
      }
    },
  });

  const handleSubmitWish = async (event) => {
    event.preventDefault();
    if (!newWish.trim() || !guestName.trim()) return;
    if (!apiEnabled || !uid) {
      setErrorMessage("This feature is under development.");
      setTimeout(() => setErrorMessage(""), 5000);
      return;
    }
    setErrorMessage("");
    createWishMutation.mutate({ name: guestName.trim(), message: newWish.trim() });
  };

  const getAttendanceIcon = (status) => {
    const normalizedStatus = status?.toLowerCase();
    switch (normalizedStatus) {
      case "attending":
        return <CheckCircle className={cn("w-4 h-4 text-emerald-500")} />;
      case "not_attending":
      case "not-attending":
        return <XCircle className={cn("w-4 h-4 text-rose-500")} />;
      case "maybe":
        return <HelpCircle className={cn("w-4 h-4 text-amber-500")} />;
      default:
        return null;
    }
  };

  return (
    <>
      <section id="wishes" className={cn("min-h-screen relative overflow-hidden")}>
        <Confetti show={showConfetti} />
        <div className={cn("container mx-auto px-4 py-20 relative z-10")}>
          <motion.div
            variants={staggerContainer()}
            initial="hidden"
            animate="visible"
            className={cn("text-center space-y-4 mb-16")}
          >
            <motion.span variants={fadeUp} className={cn("inline-block text-rose-500 font-medium")}>
              {t("wishes.subTitle")}
            </motion.span>
            <motion.h2 variants={fadeUp} className={cn("text-4xl md:text-5xl font-serif text-gray-800")}>
              {t("wishes.title")}
            </motion.h2>
            <motion.div variants={scaleIn} className={cn("flex items-center justify-center gap-4 pt-4")}>
              <div className={cn("h-[1px] w-12 bg-rose-200")} />
              <MessageCircle className={cn("w-5 h-5 text-rose-400")} />
              <div className={cn("h-[1px] w-12 bg-rose-200")} />
            </motion.div>
          </motion.div>

          <div className={cn("max-w-2xl mx-auto space-y-6")}>
            {isLoading && (
              <div className={cn("flex items-center justify-center py-12")}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: 44 }}
                  transition={{ duration: 1.2, ease: "easeOut", repeat: Infinity, repeatType: "reverse" }}
                  className={cn("h-px bg-rose-600")}
                />
              </div>
            )}

            {error && !isLoading && (
              <div className={cn("text-center py-8")}>
                <p className={cn("text-rose-600")}>{error.message}</p>
              </div>
            )}

            {!isLoading && !error && wishes.length === 0 && (
              <div className={cn("text-center py-12")}>
                <MessageCircle className={cn("w-12 h-12 text-gray-300 mx-auto mb-4")} />
                <p className={cn("text-gray-500")}>{t("wishes.emptyState")}</p>
              </div>
            )}

            {!isLoading && wishes.length > 0 && (
              <AnimatePresence>
                <Marquee pauseOnHover repeat={2} className={cn("[--duration:60s] [--gap:1rem] py-2")}>
                  {wishes.map((wish, index) => (
                    <motion.div
                      key={wish.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={stagger(index, 0.1)}
                      className={cn("group relative w-[300px] h-[160px] flex-shrink-0 cursor-pointer")}
                      onClick={() => setSelectedWish(wish)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className={cn("absolute inset-0 bg-gradient-to-br from-rose-100/60 to-pink-100/60 rounded-2xl transform transition-transform group-hover:scale-[1.02] duration-300")} />
                      <div className={cn("relative h-full backdrop-blur-sm bg-white/90 p-4 rounded-2xl border border-rose-100/50 shadow-md flex flex-col")}>
                        <div className={cn("flex items-center space-x-3 mb-3")}>
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white text-sm font-semibold shadow-sm">
                              {wish.name[0].toUpperCase()}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2">
                              <h4 className="max-w-[140px] truncate text-sm font-semibold text-gray-800">{wish.name}</h4>
                              {getAttendanceIcon(wish.attendance)}
                            </div>
                            <div className="mt-0.5 flex items-center space-x-1 text-xs text-gray-400">
                              <Clock className="h-3 w-3 flex-shrink-0" />
                              <time className="truncate">{formatEventDate(wish.created_at, "short", true)}</time>
                            </div>
                          </div>
                          {Date.now() - new Date(wish.created_at).getTime() < 3600000 && (
                            <span className="flex-shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-600">New</span>
                          )}
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <p className="line-clamp-3 text-sm leading-relaxed text-gray-600">{wish.message}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </Marquee>
              </AnimatePresence>
            )}
          </div>

          <AnimatePresence>
            {selectedWish && (
              <motion.div
                variants={fade}
                initial="hidden"
                animate="visible"
                exit="exit"
                onClick={() => setSelectedWish(null)}
                className={cn("fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm")}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  onClick={(event) => event.stopPropagation()}
                  className={cn(componentStyles.modals.radius, componentStyles.modals.border, componentStyles.modals.background, componentStyles.modals.shadow, "max-h-[80vh] w-full max-w-2xl overflow-y-auto")}
                >
                  <div className="sticky top-0 border-b border-rose-100 bg-gradient-to-br from-rose-50 to-pink-50 p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-pink-500 text-2xl font-semibold text-white shadow-lg">
                          {selectedWish.name[0].toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-gray-800">{selectedWish.name}</h3>
                          <div className="mt-1 flex items-center space-x-2 text-sm text-gray-500">
                            <Clock className="h-4 w-4" />
                            <time>{formatEventDate(selectedWish.created_at, "long", true)}</time>
                          </div>
                        </div>
                      </div>
                      <button onClick={() => setSelectedWish(null)} className="rounded-full p-2 transition-colors hover:bg-white/50" aria-label="Close">
                        <XCircle className="h-6 w-6 text-gray-400 hover:text-gray-600" />
                      </button>
                    </div>
                    {selectedWish.attendance && (
                      <div className="mt-4 flex items-center space-x-2">
                        {getAttendanceIcon(selectedWish.attendance)}
                        <span className="text-sm font-medium text-gray-700">
                          {selectedWish.attendance === "ATTENDING" && t("wishes.attending")}
                          {selectedWish.attendance === "NOT_ATTENDING" && t("wishes.notAttending")}
                          {selectedWish.attendance === "MAYBE" && t("wishes.maybe")}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <p className="whitespace-pre-wrap text-base leading-relaxed text-gray-700">{selectedWish.message}</p>
                  </div>
                  <div className="sticky bottom-0 flex justify-end border-t border-gray-100 bg-gray-50 p-4">
                    <button onClick={() => setSelectedWish(null)} className="rounded-lg bg-rose-500 px-6 py-2 font-medium text-white transition-colors hover:bg-rose-600">
                      {t("wishes.close")}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div variants={fadeUp} initial="hidden" animate="visible" className="mx-auto mt-12 max-w-2xl">
            {hasSubmittedWish ? (
              <div className="rounded-2xl border border-emerald-100 bg-white/80 p-8 text-center shadow-lg backdrop-blur-sm">
                <div className="flex flex-col items-center space-y-4">
                  <CheckCircle className="h-16 w-16 text-emerald-500" />
                  <h3 className="font-serif text-2xl text-gray-800">{t("wishes.thankYou")}</h3>
                  <p className="text-gray-600">{t("wishes.successMessage")}</p>
                  <p className="text-sm italic text-gray-500">{t("wishes.oneMessageLimit")}</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitWish} className="relative">
                <div className="rounded-2xl border border-rose-100/50 bg-white/80 p-6 shadow-lg backdrop-blur-sm">
                  <AnimatePresence>
                    {errorMessage && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mb-4 flex items-center space-x-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-600"
                      >
                        <AlertCircle className="h-5 w-5 flex-shrink-0" />
                        <span>{errorMessage}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div className="mb-4">
                    <label htmlFor="guestName" className="mb-2 block text-sm font-medium text-gray-700">{t("wishes.nameLabel")}</label>
                    <input
                      id="guestName"
                      type="text"
                      value={guestName}
                      onChange={(event) => setGuestName(event.target.value)}
                      placeholder={t("wishes.namePlaceholder")}
                      className="w-full rounded-xl border border-rose-100 bg-white/80 px-4 py-3 outline-none transition-all focus:border-rose-300 focus:ring-2 focus:ring-rose-100"
                      required
                      maxLength={100}
                      disabled={isNameFromInvitation}
                    />
                  </div>
                  <div className="mb-6">
                    <label htmlFor="wishMessage" className="mb-2 block text-sm font-medium text-gray-700">{t("wishes.messageLabel")}</label>
                    <textarea
                      id="wishMessage"
                      value={newWish}
                      onChange={(event) => setNewWish(event.target.value)}
                      placeholder={t("wishes.messagePlaceholder")}
                      className="min-h-[120px] w-full resize-none rounded-xl border border-rose-100 bg-white/80 px-4 py-3 outline-none transition-all focus:border-rose-300 focus:ring-2 focus:ring-rose-100"
                      required
                      maxLength={500}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={createWishMutation.isPending || !guestName.trim() || !newWish.trim()}
                    className="flex w-full items-center justify-center space-x-2 rounded-xl bg-rose-500 px-6 py-3 font-medium text-white shadow-md transition-all hover:bg-rose-600 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {createWishMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                    <span>{createWishMutation.isPending ? t("wishes.sending") : t("wishes.sendWish")}</span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </section>
    </>
  );
}
