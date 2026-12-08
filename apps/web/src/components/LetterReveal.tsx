import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import "./LetterReveal.css";

export function LetterReveal({
  text,
  className = "",
  as: Tag = "h1",
  id,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "p";
  id?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const chars = Array.from(text);

  if (reduced) {
    const Comp = Tag;
    return (
      <Comp id={id} className={className}>
        {text}
      </Comp>
    );
  }

  return (
    <Tag
      id={id}
      className={`letter-reveal ${className}`.trim()}
      aria-label={text}
    >
      {chars.map((ch, i) => (
        <motion.span
          key={`${ch}-${i}`}
          className="letter-reveal__char"
          aria-hidden="true"
          initial={{ opacity: 0, y: 28, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            duration: 0.45,
            delay: 0.04 * i,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {ch === " " ? "\u00A0" : ch}
        </motion.span>
      ))}
    </Tag>
  );
}
