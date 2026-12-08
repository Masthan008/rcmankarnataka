"use client";

import { useEffect, useRef, useState } from "react";
import { formatINR } from "@/lib/format";

export function AnimatedPrice({ amount }: { amount: number }) {
  const [displayed, setDisplayed] = useState(0);
  const displayedRef = useRef(0);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const startValue = displayedRef.current;
    const duration = hasAnimatedRef.current ? 500 : 900;
    hasAnimatedRef.current = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => {
        displayedRef.current = amount;
        setDisplayed(amount);
      });
      return () => cancelAnimationFrame(frame);
    }

    let frame = 0;
    let start = 0;
    const animate = (now: number) => {
      if (!start) start = now;
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = Math.round(startValue + (amount - startValue) * eased);
      displayedRef.current = nextValue;
      setDisplayed(nextValue);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [amount]);

  return <span aria-label={formatINR(amount)}>{formatINR(displayed)}</span>;
}
