"use client";

import { motion } from "motion/react";
import type { ElementType } from "react";

type Props = {
  text: string;
  play?: boolean;
  delay?: number;
  stagger?: number;
  className?: string;
  wordClassName?: string;
  as?: ElementType;
};

/** Word-by-word masked reveal. Screen readers get the plain string. */
export function SplitText({
  text,
  play = true,
  delay = 0,
  stagger = 0.06,
  className,
  wordClassName = "",
  as: Tag = "span",
}: Props) {
  const words = text.split(" ");
  return (
    <Tag className={className}>
      <span className="sr-only">{`${text} `}</span>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden="true"
          className="-mb-[0.18em] inline-block overflow-hidden pb-[0.18em] align-top"
        >
          {/* The padding stretches the word's box under its descenders, so a
              background-clip gradient (text-gradient) reaches the tail of a g or y;
              the negative margin keeps the line where it was. */}
          <motion.span
            className={`-mb-[0.18em] inline-block pb-[0.18em] will-change-transform ${wordClassName}`}
            initial={{ y: "110%", rotate: 4 }}
            animate={play ? { y: "0%", rotate: 0 } : { y: "110%", rotate: 4 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: delay + i * stagger }}
          >
            {word}
          </motion.span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}
