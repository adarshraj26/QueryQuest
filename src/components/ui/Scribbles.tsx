"use client";

import * as React from "react";
import { motion } from "framer-motion";

export function ScribbleCircle({
  children,
  className = "",
  strokeClassName = "text-[#8B5CF6]",
}: {
  children: React.ReactNode;
  className?: string;
  strokeClassName?: string;
}) {
  return (
    <span className={`relative inline-block px-3 py-0.5 ${className}`}>
      <svg
        viewBox="0 0 220 84"
        fill="none"
        aria-hidden="true"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute -inset-x-1.5 -inset-y-1 h-[calc(100%+8px)] w-[calc(100%+12px)] ${strokeClassName}`}
      >
        <motion.path
          d="M16 42C12 16 62 6 118 8C178 10 212 24 208 46C204 68 156 78 96 76C36 74 8 56 14 34C18 19 46 11 82 10"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.3 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.75, ease: "easeOut" }}
        />
      </svg>
      <span className="relative z-10">{children}</span>
    </span>
  );
}

export function ScribbleDoubleUnderline({
  children,
  className = "",
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={`relative inline-block pb-2 ${className}`}>
      <span className="relative z-10">{children}</span>
      <svg
        viewBox="0 0 240 18"
        fill="none"
        aria-hidden="true"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 h-3.5 w-full"
      >
        <motion.path
          d="M3 10C48 5 112 12 236 4"
          stroke="#22D3EE"
          strokeWidth="2.8"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
        <motion.path
          d="M14 15C74 11 146 16 226 10"
          stroke="#A78BFA"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.85"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
        />
      </svg>
    </span>
  );
}

export function ScribbleBurst({ className = "" }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 28 24"
      fill="none"
      aria-hidden="true"
      initial={{ scale: 0.6, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 260, damping: 16 }}
      className={`inline-block h-5 w-6 text-[#C4B5FD] ${className}`}
    >
      <path
        d="M5 18L11 5M14 20L21 8M19 21L26 16"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}

export function ScribbleSparkle({ className = "" }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      animate={{ rotate: [0, 14, -10, 0], scale: [1, 1.15, 1] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      className={`inline-block h-3.5 w-3.5 text-[#F472B6] ${className}`}
    >
      <path d="M10 1L12.2 7.8L19 10L12.2 12.2L10 19L7.8 12.2L1 10L7.8 7.8L10 1Z" />
    </motion.svg>
  );
}

export function ScribbleTag({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.span
      whileHover={{ scale: 1.04 }}
      className={`inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#A78BFA]/45 bg-[#8B5CF6]/10 px-3 py-0.5 font-handwritten text-base tracking-wide text-[#DDD6FE] ${className}`}
    >
      <ScribbleSparkle className="h-3 w-3 text-[#22D3EE]" />
      {children}
    </motion.span>
  );
}
