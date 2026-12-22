import { useState } from "react"

const desk = [
  [
    "MacBook Air",
    "Apple M4, 16 GB of memory and 256 GB of storage. I use the built-in keyboard and trackpad, even at my desk.",
  ],
  ["Dell S2721HN", "My second screen. The MacBook stays open beside it."],
  ["iPhone 14", "My everyday phone."],
  ["Apple Watch SE 3", "My watch. I keep my workout log in Hevy."],
]

export function Desk() {
  const [selected, select] = useState(0)
  return (
    <figure className="mb-10">
      <div className="relative bg-[#ebe6d6] text-[#26483f] dark:bg-[#1c3030] dark:text-[#a3cbbd]">
        <svg
          viewBox="0 0 760 315"
          aria-hidden="true"
          className="w-full"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <defs>
            <pattern
              id="desk-hatching"
              width="5"
              height="5"
              patternUnits="userSpaceOnUse"
            >
              <path d="M0 5L5 0" strokeWidth=".6" opacity=".5" />
            </pattern>
          </defs>
          <path
            d="M24 261H735M59 266H207M399 267H547M612 266H710"
            opacity=".55"
          />
          <path
            d="M227 260l30-9h116l34 9zM295 251l3-47h34l5 47"
            fill="url(#desk-hatching)"
          />
          <rect x="143" y="36" width="343" height="177" rx="6" fill="#17243b" />
          <rect
            x="151"
            y="44"
            width="327"
            height="159"
            rx="2"
            stroke="#8498b0"
            strokeWidth=".75"
          />
          <path d="M151 62H478M210 62V203" stroke="#8498b0" opacity=".55" />
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={162 + i * 9}
              cy="53"
              r="2.5"
              stroke="none"
              fill={["#f59879", "#efc875", "#78bda7"][i]}
            />
          ))}
          <g strokeWidth="3">
            {[32, 21, 28, 17, 25, 22, 30].map((n, i) => (
              <path key={i} d={`M164 ${77 + i * 12}h${n}`} stroke="#7791ab" />
            ))}
            {[58, 97, 43, 118, 66, 74, 30, 89].map((n, i) => (
              <path
                key={i}
                d={`M${227 + (i % 3) * 12} ${78 + i * 14}h${n}`}
                stroke={["#ab99de", "#6fb4dc", "#dfa078", "#8ec8a3"][i % 4]}
              />
            ))}
          </g>
          <path
            d="M422 247V128Q422 121 429 121H635Q642 121 642 128V247Z"
            fill="#384458"
          />
          <rect
            x="428"
            y="127"
            width="208"
            height="114"
            rx="3"
            fill="#adc6c5"
          />
          <path
            d="M428 219l53-37 15 6 44-42 28 31 12-6 56 43v27H428Z"
            fill="#6e9990"
            stroke="#426f68"
          />
          <path
            d="M506 179l34-33 21 24-18-9-2 13-8-7-18 16"
            fill="#fff5df"
            stroke="none"
          />
          <circle cx="598" cy="154" r="13" fill="#e29662" stroke="none" />
          <path d="M422 247h220l30 10q0 4-9 4H403q-9 0-9-4z" fill="#a4b1ac" />
          <path d="M507 249h50l5 5h-60Z" strokeWidth="1" />
          <g transform="translate(54 170) rotate(-8 24 45)">
            <rect width="46" height="90" rx="8" fill="#192c30" />
            <rect x="4" y="4" width="38" height="82" rx="5" fill="#cc8359" />
            <path d="M15 5H30" stroke="#192c30" strokeWidth="5" />
          </g>
          <g transform="translate(138 222) rotate(8)">
            <rect x="6" y="-21" width="23" height="60" rx="9" fill="#839d8e" />
            <rect width="35" height="33" rx="9" fill="#17243b" />
            <circle
              cx="17"
              cy="16"
              r="10"
              stroke="#f09a74"
              strokeWidth="3"
              strokeDasharray="50 14"
            />
            <circle cx="17" cy="16" r="5" stroke="#a5d19e" strokeWidth="2.5" />
          </g>
        </svg>
        {[
          [79, 65],
          [49, 27],
          [7, 58],
          [23, 68],
        ].map(([x, y], i) => (
          <button
            key={i}
            aria-label={desk[i][0]}
            aria-pressed={selected === i}
            onClick={() => select(i)}
            style={{ left: x + "%", top: y + "%" }}
            className="group absolute grid size-10 -translate-1/2 place-items-center"
          >
            <span className="grid size-6 place-items-center rounded-full bg-[#fffaf0] font-mono text-xs text-[#173932] shadow-sm ring-1 ring-[#193f37]/30 group-aria-pressed:bg-[#a64220] group-aria-pressed:text-white">
              {i + 1}
            </span>
          </button>
        ))}
      </div>
      <figcaption
        aria-live="polite"
        className="mt-4 gap-2 sm:grid sm:grid-cols-[1fr_2fr]"
      >
        <span className="voice text-xl">{desk[selected][0]}</span>
        <p>{desk[selected][1]}</p>
      </figcaption>
    </figure>
  )
}
