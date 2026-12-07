import { useState } from "react";
import { getShowBookedCount } from "./api";

type State = { checking: number | null; blockedId: number | null; count: number };

const idle: State = { checking: null, blockedId: null, count: 0 };

export function useShowBookingGuard() {
  const [state, setState] = useState<State>(idle);

  async function guard(showId: number, onClear: () => void) {
    setState({ ...idle, checking: showId });
    try {
      const count = await getShowBookedCount(showId);
      if (count > 0) {
        setState({ checking: null, blockedId: showId, count });
      } else {
        setState(idle);
        onClear();
      }
    } catch {
      setState(idle);
      onClear();
    }
  }

  function dismiss() {
    setState(idle);
  }

  return {
    isChecking: (id: number) => state.checking === id,
    isBlocked: (id: number) => state.blockedId === id,
    blockedCount: state.count,
    guard,
    dismiss,
  };
}
