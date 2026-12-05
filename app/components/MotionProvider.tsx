"use client";

import { MotionConfig } from "framer-motion";
import { ReactNode } from "react";

/**
 * Honors the OS "reduce motion" setting for every framer-motion animation on the
 * site: transforms and layout moves are dropped, opacity fades still run, so all
 * content still appears exactly where it would.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
