"use client";

import { useEffect, useState } from "react";
import { formatINR } from "@/lib/format";

export function AnimatedPrice({ amount }: { amount: number }) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    const duration = 900;
    let frame = 0;
    let start = 0;
    const animate = (now: number) => {
      if (!start) start = now;
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(Math.round(amount * eased));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [amount]);

  return <>{formatINR(displayed)}</>;
}
