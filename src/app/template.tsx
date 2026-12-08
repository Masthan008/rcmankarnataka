"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  const prefersReducedMotion = useReducedMotion();
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = contentRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const candidates = "h1, h2, h3, h4, p, blockquote, label";
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("site-text-reveal-visible");
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    const observeElement = (element: HTMLElement) => {
      if (
        element.dataset.siteTextReveal ||
        element.closest(".hero-stagger, .text-reveal, .text-reveal-copy")
      ) {
        return;
      }
      element.dataset.siteTextReveal = "true";
      element.classList.add("site-text-reveal");
      revealObserver.observe(element);
    };

    const observeText = (scope: ParentNode) => {
      scope.querySelectorAll<HTMLElement>(candidates).forEach((element) => {
        observeElement(element);
      });
    };

    const observeAddedNodes = (node: Node) => {
      if (!(node instanceof HTMLElement)) return;
      if (node.matches(candidates)) observeElement(node);
      observeText(node);
    };

    observeText(root);
    const mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach(observeAddedNodes));
    });
    mutationObserver.observe(root, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
      revealObserver.disconnect();
    };
  }, []);

  if (prefersReducedMotion) {
    return <div ref={contentRef} className="flex-1 flex flex-col">{children}</div>;
  }

  return (
    <motion.div
      ref={contentRef}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="flex-1 flex flex-col"
    >
      {children}
    </motion.div>
  );
}
