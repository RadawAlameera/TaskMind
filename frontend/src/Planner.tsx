export function Planner() {
  return (
    <svg
      className="planner"
      viewBox="0 0 520 340"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cover" x2=".8" y2="1">
          <stop stopColor="#ab93ff" />
          <stop offset="1" stopColor="#5636d6" />
        </linearGradient>
        <linearGradient id="page" x2=".8" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#f5f3ff" />
        </linearGradient>
        <linearGradient id="lead" x2="1" y2="0">
          <stop stopColor="#f39926" />
          <stop offset=".45" stopColor="#ffdc77" />
          <stop offset="1" stopColor="#ffad35" />
        </linearGradient>
      </defs>
      <ellipse
        cx="260"
        cy="190"
        rx="235"
        ry="79"
        stroke="#ac99f4"
        strokeDasharray="5 7"
        strokeWidth="2"
        transform="rotate(-16 260 190)"
      />
      <g transform="rotate(-10 255 170)">
        <rect x="148" y="49" width="228" height="263" rx="28" fill="#4935a9" />
        <rect
          x="148"
          y="43"
          width="228"
          height="262"
          rx="28"
          fill="url(#cover)"
        />
        <rect x="137" y="42" width="222" height="249" rx="22" fill="#d9d3fb" />
        <rect
          x="137"
          y="35"
          width="222"
          height="249"
          rx="22"
          fill="url(#page)"
        />
        {[177, 224, 271, 318].map((x) => (
          <g key={x}>
            <circle cx={x} cy="58" r="10" fill="#cdc5f7" />
            <path
              d={`M${x} 25v32`}
              stroke="#6950d9"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d={`M${x - 2} 25v29`}
              stroke="#b3a4ff"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        ))}
        <path
          d="M169 97h79"
          stroke="#453785"
          strokeWidth="14"
          strokeLinecap="round"
        />
        {[129, 174, 219].map((y, i) => (
          <g key={y} transform={`translate(166 ${y})`}>
            <rect
              width="26"
              height="26"
              rx="8"
              fill={i === 2 ? "#eeebff" : "url(#cover)"}
              stroke="#b8aff5"
            />
            {i !== 2 && (
              <path
                d="m6 13 5 5 10-11"
                stroke="white"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <path
              d={`M46 8h${[99, 78, 90][i]}M46 21h${[58, 95, 48][i]}`}
              stroke="#d5cff1"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>
      <g transform="translate(406 121) rotate(32)">
        <rect width="34" height="156" rx="10" fill="url(#lead)" />
        <path d="M0 14Q0 0 14 0H20Q34 0 34 14V29H0Z" fill="#fa8b94" />
        <path d="M0 29h34v13H0z" fill="#7165ad" />
        <path d="M0 150h34l-17 42Z" fill="#ffe1bb" />
        <path d="m11 177 6 15 6-15Z" fill="#433765" />
      </g>
      <g transform="translate(99 199) rotate(10)">
        <circle r="43" fill="#149c85" />
        <circle cy="-4" r="42" fill="#38c7a5" />
        <path
          d="m-19-5 13 13 25-27"
          stroke="white"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      {[
        [400, 49, 1],
        [441, 77, 0.48],
        [70, 97, 0.57],
        [363, 297, 0.4],
      ].map(([x, y, s]) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${s})`}
          d="M0-31Q5-5 30 0Q5 5 0 31Q-5 5-30 0Q-5-5 0-31"
          fill={x === 70 ? "#8565ee" : "#ffb629"}
        />
      ))}
    </svg>
  );
}
