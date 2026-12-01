import type { Diagram } from "@/lib/guides";

/** Small schematic diagrams for the guides. They use theme colors, so they work in dark and light mode. */
export function GuideDiagram({ kind }: { kind: Diagram }) {
  const common = "block w-full text-ink";
  switch (kind) {
    case "face-shapes":
      return <FaceShapes className={common} />;
    case "skincare-order":
      return <SkincareOrder className={common} />;
    case "beard-lines":
      return <BeardLines className={common} />;
    case "fit":
      return <Fit className={common} />;
    case "photo":
      return <Photo className={common} />;
    case "brows":
      return <Brows className={common} />;
  }
}

const label = { fontSize: 11, fill: "var(--muted)", textAnchor: "middle" as const, fontWeight: 600 };
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinejoin: "round" as const };

function FaceShapes({ className }: { className: string }) {
  const shapes: [string, string][] = [
    ["Oval", "M30 6C46 6 54 22 54 42C54 62 44 78 30 78C16 78 6 62 6 42C6 22 14 6 30 6Z"],
    ["Round", "M30 10C47 10 56 24 56 42C56 62 45 76 30 76C15 76 4 62 4 42C4 24 13 10 30 10Z"],
    ["Square", "M8 10H52V58C52 70 44 76 30 76C16 76 8 70 8 58Z"],
    ["Long", "M30 2C44 2 50 16 50 40C50 66 42 80 30 80C18 80 10 66 10 40C10 16 16 2 30 2Z"],
    ["Heart", "M6 14C14 6 46 6 54 14C56 34 48 60 30 78C12 60 4 34 6 14Z"],
    ["Diamond", "M30 4L54 38L30 80L6 38Z"],
  ];
  return (
    <svg viewBox="0 0 420 110" className={className} role="img" aria-label="Six face shapes: oval, round, square, long, heart and diamond">
      {shapes.map(([name, d], i) => (
        <g key={name} transform={`translate(${i * 70 + 5} 4)`}>
          <path d={d} {...stroke} />
          <text x={30} y={100} {...label}>
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}

function SkincareOrder({ className }: { className: string }) {
  const row = (y: number, title: string, steps: string[], last: string) => (
    <g transform={`translate(0 ${y})`}>
      <text x={0} y={30} fontSize={12} fontWeight={700} fill="currentColor">
        {title}
      </text>
      {steps.map((s, i) => {
        const x = 78 + i * 86;
        const isLast = s === last;
        return (
          <g key={s}>
            <rect x={x} y={8} width={72} height={34} fill={isLast ? "var(--primary)" : "var(--surface-2)"} stroke="var(--line)" />
            <text x={x + 36} y={30} fontSize={11} fontWeight={700} textAnchor="middle" fill={isLast ? "var(--primary-ink)" : "currentColor"}>
              {`${i + 1}. ${s}`}
            </text>
            {i < steps.length - 1 && <path d={`M${x + 74} 25h10`} stroke="var(--muted)" strokeWidth={1.5} />}
          </g>
        );
      })}
    </g>
  );
  return (
    <svg viewBox="0 0 420 110" className={className} role="img" aria-label="Morning: cleanse, serum, moisturize, SPF. Night: cleanse, treatment, moisturize.">
      {row(0, "Morning", ["Cleanse", "Serum", "Moisturize", "SPF"], "SPF")}
      {row(54, "Night", ["Cleanse", "Treatment", "Moisturize"], "")}
    </svg>
  );
}

function BeardLines({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 420 170" className={className} role="img" aria-label="Side view: the neckline sits two fingers above the Adam's apple">
      {/* Side profile of jaw and neck */}
      <path d="M120 20C150 14 176 30 180 58C182 74 178 86 186 96L194 112C196 118 190 120 184 120L176 120C170 132 158 138 140 138C126 138 116 134 110 128L110 168" {...stroke} />
      <path d="M60 20C62 70 70 110 92 132L92 168" {...stroke} />
      {/* Beard area */}
      <path d="M112 66C120 100 140 118 170 118L176 120C170 132 158 138 140 138C126 138 116 134 110 128C100 118 96 92 94 66Z" fill="var(--stone)" opacity={0.35} />
      {/* Adam's apple */}
      <circle cx={112} cy={158} r={4} fill="currentColor" />
      {/* Neckline */}
      <path d="M90 136L150 136" stroke="var(--scarlet)" strokeWidth={3} />
      <path d="M118 140V154" stroke="var(--primary)" strokeWidth={2} />
      <path d="M114 140h8M114 154h8" stroke="var(--primary)" strokeWidth={2} />
      <text x={214} y={128} fontSize={12} fontWeight={700} fill="currentColor">
        Neckline here
      </text>
      <path d="M210 132L156 136" stroke="var(--muted)" strokeWidth={1} />
      <text x={214} y={154} fontSize={11} fill="var(--muted)">
        Two fingers above the Adam&apos;s apple
      </text>
      <path d="M210 150L124 147" stroke="var(--muted)" strokeWidth={1} />
      <text x={214} y={78} fontSize={11} fill="var(--muted)">
        Cheek line: keep it natural
      </text>
      <path d="M210 74L118 66" stroke="var(--muted)" strokeWidth={1} />
    </svg>
  );
}

function Fit({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 420 180" className={className} role="img" aria-label="T-shirt fit: shoulder seam at the shoulder edge, sleeve at mid-bicep, hem at mid-fly">
      <path d="M100 30L140 14C150 26 170 26 180 14L220 30L244 76L216 86L208 72V166H112V72L104 86L76 76Z" {...stroke} />
      <circle cx={140} cy={18} r={4} fill="var(--scarlet)" />
      <circle cx={180} cy={18} r={4} fill="var(--scarlet)" />
      <path d="M230 82L216 86" stroke="var(--primary)" strokeWidth={3} />
      <path d="M112 166H208" stroke="var(--primary)" strokeWidth={3} />
      <text x={262} y={22} fontSize={12} fontWeight={700} fill="currentColor">
        Seam on the shoulder edge
      </text>
      <path d="M258 18L186 18" stroke="var(--muted)" strokeWidth={1} />
      <text x={262} y={88} fontSize={12} fontWeight={700} fill="currentColor">
        Sleeve at mid-bicep
      </text>
      <path d="M258 84L238 82" stroke="var(--muted)" strokeWidth={1} />
      <text x={262} y={164} fontSize={12} fontWeight={700} fill="currentColor">
        Hem around mid-fly
      </text>
      <path d="M258 162L212 166" stroke="var(--muted)" strokeWidth={1} />
    </svg>
  );
}

function Photo({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 420 160" className={className} role="img" aria-label="Face a window, with the camera at or slightly above eye level">
      {/* Window */}
      <rect x={10} y={20} width={60} height={110} fill="var(--primary-soft)" stroke="var(--line)" />
      <path d="M40 20V130M10 75H70" stroke="var(--line)" strokeWidth={2} />
      <path d="M80 50L150 62M80 75L150 78M80 100L150 94" stroke="var(--stone)" strokeWidth={1.5} />
      {/* Person */}
      <circle cx={190} cy={70} r={28} {...stroke} />
      <path d="M150 150C154 116 172 104 190 104C208 104 226 116 230 150" {...stroke} />
      <path d="M180 66h4M196 66h4" stroke="currentColor" strokeWidth={2} />
      {/* Eye line and camera */}
      <path d="M220 64H330" stroke="var(--muted)" strokeWidth={1} />
      <rect x={330} y={46} width={26} height={44} fill="var(--surface-2)" stroke="currentColor" strokeWidth={2} />
      <circle cx={343} cy={56} r={4} fill="var(--scarlet)" />
      <text x={40} y={150} {...label}>
        Window light
      </text>
      <text x={343} y={110} {...label}>
        Eye level or
      </text>
      <text x={343} y={124} {...label}>
        a little above
      </text>
    </svg>
  );
}

function Brows({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 420 150" className={className} role="img" aria-label="Brow guide lines: start above the side of the nose, end at the angle past the outer eye corner">
      {/* Nose */}
      <path d="M120 40C118 80 112 110 104 124C112 130 124 130 132 126" {...stroke} />
      {/* Eye */}
      <path d="M150 92C170 76 210 76 232 92C210 104 170 104 150 92Z" {...stroke} />
      <circle cx={190} cy={91} r={7} fill="currentColor" />
      {/* Brow */}
      <path d="M140 60C170 44 214 42 250 58" stroke="currentColor" strokeWidth={8} strokeLinecap="round" fill="none" />
      {/* Guides */}
      <path d="M124 128L124 30" stroke="var(--primary)" strokeWidth={2} />
      <path d="M124 128L262 40" stroke="var(--scarlet)" strokeWidth={2} />
      <text x={276} y={50} fontSize={12} fontWeight={700} fill="currentColor">
        Ends here
      </text>
      <text x={276} y={66} fontSize={11} fill="var(--muted)">
        nose past outer eye corner
      </text>
      <text x={20} y={34} fontSize={12} fontWeight={700} fill="currentColor">
        Starts here
      </text>
      <text x={20} y={50} fontSize={12} fill="var(--muted)">
        above side of nose
      </text>
      <text x={276} y={112} fontSize={11} fill="var(--muted)">
        Never pluck above the brow
      </text>
    </svg>
  );
}
