import { cn } from "@/lib/utils";
import React from "react";

export function XandeumLogo({ className }: { className?: string }) {
  return (
    <div className={cn("logo-container", className)}>
      <style>{`
        .logo-container:hover .teal-part {
            transform: translate(-3px, -3px) scale(1.02);
        }
        .logo-container:hover .orange-part {
            transform: translate(3px, -3px) scale(1.02);
        }
        .logo-container:hover .center-part {
            transform: scale(0.9);
            opacity: 0.9;
        }
        .shape {
            transition: all 0.5s cubic-bezier(0.25, 1, 0.5, 1);
            transform-origin: center;
        }
      `}</style>
      <svg
        className="x-logo"
        viewBox="0 0 100 80"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
      >
        <defs>
          <linearGradient id="tealGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: "#00Deb5", stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: "#00897b", stopOpacity: 1 }} />
          </linearGradient>

          <linearGradient id="orangeGrad" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style={{ stopColor: "#FFC107", stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: "#F57F17", stopOpacity: 1 }} />
          </linearGradient>

          <linearGradient id="purpleGrad" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" style={{ stopColor: "#AB47BC", stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: "#7B1FA2", stopOpacity: 1 }} />
          </linearGradient>
        </defs>

        <g>
          <path
            className="shape orange-part"
            d="M 15,70 H 35 L 75,30 Q 80,25 75,20 L 75,20 H 55 L 15,60 Q 10,65 15,70 Z"
            fill="url(#orangeGrad)"
          />

          <path
            className="shape teal-part"
            d="M 15,20 H 35 L 75,60 Q 80,65 75,70 L 75,70 H 55 L 15,30 Q 10,25 15,20 Z"
            fill="url(#tealGrad)"
          />

          <path
            className="shape center-part"
            d="M 35,40 L 45,50 L 55,40 L 45,30 Z"
            fill="url(#purpleGrad)"
            stroke="none"
          />

          <path
            className="shape center-overlay"
            d="M 35,40 L 45,50 L 55,40 L 45,30 Z"
            fill="#8E24AA"
            opacity="0.3"
            style={{ mixBlendMode: "multiply" }}
          />
        </g>
      </svg>
    </div>
  );
}
