"use client";

import React from "react";
import { motion } from "framer-motion";

export function MarqueeStrip() {
  const marqueeItems = [
    { city: "London", action: "Kafka on the Shore passed to reader @clara_b" },
    { city: "New York", action: "Dune handed off at East Village Stall #02" },
    { city: "Tokyo", action: "Norwegian Wood received in Shibuya Hub" },
    { city: "Paris", action: "Les Misérables logged its 7th reader note" },
    { city: "Berlin", action: "Neuromancer available for 40 pts at Kreuzberg Stall" },
    { city: "Toronto", action: "The Great Gatsby stamped with archival proof" },
  ];

  return (
    <section className="bg-ink text-paper py-3.5 overflow-hidden border-y border-ink select-none">
      <motion.div
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          repeat: Infinity,
          repeatType: "loop",
          duration: 26,
          ease: "linear",
        }}
        className="flex whitespace-nowrap w-fit cursor-default"
      >
        {/* Repeated for continuous seamless looping */}
        {[...marqueeItems, ...marqueeItems].map((item, index) => (
          <div
            key={index}
            className="inline-flex items-center gap-3 px-8 text-xs font-mono tracking-wider shrink-0 text-paper-dark"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-oxblood shrink-0" />
            <strong className="text-paper font-bold uppercase">{item.city}</strong>
            <span className="text-paper-line/80">/</span>
            <span>{item.action}</span>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
