import { useEffect, useState } from "react";

export interface PointerModality {
  /** Fine pointer (mouse) available */
  fine: boolean;
  /** Coarse pointer (touch) primary */
  coarse: boolean;
  /** Hover capability */
  canHover: boolean;
  /** Prefer lightweight visuals (touch / small screens) */
  lightweight: boolean;
}

function readModality(): PointerModality {
  if (typeof window === "undefined") {
    return { fine: true, coarse: false, canHover: true, lightweight: false };
  }
  const fine = window.matchMedia("(pointer: fine)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const canHover = window.matchMedia("(hover: hover)").matches;
  const narrow = window.matchMedia("(max-width: 860px)").matches;
  return {
    fine,
    coarse,
    canHover,
    lightweight: coarse || (!canHover && narrow) || narrow,
  };
}

export function usePointerModality(): PointerModality {
  const [modality, setModality] = useState<PointerModality>(readModality);

  useEffect(() => {
    const update = () => setModality(readModality());
    const mqs = [
      window.matchMedia("(pointer: fine)"),
      window.matchMedia("(pointer: coarse)"),
      window.matchMedia("(hover: hover)"),
      window.matchMedia("(max-width: 860px)"),
    ];
    for (const mq of mqs) mq.addEventListener("change", update);
    window.addEventListener("resize", update);
    update();
    return () => {
      for (const mq of mqs) mq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return modality;
}
