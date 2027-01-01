import { useRef } from 'react'
import { GitBranch, CodeXml, Check, Layers, Database, Users, Box } from 'lucide-react'

const nodes = [
  [170, 133, 34, GitBranch, 'Projects', '#ae9bff'],
  [454, 84, 26, Box, '', '#8abaff'],
  [607, 212, 40, CodeXml, 'Development', '#8bafff'],
  [536, 438, 31, Users, 'Team', '#b9a0ff'],
  [238, 470, 27, Database, '', '#8ebaff'],
  [87, 341, 35, Check, 'Tasks', '#83e6cd'],
]
const routes = [
  'M170 133 Q340 149 352 286',
  'M454 84 Q385 130 352 286',
  'M607 212 Q472 190 352 286',
  'M536 438 Q392 452 352 286',
  'M238 470 Q246 346 352 286',
  'M87 341 Q188 240 352 286',
]
const mesh = [
  'M87 341 Q69 215 170 133 T454 84 Q568 98 607 212 Q661 377 536 438 Q402 530 238 470 Q119 441 87 341',
  'M170 133 Q250 431 536 438 M87 341 Q358 418 607 212 M454 84 Q550 252 536 438 M238 470 Q182 256 454 84',
  'M-40 175 Q124 82 170 133 Q304 230 607 212 T810 30 M-32 462 Q43 449 87 341 Q175 76 454 84 T794 344 M238 470 Q280 542 382 604 M536 438 Q709 393 800 503',
]
const points = [
  [93, 234],
  [278, 77],
  [393, 66],
  [550, 125],
  [629, 307],
  [459, 475],
  [139, 431],
  [296, 166],
  [228, 279],
  [460, 215],
  [411, 406],
  [239, 351],
  [546, 305],
  [675, 410],
  [42, 138],
  [309, 541],
]
export default function Orbit() {
  const group = useRef(null)
  function move(e) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const b = e.currentTarget.getBoundingClientRect()
    group.current.style.transform =
      'translate(' +
      ((e.clientX - b.left) / b.width - 0.5) * 24 +
      'px,' +
      ((e.clientY - b.top) / b.height - 0.5) * 22 +
      'px)'
  }
  return (
    <div
      className="orbit"
      aria-hidden
      onPointerMove={move}
      onPointerLeave={() => (group.current.style.transform = 'none')}
    >
      <svg viewBox="0 0 700 570" ref={group}>
        <defs>
          <radialGradient id="core" cx=".35" cy=".24" r=".83">
            <stop stopColor="#668dff" />
            <stop offset=".63" stopColor="#334da9" />
            <stop offset="1" stopColor="#7964de" />
          </radialGradient>
          <linearGradient id="wire">
            <stop stopColor="#738bfb" />
            <stop offset=".54" stopColor="#b5caff" />
            <stop offset="1" stopColor="#9572fa" />
          </linearGradient>
          <filter id="blur" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        {Array.from({ length: 195 }, (_, i) => (
          <circle
            key={i}
            cx={Math.sin(i * 43) * 370 + 352}
            cy={Math.cos(i * i * 17) * 288 + 286}
            fill="#9fc2ff"
            opacity={0.22 + (i % 6) * 0.1}
            r={i % 9 === 0 ? 1.6 : 0.8}
          />
        ))}
        <g fill="none" stroke="#617dbf">
          {mesh.map((d, i) => (
            <path
              key={d}
              d={d}
              opacity={i === 0 ? 0.65 : 0.4}
              strokeDasharray={i === 1 ? '4 6' : undefined}
            />
          ))}
          <ellipse
            cx="352"
            cy="286"
            rx="310"
            ry="161"
            transform="rotate(-27 352 286)"
            strokeDasharray="2 6"
            opacity=".7"
          />
          {routes.map((d, i) => (
            <g key={d}>
              <path d={d} stroke="url(#wire)" strokeWidth="1.45" />
              <path
                d={d}
                pathLength="100"
                className="signal"
                style={{ animationDelay: -i * 0.74 + 's' }}
                stroke="#fff"
                strokeWidth="2.6"
                strokeDasharray="5 95"
              />
            </g>
          ))}
        </g>
        {points.map(([x, y], i) => (
          <g key={x + '-' + y} transform={`translate(${x} ${y})`}>
            <circle r="8" fill={i % 3 ? '#517aff' : '#ac7aff'} filter="url(#blur)" />
            <circle r={i % 2 ? 3 : 4} fill="#d5e6ff" />
          </g>
        ))}
        {nodes.map(([x, y, r, Icon, title, color]) => (
          <g key={x} transform={`translate(${x} ${y})`} color={color}>
            <circle r={r + 7} stroke={color} fill={color} fillOpacity=".06" strokeOpacity=".23" />
            <circle r={r} fill="#0c162b" stroke={color} strokeWidth="1.5" />
            <circle r={r - 5} fill={color} opacity=".13" />
            <Icon x={-r * 0.48} y={-r * 0.48} size={r * 0.96} strokeWidth={1.8} />
            <text
              y={r + 28}
              textAnchor="middle"
              fill="#c2cde7"
              fontSize="14"
              fontFamily="var(--mono)"
            >
              {title}
            </text>
          </g>
        ))}
        <g transform="translate(352 286)">
          {[112, 93, 79].map((r, i) => (
            <circle
              key={r}
              r={r}
              fill="#637fff"
              fillOpacity=".07"
              stroke="#97afff"
              strokeOpacity={0.36 + i * 0.18}
              strokeDasharray={i === 1 ? '2 5' : undefined}
            />
          ))}
          <circle
            r="66"
            fill="url(#core)"
            stroke="#dae4ff"
            strokeWidth="2"
            style={{ filter: 'drop-shadow(0 0 23px #557cff)' }}
          />
          <Layers x="-34" y="-34" size={68} color="white" strokeWidth={1.7} />
        </g>
      </svg>
    </div>
  )
}
