import React from 'react';

export function BotanicalHeroGraphic({ className = '' }) {
  return (
    <svg
      viewBox="0 0 360 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft organic backdrop */}
      <rect x="20" y="16" width="320" height="248" rx="32" fill="#F3F5EA" />
      <circle cx="275" cy="76" r="44" fill="#E4EFE3" />
      <circle cx="90" cy="200" r="56" fill="#E4EFE3" />

      {/* Sun / harvest gold accent */}
      <circle cx="278" cy="72" r="22" fill="#D4A85F" fillOpacity="0.88" />

      {/* Soil horizon */}
      <path
        d="M20 218C80 198 150 202 220 216C268 226 310 220 340 208V232C340 249.673 325.673 264 308 264H52C34.3269 264 20 249.673 20 232V218Z"
        fill="#A7C4A0"
        fillOpacity="0.45"
      />

      {/* Main botanical stem */}
      <path
        d="M180 224C180 176 180 132 180 86"
        stroke="#204C35"
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* Left large leaf */}
      <path
        d="M178 166C136 164 98 138 92 98C134 98 168 122 178 166Z"
        fill="#24845B"
      />
      <path
        d="M176 164C146 144 122 124 102 106"
        stroke="#E4EFE3"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Right large leaf */}
      <path
        d="M182 142C224 140 262 114 268 74C226 74 192 98 182 142Z"
        fill="#204C35"
      />
      <path
        d="M184 140C214 120 238 100 258 82"
        stroke="#A7C4A0"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Top young sprout leaves */}
      <path
        d="M180 94C158 84 148 62 154 44C172 52 182 70 180 94Z"
        fill="#A7C4A0"
      />
      <path
        d="M180 94C202 82 214 60 208 42C190 50 180 70 180 94Z"
        fill="#24845B"
      />

      {/* Precision AI scan frame */}
      <path d="M126 54H110V70" stroke="#D4A85F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M234 54H250V70" stroke="#D4A85F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M126 190H110V174" stroke="#D4A85F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M234 190H250V174" stroke="#D4A85F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
