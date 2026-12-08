import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { usePointerModality } from "../hooks/usePointerModality";
import "./MagneticButton.css";

type Props = {
  children: ReactNode;
  className?: string;
  as?: "button" | "a";
  href?: string;
  strength?: number;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
  "data-testid"?: string;
};

export function MagneticButton({
  children,
  className = "",
  as = "button",
  href,
  strength = 0.35,
  type = "button",
  disabled,
  onClick,
  "data-testid": testId,
}: Props) {
  const reduced = usePrefersReducedMotion();
  const { canHover, fine } = usePointerModality();
  const magnetic = !reduced && canHover && fine;
  const ref = useRef<HTMLElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 280, damping: 18, mass: 0.3 });
  const sy = useSpring(y, { stiffness: 280, damping: 18, mass: 0.3 });

  const onMove = (e: React.MouseEvent) => {
    if (!magnetic || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  if (as === "a" && href) {
    return (
      <motion.a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        className={`magnetic-btn ${className}`.trim()}
        style={magnetic ? { x: sx, y: sy } : undefined}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor-hover
        data-testid={testId}
      >
        <span className="magnetic-btn__shine" aria-hidden="true" />
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      className={`magnetic-btn ${className}`.trim()}
      style={magnetic ? { x: sx, y: sy } : undefined}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      data-cursor-hover
      data-testid={testId}
      disabled={disabled}
      onClick={onClick}
    >
      <span className="magnetic-btn__shine" aria-hidden="true" />
      {children}
    </motion.button>
  );
}
