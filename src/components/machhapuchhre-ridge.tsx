import { useEffect, useState } from "react"
import "./skyline.css"

// The Annapurna skyline traced from a photograph taken in Pokhara.
const RIDGE =
  "M0 73 L4 72 L7 73 L9 74 L13 74 L18 73 L22 73 L25 73 L29 73 L34 71 L41 69 L45 66 L51 61 L56 59 L61 58 L64 58 L69 59 L76 60 L80 63 L87 65 L91 65 L97 62 L99 62 L101 63 L107 64 L115 67 L119 67 L122 66 L130 66 L134 65 L137 65 L142 69 L151 73 L158 78 L166 81 L177 81 L183 83 L190 86 L203 94 L209 97 L217 97 L231 98 L243 99 L245 98 L254 97 L261 95 L265 95 L268 96 L274 98 L279 99 L285 99 L292 97 L299 97 L302 98 L313 102 L322 101 L328 101 L333 101 L342 105 L348 104 L358 105 L363 104 L366 104 L368 105 L369 105 L371 104 L376 103 L383 103 L384 103 L387 100 L389 99 L393 99 L398 100 L409 94 L413 94 L416 95 L418 95 L422 92 L425 92 L427 94 L431 94 L434 92 L440 93 L446 90 L450 90 L457 94 L462 94 L462 93 L463 92 L469 92 L474 91 L479 88 L483 88 L486 90 L489 90 L491 88 L495 88 L501 90 L503 90 L507 85 L513 86 L515 84 L517 84 L524 86 L526 86 L527 85 L530 83 L537 80 L538 77 L541 74 L551 63 L556 52 L561 45 L563 43 L581 30 L592 18 L596 15 L600 11 L604 6 L607 3 L610 7 L613 5 L616 9 L620 14 L624 18 L628 22 L632 24 L641 38 L647 43 L652 47 L659 54 L667 65 L675 71 L677 74 L683 83 L686 86 L689 87 L695 87 L700 89 L705 89 L709 92 L715 94 L717 94 L720 92 L722 92 L729 99 L731 101 L734 101 L743 103 L752 108 L756 108 L762 106 L764 106 L767 108 L769 108 L771 107 L774 106 L780 108 L782 110 L785 114 L786 114 L788 114 L789 113 L796 113 L799 112 L807 117 L811 118 L820 115 L831 114 L835 111 L841 108 L843 107 L844 104 L846 102 L859 99 L865 95 L865 98 L868 98 L869 95 L880 102 L884 105 L887 109 L896 114 L903 115 L908 116 L921 116 L926 118 L932 118 L935 117 L938 114 L942 112 L954 112 L957 111 L961 106 L966 99 L969 95 L983 87 L987 85 L995 75 L1004 70 L1008 69 L1013 69 L1023 73 L1031 77 L1036 79 L1049 79 L1053 77 L1069 78 L1073 79 L1082 79 L1096 83 L1100 84 L1108 85 L1116 86 L1129 90 L1139 91 L1147 93 L1152 93 L1157 94 L1162 96 L1171 98 L1176 104 L1181 107 L1185 111 L1190 118 L1190 115 L1200 120"

const FISHTAIL =
  "M530 83 L537 80 L538 77 L541 74 L551 63 L556 52 L561 45 L563 43 L581 30 L592 18 L596 15 L600 11 L604 6 L607 3 L610 7 L613 5 L616 9 L620 14 L624 18 L628 22 L632 24 L641 38 L647 43 L652 47 L659 54 L667 65 L675 71 L677 74 L683 83"

const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kathmandu",
  hour: "2-digit",
  minute: "2-digit",
})
export function MachhapuchhreRidge() {
  const [time, setTime] = useState("")
  const [show, setShow] = useState(false)
  useEffect(() => {
    const refresh = () => setTime(localTime.format(new Date()))
    refresh()
    const id = setInterval(refresh, 15000)
    return () => clearInterval(id)
  }, [])
  const hour = time ? Number(time.slice(0, 2)) : 12
  const night = hour < 5 || hour >= 19
  const twilight = hour < 8 || hour >= 17
  return (
    <figure
      className={"skyline " + (night ? "night" : twilight ? "golden" : "day")}
    >
      <div className="panorama">
        <svg
          viewBox="0 -36 1200 170"
          preserveAspectRatio="none"
          role="img"
          aria-label="Machhapuchhre and the Annapurna range from Pokhara"
        >
          <defs>
            <linearGradient id="snow" x2="0" y2="1">
              <stop stopColor="var(--sunlight)" />
              <stop offset="1" stopColor="var(--background)" />
            </linearGradient>
          </defs>
          {night &&
            Array.from({ length: 46 }, (_, i) => (
              <circle
                key={i}
                cx={(i * 179) % 1190}
                cy={((i * i * 11) % 99) - 31}
                r={i % 4 === 0 ? 1.3 : 0.7}
                fill="#fff7ce"
              />
            ))}
          <g fill="var(--orb)">
            {night ? (
              <path d="M747 -9a19 19 0 1 0 17 30A22 22 0 0 1 747 -9" />
            ) : (
              <circle cx={hour < 12 ? 490 : 742} cy="17" r="21" />
            )}
          </g>
          <g className="cloud" fill="var(--background)" opacity=".45">
            <path d="M112 24q25-7 44-6q30-18 60-1q22-4 49 6zM792 49q24-6 36-5q43-16 79 2l40 4z" />
          </g>
          <path
            d={RIDGE + " V135H0Z"}
            fill="url(#snow)"
            stroke="var(--ink)"
            strokeWidth="1.15"
          />
          <path
            d="M607 3L592 40L570 54L591 48L558 86L601 64L617 32L629 45L624 24L616 9L613 5L610 7Z"
            fill="var(--background)"
            opacity=".75"
          />
          <path
            d="M607 4L591 40L573 52M600 65L617 32L629 45M617 34L624 24M579 71L563 86M625 63L641 74L636 57M610 80L621 62"
            stroke="var(--ink)"
            opacity=".65"
            fill="none"
          />
          <path
            d={FISHTAIL}
            stroke="var(--ink)"
            fill="none"
            strokeWidth="1.6"
          />
          <path
            d="M0 105Q71 68 150 99T279 106T435 98T593 110T810 104T980 106T1200 90V135H0Z"
            fill="var(--background)"
            opacity=".7"
          />
          <g className="paraglider" stroke="var(--ink)" strokeWidth="1.2">
            <path d="M361 12Q375 -9 393 7Q375 2 361 12Z" fill="#c86b41" />
            <path
              d="M362 12L379 27L392 7M373 7L379 27L383 6"
              fill="none"
              strokeWidth=".65"
            />
            <circle cx="379" cy="26" r="2" fill="var(--ink)" />
            <path d="M379 26l-1 4 5 1" fill="none" strokeWidth="2" />
          </g>
        </svg>
        <button
          type="button"
          aria-label="Machhapuchhre elevation"
          aria-expanded={show}
          onClick={() => setShow(!show)}
          className="summit"
        >
          <span>Machhapuchhre · 6,993 m</span>
        </button>
      </div>
      <figcaption className="shell text-right font-mono text-xs text-muted-foreground">
        Pokhara, Nepal · {time || "––:––"} NPT
      </figcaption>
    </figure>
  )
}
