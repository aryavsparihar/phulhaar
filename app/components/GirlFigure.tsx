/**
 * The girl, drawn exactly as the design pack draws her.
 *
 * She is the measuring stick in "Beside her" (brief 4.7): 110 cm tall, standing on the floor
 * line beside the work at its true size. The drawing is the design's own, with its class names
 * kept -- `kb` the body, `kh` the hair, `kfa` the forearm, `ksh` the shadow -- because the
 * moments the design gives her (waving, hearts, the twirl, "Hmph!") are CSS animations on those
 * same classes, and renaming them would mean redrawing her to add one.
 *
 * `aria-hidden`, because the view around her carries the description: a screen reader should
 * hear "the work at its true size beside a girl 110 cm tall", not a list of paths.
 */
export function GirlFigure({
  heightPct,
  bottomPct,
}: {
  heightPct: number;
  bottomPct: number;
}) {
  return (
    <svg
      className="kd kZ"
      style={{height: `${heightPct}%`, bottom: `${bottomPct}%`}}
      aria-hidden="true"
      viewBox="0 0 120 210"
    >
      <defs>
        <path
          id="kWfl"
          d="M11.38 9.99 C6.63 2.16 19.56 3.72 13.08 10.20 Q13.83 10.12 13.77 10.88 C20.43 3.92 22.38 17.35 14.02 12.57 Q14.38 13.12 13.73 13.19 C22.10 16.30 11.21 22.95 12.27 14.08 Q11.70 14.61 11.26 13.97 C10.18 23.42 0.61 13.98 10.04 12.76 Q9.43 12.53 9.90 12.08 C1.22 14.59 6.05 2.64 10.54 10.49 Q10.67 9.74 11.38 9.99Z"
        />
        <radialGradient id="kWdr" cx="34%" cy="22%" r="90%">
          <stop offset="0" stopColor="#EE4A88" />
          <stop offset=".5" stopColor="#C6014B" />
          <stop offset="1" stopColor="#8A0036" />
        </radialGradient>
      </defs>
      <ellipse
        className="ksh"
        cx="60"
        cy="198.8"
        rx="30"
        ry="3.8"
        fill="#26161F"
        opacity=".16"
      />
      <g className="kb">
        <g className="kh">
          <path
            d="M24.4 52 C22.6 27 40.4 11.6 60 11.6 C79.6 11.6 97.4 27 95.6 52 C96.4 66 97.6 80 94.6 92.6 Q89.4 98.4 84.2 93.6 Q81.6 99 76.4 95.6 Q78.6 82 78 70 L42 70 Q41.4 82 43.6 95.6 Q38.4 99 35.8 93.6 Q30.6 98.4 25.4 92.6 C22.4 80 23.6 66 24.4 52 Z"
            fill="#C2813F"
            stroke="#3A2420"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M84 60 Q86 78 82 92 M36 60 Q34 78 38 92"
            stroke="#7A4720"
            strokeWidth="1.2"
            fill="none"
            strokeLinecap="round"
            opacity=".6"
          />
        </g>
        <g className="kfa">
          <path
            d="M78.6 104 L82.8 128"
            stroke="#3A2420"
            strokeWidth="10.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M78.6 104 L82.8 128"
            stroke="#F0C6AC"
            strokeWidth="7.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M80.0 125.0 L86.4 123.80000000000001"
            stroke="#D9B44A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M80.0 126.8 L86.4 125.60000000000001"
            stroke="#C6014B"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle
            cx="83.2"
            cy="131"
            r="5.4"
            fill="#F0C6AC"
            stroke="#3A2420"
            strokeWidth="2.4"
          />
          <path
            d="M-8.6 -3.4 Q0 -9 8.6 -3.4 Q10.4 3.6 7.2 9.4 Q0 13 -7.2 9.4 Q-10.4 3.6 -8.6 -3.4 Z"
            transform="translate(78.2 100.6) rotate(-9.7)"
            fill="#E07E9E"
            stroke="#3A2420"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M-4.6 -4.6 Q-2 -0.6 -3.4 4 M3.6 -5 Q2.6 -0.6 3.8 4"
            transform="translate(78.2 100.6) rotate(-9.7)"
            stroke="#E07E9E"
            strokeWidth="1.2"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M-6.8 8.6 Q0 11.8 6.8 8.6"
            transform="translate(78.2 100.6) rotate(-9.7)"
            stroke="#D9B44A"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
        </g>
        <path
          d="M53.4 184 L53.4 188"
          stroke="#3A2420"
          strokeWidth="10.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M53.4 184 L53.4 188"
          stroke="#FAD9C4"
          strokeWidth="7.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M66.6 184 L66.6 188"
          stroke="#3A2420"
          strokeWidth="10.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M66.6 184 L66.6 188"
          stroke="#F0C6AC"
          strokeWidth="7.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M46 193 Q46.4 188.4 53 188.4 Q59.4 188.4 60.4 192 Q61 196.6 53 196.6 Q45.6 196.6 46 193 Z"
          fill="#D9A441"
          stroke="#3A2420"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M60.4 192.2 Q63 190.2 61.8 188.2"
          stroke="#B8862A"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="53.6" cy="191.4" r="1.1" fill="#C6014B" />
        <path
          d="M60.400000000000006 193 Q60.800000000000004 188.4 67.4 188.4 Q73.80000000000001 188.4 74.80000000000001 192 Q75.4 196.6 67.4 196.6 Q60.00000000000001 196.6 60.400000000000006 193 Z"
          fill="#D9A441"
          stroke="#3A2420"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M74.80000000000001 192.2 Q77.4 190.2 76.2 188.2"
          stroke="#B8862A"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="68.0" cy="191.4" r="1.1" fill="#C6014B" />
        <path
          d="M98.0 182 Q93.4 192.6 90.3 187.4 Q87.3 192.6 84.3 187.4 Q81.2 192.6 78.2 187.4 Q75.2 192.6 72.1 187.4 Q69.1 192.6 66.1 187.4 Q63.0 192.6 60.0 187.4 Q57.0 192.6 53.9 187.4 Q50.9 192.6 47.9 187.4 Q44.8 192.6 41.8 187.4 Q38.8 192.6 35.7 187.4 Q32.7 192.6 29.7 187.4 Q26.6 192.6 23.6 187.4 L22.0 182 Z"
          fill="#FFF4E6"
          stroke="#F2A0B8"
          strokeWidth="1"
        />
        <path
          d="M43 119 L77 119 Q86 143 96.4 184 Q93.4 187.8 90.3 184 Q87.3 189.6 84.3 184 Q81.2 187.8 78.2 184 Q75.2 189.6 72.1 184 Q69.1 187.8 66.1 184 Q63.0 189.6 60.0 184 Q57.0 187.8 53.9 184 Q50.9 189.6 47.9 184 Q44.8 187.8 41.8 184 Q38.8 189.6 35.7 184 Q32.7 187.8 29.7 184 Q26.6 189.6 23.6 184 Q34 143 43 119 Z"
          fill="url(#kWdr)"
          stroke="#3A2420"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M52 122 Q46 152 40.0 183 M60 122 Q60.6 154 61 183 M69 122 Q75 152 80.0 183"
          stroke="#8E0038"
          strokeWidth="1.8"
          opacity=".32"
          fill="none"
          strokeLinecap="round"
        />
        <g transform="translate(45.90 130.42) scale(0.24)">
          <use href="#kWfl" fill="#F2CF6B" />
        </g>
        <g transform="translate(66.35 135.62) scale(0.24)">
          <use href="#kWfl" fill="#F2CF6B" />
        </g>
        <g transform="translate(54.85 145.37) scale(0.24)">
          <use href="#kWfl" fill="#F2CF6B" />
        </g>
        <g transform="translate(75.27 151.87) scale(0.24)">
          <use href="#kWfl" fill="#F2CF6B" />
        </g>
        <g transform="translate(36.38 156.42) scale(0.24)">
          <use href="#kWfl" fill="#F2CF6B" />
        </g>
        <g transform="translate(61.22 161.62) scale(0.24)">
          <use href="#kWfl" fill="#F2CF6B" />
        </g>
        <g transform="translate(82.62 166.82) scale(0.24)">
          <use href="#kWfl" fill="#F2CF6B" />
        </g>
        <g transform="translate(44.15 169.42) scale(0.24)">
          <use href="#kWfl" fill="#F2CF6B" />
        </g>
        <g transform="translate(70.43 173.32) scale(0.24)">
          <use href="#kWfl" fill="#F2CF6B" />
        </g>
        <path
          d=" M24.2 178.4 Q26.6 180.6 29.7 178.4 Q32.7 180.6 35.7 178.4 Q38.8 180.6 41.8 178.4 Q44.8 180.6 47.9 178.4 Q50.9 180.6 53.9 178.4 Q57.0 180.6 60.0 178.4 Q63.0 180.6 66.1 178.4 Q69.1 180.6 72.1 178.4 Q75.2 180.6 78.2 178.4 Q81.2 180.6 84.3 178.4 Q87.3 180.6 90.3 178.4 Q93.4 180.6 95.8 178.4"
          stroke="#D9B44A"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d=" M24.2 178.4 Q26.6 180.6 29.7 178.4 Q32.7 180.6 35.7 178.4 Q38.8 180.6 41.8 178.4 Q44.8 180.6 47.9 178.4 Q50.9 180.6 53.9 178.4 Q57.0 180.6 60.0 178.4 Q63.0 180.6 66.1 178.4 Q69.1 180.6 72.1 178.4 Q75.2 180.6 78.2 178.4 Q81.2 180.6 84.3 178.4 Q87.3 180.6 90.3 178.4 Q93.4 180.6 95.8 178.4"
          transform="translate(0 -4.2)"
          stroke="#F2CF6B"
          strokeWidth="1.1"
          fill="none"
          strokeLinecap="round"
          opacity=".9"
        />
        <path
          d="M55.4 82 L64.6 82 L64.8 94 L55.2 94 Z"
          fill="#FAD9C4"
          stroke="#3A2420"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M56.2 83 L63.8 83 L64 88.4 Q60 90.4 56 88.4 Z"
          fill="#EDB89C"
        />
        <path
          d="M46 92 Q60 88.6 74 92 Q77.6 102 77 119 L43 119 Q42.4 102 46 92 Z"
          fill="url(#kWdr)"
          stroke="#3A2420"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M50.6 92.6 Q60 101.4 69.4 92.6"
          stroke="#D9B44A"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="52.6" cy="97" r=".9" fill="#F2CF6B" />
        <circle cx="55.6" cy="99.4" r=".9" fill="#F2CF6B" />
        <circle cx="60" cy="100.6" r=".9" fill="#F2CF6B" />
        <circle cx="64.4" cy="99.4" r=".9" fill="#F2CF6B" />
        <circle cx="67.4" cy="97" r=".9" fill="#F2CF6B" />
        <g transform="translate(55.92 101.92) scale(0.34)">
          <use href="#kWfl" fill="#D9B44A" />
        </g>
        <path
          d="M42.8 116.6 L77.2 116.6 L77.6 121.6 L42.4 121.6 Z"
          fill="#D9B44A"
          stroke="#3A2420"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M44 118 L76 118"
          stroke="#F2CF6B"
          strokeWidth=".9"
          opacity=".9"
        />
        <g transform="translate(60 119.4) scale(0.74) translate(-60 -119.4)">
          <path
            d="M60 119 C52 109 41.6 112 44 119.6 C45.6 125 54 124.6 60 119 Z"
            fill="#E86F96"
            stroke="#3A2420"
            strokeWidth="2.70"
            strokeLinejoin="round"
          />
          <path
            d="M60 119 C68 109 78.4 112 76 119.6 C74.4 125 66 124.6 60 119 Z"
            fill="#E86F96"
            stroke="#3A2420"
            strokeWidth="2.70"
            strokeLinejoin="round"
          />
          <path
            d="M52 115.6 Q54.6 118.4 57.6 118.8 M68 115.6 Q65.4 118.4 62.4 118.8"
            stroke="#C74A75"
            strokeWidth="1.1"
            fill="none"
            strokeLinecap="round"
            opacity=".8"
          />
          <path
            d="M58.6 121 L53.2 136 L57.4 134 L60 122 M61.4 121 L66.8 136 L62.6 134 L60 122"
            fill="#E86F96"
            stroke="#3A2420"
            strokeWidth="2.16"
            strokeLinejoin="round"
          />
          <path
            d="M47.6 116.4 Q50.6 114.4 53.6 116"
            stroke="#FFFFFF"
            strokeWidth="1"
            opacity=".6"
            fill="none"
            strokeLinecap="round"
          />
          <circle
            cx="60"
            cy="119.4"
            r="2.8"
            fill="#D9B44A"
            stroke="#3A2420"
            strokeWidth="1.62"
          />
        </g>
        <g className="kh">
          <path
            d="M28 53 C28 33 42 22.5 60 22.5 C78 22.5 92 33 92 53 C92 73.5 78.6 86.6 60 86.6 C41.4 86.6 28 73.5 28 53 Z"
            fill="#FAD9C4"
            stroke="#3A2420"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M90.4 55 C89.6 72 77.6 85 60 85.2 C72.4 80.6 82.4 71 84.6 56 Z"
            fill="#EDB89C"
            opacity=".5"
          />
          <path
            d="M27.6 38 C24.4 55 25.2 70 30.6 82.8 Q32.6 85.2 34 82.2 C33.6 72 35 59 38.6 45 Z"
            fill="#C2813F"
            stroke="#3A2420"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M92.4 38 C95.6 55 94.8 70 89.4 82.8 Q87.4 85.2 86 82.2 C86.4 72 85 59 81.4 45 Z"
            fill="#C2813F"
            stroke="#3A2420"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M30.4 56 Q29.4 68 31.8 78.6 M89.6 56 Q90.6 68 88.2 78.6"
            stroke="#7A4720"
            strokeWidth="1.1"
            fill="none"
            strokeLinecap="round"
            opacity=".6"
          />
          <path
            d="M26.4 54 C21.6 28.6 39.6 12.4 60 12.4 C80.4 12.4 98.4 28.6 93.6 52 C92.0 60.6 87.6 48.4 86 39.8 C84.4 48.4 79.6 45.6 78 37 C76.4 45.6 71.2 44.4 69.6 35.8 C68.0 44.4 62.6 44.6 61 36 C59.4 44.6 54.2 45.4 52.6 36.8 C51.0 45.4 46.0 47.0 44.4 38.4 C42.8 47.0 38.2 49.8 36.6 41.2 C35.0 49.8 31.2 55.6 29.6 47 C28.0 55.6 28.0 62.6 26.4 54 Z"
            fill="#C2813F"
            stroke="#3A2420"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M80 15.8 C92 21.4 98.2 34 93.4 50.4 C91.6 45.4 89.4 42 86 40 C86.4 31 84 22.4 80 15.8 Z"
            fill="#94592A"
            opacity=".55"
          />
          <path
            d="M57.6 22.6 Q59.6 29.6 58.6 35.4 M71 23.4 Q73 29.4 72.2 34.8 M45 25.6 Q45.4 31.6 44.6 37.2"
            stroke="#7A4720"
            strokeWidth="1.3"
            fill="none"
            strokeLinecap="round"
            opacity=".75"
          />
          <path
            d="M36.4 27 Q46 18.6 56.4 17.8 M65.6 17.8 Q75.6 19 83.2 26"
            stroke="#ECBA6C"
            strokeWidth="2.8"
            fill="none"
            strokeLinecap="round"
          />
          <g className="kcurl">
            <path
              d="M57.6 14.4 C54 5.6 62.2 0.2 67.4 4 C71 6.8 68.8 12 64.8 11 C62.4 10.4 62.6 7.4 65 7.4"
              stroke="#3A2420"
              strokeWidth="6.4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M57.6 14.4 C54 5.6 62.2 0.2 67.4 4 C71 6.8 68.8 12 64.8 11 C62.4 10.4 62.6 7.4 65 7.4"
              stroke="#C2813F"
              strokeWidth="3.4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g transform="translate(78.20 19.20) scale(0.6)">
            <use href="#kWfl" fill="#C6014B" />
            <path
              d="M12.41 10.81 C12.84 5.51 18.41 10.68 13.16 11.51 Q13.55 11.73 13.26 12.08 C18.75 11.08 15.07 18.09 12.78 12.99 Q12.76 13.38 12.42 13.19 C15.29 17.49 7.88 16.90 11.40 13.11 Q10.93 13.16 10.95 12.69 C7.22 16.76 5.94 9.03 10.78 11.68 Q10.56 11.35 10.95 11.30 C6.02 9.53 12.40 5.54 11.83 10.75 Q12.15 10.43 12.41 10.81Z"
              fill="#F7B8CB"
            />
            <circle cx="12" cy="12" r="2.6" fill="#E39A2D" />
          </g>
          <g className="kbrow">
            <path
              d="M42.2 46.2 Q47 43.2 52 45.2 M68 45.8 Q73 44.2 77.8 46.4"
              stroke="#8A5226"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
            />
          </g>
          <g className="keyes">
            <g className="keL">
              <ellipse cx="47.4" cy="59" rx="6.6" ry="8" fill="#2B1A14" />
              <ellipse
                cx="47.4"
                cy="63.4"
                rx="4.4"
                ry="2.8"
                fill="#8A5530"
                opacity=".75"
              />
              <g className="kpup">
                <circle cx="49.6" cy="55.6" r="2.7" fill="#FFFFFF" />
                <circle cx="45.0" cy="62.2" r="1.2" fill="#FFFFFF" />
                <circle cx="50.6" cy="61.6" r=".7" fill="#FFFFFF" />
              </g>
            </g>
            <g className="keR">
              <ellipse cx="72.6" cy="59" rx="6.6" ry="8" fill="#2B1A14" />
              <ellipse
                cx="72.6"
                cy="63.4"
                rx="4.4"
                ry="2.8"
                fill="#8A5530"
                opacity=".75"
              />
              <g className="kpup">
                <circle cx="74.8" cy="55.6" r="2.7" fill="#FFFFFF" />
                <circle
                  cx="70.19999999999999"
                  cy="62.2"
                  r="1.2"
                  fill="#FFFFFF"
                />
                <circle cx="75.8" cy="61.6" r=".7" fill="#FFFFFF" />
              </g>
            </g>
            <path
              d="M40.2 55.8 Q47.4 48.6 54.4 55"
              stroke="#3A2420"
              strokeWidth="2.3"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M65.6 55 Q72.6 48.6 79.8 55.8"
              stroke="#3A2420"
              strokeWidth="2.3"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M40.8 54.8 L37.4 53 M41.8 52.6 L38.8 49.8 M79.2 54.8 L82.6 53 M78.2 52.6 L81.2 49.8"
              stroke="#3A2420"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
          <g className="kwink">
            <path
              d="M40.8 60.4 Q47.4 52.8 54 60.4"
              stroke="#3A2420"
              strokeWidth="2.8"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M41.4 58 L38.4 56.4"
              stroke="#3A2420"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
          <path
            d="M60.4 66 Q61.8 67.6 63.2 66.2"
            stroke="#D9967A"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse
            cx="38.8"
            cy="68.8"
            rx="5.4"
            ry="3.2"
            fill="#FF9C9C"
            opacity=".55"
          />
          <ellipse
            cx="81.2"
            cy="68.8"
            rx="5.4"
            ry="3.2"
            fill="#FF9C9C"
            opacity=".55"
          />
          <g className="km1">
            <path
              d="M50.6 71 Q60.6 70.8 71.6 69.2 Q70.4 81.8 61.2 82 Q52.4 82.2 50.6 71 Z"
              fill="#7A2E35"
              stroke="#3A2420"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M52.4 71.9 Q60.8 71.9 70 70.3 Q69.8 72.6 69.2 73.6 Q61 74.8 52.9 74.2 Q52.4 73 52.4 71.9 Z"
              fill="#FFFFFF"
            />
            <path
              d="M55.2 78.8 Q61 74.8 67.4 77.4 Q65.4 81 61 81.1 Q56.8 81.1 55.2 78.8 Z"
              fill="#F28A96"
            />
            <path
              d="M74.4 68 Q75.2 69.4 74.6 70.6"
              stroke="#EBAA92"
              strokeWidth="1.1"
              fill="none"
              strokeLinecap="round"
            />
          </g>
          <g className="km2">
            <ellipse
              cx="61.4"
              cy="74.6"
              rx="3.4"
              ry="4.2"
              fill="#7A2E35"
              stroke="#3A2420"
              strokeWidth="2"
            />
            <ellipse cx="61.4" cy="76.8" rx="2" ry="1.3" fill="#F28A96" />
          </g>
        </g>
        <g className="kna">
          <path
            d="M41.4 104 L37.199999999999996 128"
            stroke="#3A2420"
            strokeWidth="10.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M41.4 104 L37.199999999999996 128"
            stroke="#FAD9C4"
            strokeWidth="7.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M40.199999999999996 104.6 L36.199999999999996 127.4"
            stroke="#FFEDE2"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity=".8"
          />
          <path
            d="M33.599999999999994 123.80000000000001 L40.0 125.0"
            stroke="#D9B44A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M33.599999999999994 125.60000000000001 L40.0 126.8"
            stroke="#C6014B"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle
            cx="36.8"
            cy="131"
            r="5.4"
            fill="#FAD9C4"
            stroke="#3A2420"
            strokeWidth="2.4"
          />
          <path
            d="M-8.6 -3.4 Q0 -9 8.6 -3.4 Q10.4 3.6 7.2 9.4 Q0 13 -7.2 9.4 Q-10.4 3.6 -8.6 -3.4 Z"
            transform="translate(41.8 100.6) rotate(9.7)"
            fill="#F2A0B8"
            stroke="#3A2420"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M-4.6 -4.6 Q-2 -0.6 -3.4 4 M3.6 -5 Q2.6 -0.6 3.8 4"
            transform="translate(41.8 100.6) rotate(9.7)"
            stroke="#E07E9E"
            strokeWidth="1.2"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M-6.8 8.6 Q0 11.8 6.8 8.6"
            transform="translate(41.8 100.6) rotate(9.7)"
            stroke="#D9B44A"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
        </g>
        <g className="kht">
          <path
            d="M95 22.5 C90.6 18.6 92.8 14.4 95 16.8 C97.2 14.4 99.4 18.6 95 22.5 Z"
            fill="#E86F96"
            stroke="#3A2420"
            strokeWidth="1.2"
          />
          <path
            d="M104 33 C101.2 30.5 102.6 27.8 104 29.4 C105.4 27.8 106.8 30.5 104 33 Z"
            fill="#C6014B"
            stroke="#3A2420"
            strokeWidth="1"
          />
        </g>
      </g>
    </svg>
  );
}
