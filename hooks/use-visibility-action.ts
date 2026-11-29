import { useSubmitData } from "@/hooks/use-submit-data";
import { API_ENDPOINTS } from "@/lib/endpoints";

export type VisibilityAction = "pause" | "unpause" | "hired" | "lookingAgain" | "stillLooking";

const MESSAGES: Record<VisibilityAction, string> = {
  pause: "Your profile is paused. Companies can't see it until you unpause.",
  unpause: "You're back in the pool",
  hired: "Congratulations on the new role!",
  lookingAgain: "You're back in the pool",
  stillLooking: "Thanks! Your profile stays live.",
};

export const useVisibilityAction = function (action: VisibilityAction, onDone?: () => void) {
  return useSubmitData<void>({
    url: API_ENDPOINTS.candidate[action],
    getBody: () => ({}),
    onSuccessMessage: MESSAGES[action],
    onSuccess: () => onDone?.(),
  });
};
