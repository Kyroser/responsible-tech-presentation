import type { ReactNode } from "react";
import type { VisualKind, VisualSpec } from "../types";

function polar(cx: number, cy: number, radius: number, angle: number) {
  const rad = (angle * Math.PI) / 180;
  return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)] as const;
}

function ticks(cx: number, cy: number, radius: number, count: number, length: number, offset = 0) {
  return Array.from({ length: count }, (_, index) => {
    const angle = offset + (index * 360) / count;
    const [x1, y1] = polar(cx, cy, radius, angle);
    const [x2, y2] = polar(cx, cy, radius + length, angle);
    return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} />;
  });
}

function spiralPath(cx: number, cy: number, turns = 5, points = 220) {
  const coords: string[] = [];
  for (let i = 0; i < points; i += 1) {
    const angle = (i / points) * Math.PI * 2 * turns;
    const radius = 18 + (i / points) * 230;
    coords.push(`${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`);
  }
  return `M ${coords.join(" L ")}`;
}

function Frame() {
  return (
    <g className="viz-frame">
      <path d="M28 92V28h64 M508 28h64v64 M572 508v64h-64 M92 572H28v-64" />
      <path d="M28 300h20 M552 300h20 M300 28v20 M300 552v20" />
      <circle cx="300" cy="300" r="284" className="viz-hairline" />
      {ticks(300, 300, 286, 60, 4).map((tick, index) => (
        <g key={index}>{tick}</g>
      ))}
    </g>
  );
}

function Grid({ opacity = 0.12 }: { opacity?: number }) {
  return (
    <g className="viz-grid-lines" opacity={opacity}>
      {Array.from({ length: 13 }, (_, index) => (
        <line key={`v${index}`} x1={index * 50} y1="0" x2={index * 50} y2="600" />
      ))}
      {Array.from({ length: 13 }, (_, index) => (
        <line key={`h${index}`} x1="0" y1={index * 50} x2="600" y2={index * 50} />
      ))}
    </g>
  );
}

function Orbit() {
  return (
    <>
      <Grid opacity={0.08} />
      <g className="spin-slow">
        <circle cx="300" cy="300" r="238" className="viz-hairline" strokeDasharray="2 8" />
        <circle cx="300" cy="300" r="202" />
        <circle cx="300" cy="300" r="164" strokeDasharray="1 6" />
        {ticks(300, 300, 238, 32, 10).map((tick, index) => <g key={index}>{tick}</g>)}
      </g>
      <g className="spin-reverse">
        <circle cx="300" cy="300" r="118" />
        <circle cx="300" cy="300" r="86" strokeDasharray="50 18" />
        <circle cx="300" cy="300" r="52" strokeDasharray="4 6" />
      </g>
      <circle cx="300" cy="300" r="13" className="viz-solid" />
      <circle cx="300" cy="62" r="7" className="viz-solid" />
      <circle cx="477" cy="300" r="5" className="viz-filled" />
      <circle cx="205" cy="406" r="4" className="viz-solid" />
      <path d="M300 300L477 300 M300 300L205 406" className="viz-hairline" />
      <g className="viz-label-group">
        <text x="300" y="292" textAnchor="middle" className="viz-label-small">SYSTEM</text>
        <text x="300" y="330" textAnchor="middle" className="viz-label-small">OF CARE</text>
      </g>
    </>
  );
}

function Threshold() {
  return (
    <>
      <Grid opacity={0.1} />
      <g className="float">
        <path d="M238 490V168l62-42 62 42v322" className="viz-hairline" />
        <path d="M258 490V182l42-28 42 28v308" />
        <path d="M258 490h84" />
        <path d="M278 490V198l22-14 22 14v292" className="viz-filled" opacity="0.22" />
        <path d="M300 220v270" className="viz-solid" strokeWidth="2" />
      </g>
      <g className="viz-hairline">
        <path d="M112 490h376" />
        <path d="M156 508h288" />
        <path d="M190 526h220" />
      </g>
      <g className="pulse-soft">
        <circle cx="300" cy="300" r="130" />
        <circle cx="300" cy="300" r="170" />
        <circle cx="300" cy="300" r="210" />
      </g>
      <text x="300" y="552" textAnchor="middle" className="viz-label-small">CROSSING POINT</text>
    </>
  );
}

function Splitfield() {
  return (
    <>
      <Grid opacity={0.08} />
      <line x1="300" y1="58" x2="300" y2="542" className="viz-solid" strokeWidth="2" />
      {Array.from({ length: 12 }, (_, index) => {
        const h = 40 + ((index * 67) % 210);
        return (
          <g key={index}>
            <rect x={82 + index * 18} y={520 - h} width="8" height={h} className="viz-bar" opacity={0.2 + index * 0.045} />
            <rect x={430 + index * 11} y={520 - ((index * 47) % 190 + 50)} width="5" height={(index * 47) % 190 + 50} className="viz-bar" opacity={0.12 + index * 0.05} />
          </g>
        );
      })}
      <g className="float">
        <circle cx="300" cy="300" r="54" />
        <path d="M266 300h68 M300 266v68" />
      </g>
      <text x="168" y="574" textAnchor="middle" className="viz-label-small">INTENTION</text>
      <text x="432" y="574" textAnchor="middle" className="viz-label-small">CONSEQUENCE</text>
    </>
  );
}

function Layers() {
  const layers = [0, 1, 2, 3, 4, 5];
  return (
    <>
      <Grid opacity={0.06} />
      {layers.map((layer) => {
        const y = 430 - layer * 64;
        const x = 108 + layer * 12;
        return (
          <g key={layer} className={layer === 4 ? "float" : ""}>
            <path d={`M${x} ${y} L300 ${y - 86} L${600 - x} ${y} L300 ${y + 86} Z`} className={layer === 4 ? "viz-solid" : "viz-hairline"} fill={layer === 4 ? "currentColor" : "none"} fillOpacity={layer === 4 ? 0.08 : 0} />
            <text x={x + 14} y={y + 4} className="viz-label-small">{String.fromCharCode(65 + layer)}</text>
          </g>
        );
      })}
      <g className="viz-label-group">
        <text x="300" y="584" textAnchor="middle" className="viz-label-small">LAW / MARKET / ORGANISATION / INTERFACE / DATA / CODE</text>
      </g>
    </>
  );
}

function Network() {
  const nodes = [
    [300, 302, 18], [212, 238, 10], [394, 220, 12], [430, 364, 9], [344, 430, 11],
    [218, 398, 8], [150, 300, 7], [468, 278, 6], [280, 170, 6], [366, 520, 5],
    [120, 200, 5], [492, 448, 4],
  ];
  const links = [
    [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 8], [2, 7], [3, 7], [4, 9], [5, 10], [3, 11], [1, 10], [4, 6],
  ];
  return (
    <>
      <g className="viz-hairline">
        {links.map(([a, b], index) => (
          <line key={index} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} />
        ))}
      </g>
      <g className="pulse-soft">
        <circle cx="300" cy="302" r="96" />
        <circle cx="300" cy="302" r="150" strokeDasharray="2 7" />
      </g>
      {nodes.map(([x, y, r], index) => (
        <circle key={index} cx={x} cy={y} r={r} className={index === 0 ? "viz-solid" : index < 5 ? "viz-filled" : "viz-hairline"} />
      ))}
      <g className="viz-label-group">
        <text x="300" y="128" textAnchor="middle" className="viz-label-small">VISIBLE PRODUCT</text>
        <text x="300" y="464" textAnchor="middle" className="viz-label-small">HIDDEN LABOUR</text>
      </g>
    </>
  );
}

function Compass() {
  return (
    <>
      <circle cx="300" cy="300" r="220" />
      <circle cx="300" cy="300" r="188" className="viz-hairline" strokeDasharray="3 8" />
      {ticks(300, 300, 220, 72, 7).map((tick, index) => <g key={index}>{tick}</g>)}
      <g className="spin-slow">
        <circle cx="300" cy="300" r="148" strokeDasharray="1 10" />
      </g>
      <path d="M300 300L356 190L330 322L210 368L282 286Z" className="viz-filled" fill="currentColor" fillOpacity="0.16" />
      <path d="M300 300L356 190 M300 300L210 368" className="viz-solid" strokeWidth="3" />
      <circle cx="300" cy="300" r="9" className="viz-solid" />
      <text x="300" y="112" textAnchor="middle" className="viz-label">N</text>
      <text x="300" y="504" textAnchor="middle" className="viz-label-small">S</text>
      <text x="104" y="306" className="viz-label-small">W</text>
      <text x="486" y="306" className="viz-label-small">E</text>
      <text x="300" y="574" textAnchor="middle" className="viz-label-small">REASON / EVIDENCE / POWER</text>
    </>
  );
}

function Spiral() {
  return (
    <>
      <Grid opacity={0.05} />
      <path d={spiralPath(300, 300)} className="viz-solid" strokeWidth="1.4" />
      <path d={spiralPath(300, 300, 4, 180)} className="viz-hairline" strokeDasharray="3 12" />
      {[0, 1, 2, 3, 4].map((index) => {
        const angle = index * 72 - 92;
        const [x, y] = polar(300, 300, 70 + index * 44, angle);
        return (
          <g key={index}>
            <circle cx={x} cy={y} r="13" className="viz-filled" />
            <text x={x + 20} y={y + 4} className="viz-label-small">{`0${index + 1}`}</text>
          </g>
        );
      })}
      <circle cx="300" cy="300" r="4" className="viz-solid" />
      <text x="300" y="572" textAnchor="middle" className="viz-label-small">INDIVIDUAL → TEAM → ORGANISATION → ECOSYSTEM</text>
    </>
  );
}

function Principles() {
  const labels = ["HARM", "BENEFIT", "AGENCY", "JUSTICE", "DIGNITY", "RIGHTS", "TRUST", "FUTURE"];
  return (
    <>
      <g className="spin-slow">
        <circle cx="300" cy="300" r="204" strokeDasharray="2 8" />
        <circle cx="300" cy="300" r="170" />
      </g>
      {labels.map((label, index) => {
        const angle = index * 45 - 90;
        const [x, y] = polar(300, 300, 204, angle);
        const [lx, ly] = polar(300, 300, 258, angle);
        return (
          <g key={label}>
            <line x1="300" y1="300" x2={x} y2={y} className="viz-hairline" />
            <circle cx={x} cy={y} r="9" className={index % 3 === 0 ? "viz-solid" : "viz-filled"} />
            <text x={lx} y={ly + 4} textAnchor="middle" className="viz-label-small">{label}</text>
          </g>
        );
      })}
      <circle cx="300" cy="300" r="56" className="viz-filled" fill="currentColor" fillOpacity="0.1" />
      <text x="300" y="296" textAnchor="middle" className="viz-label-small">ETHICAL</text>
      <text x="300" y="316" textAnchor="middle" className="viz-label-small">COMPASS</text>
    </>
  );
}

function Balance() {
  return (
    <>
      <Grid opacity={0.06} />
      <g className="float">
        <path d="M300 150v300" className="viz-solid" strokeWidth="3" />
        <path d="M188 470h224" className="viz-solid" strokeWidth="3" />
        <path d="M252 470L300 396L348 470" />
        <path d="M150 190L450 160" className="viz-solid" strokeWidth="2" />
        <circle cx="300" cy="176" r="8" className="viz-solid" />
        <path d="M150 190v64 M450 160v64" />
        <path d="M108 254h84l-42 78Z" className="viz-filled" fill="currentColor" fillOpacity="0.12" />
        <path d="M414 224h72l-36 72Z" className="viz-filled" fill="currentColor" fillOpacity="0.05" />
        <path d="M150 190l-42 64 M150 190l42 64 M450 160l-36 64 M450 160l36 64" className="viz-hairline" />
      </g>
      <text x="150" y="370" textAnchor="middle" className="viz-label-small">BENEFIT</text>
      <text x="450" y="340" textAnchor="middle" className="viz-label-small">HARM</text>
      <text x="300" y="556" textAnchor="middle" className="viz-label-small">PROPORTIONALITY</text>
    </>
  );
}

function Paths() {
  const paths = [
    "M96 300C180 300 192 180 300 180S420 120 510 120",
    "M96 300C180 300 192 300 300 300S420 300 510 300",
    "M96 300C180 300 192 420 300 420S420 480 510 480",
  ];
  return (
    <>
      <Grid opacity={0.07} />
      {paths.map((path, index) => (
        <path key={path} d={path} className={index === 1 ? "viz-solid" : "viz-hairline"} strokeWidth={index === 1 ? 3 : 1} strokeDasharray={index === 1 ? undefined : "4 8"} />
      ))}
      <circle cx="96" cy="300" r="18" className="viz-filled" />
      <circle cx="510" cy="300" r="14" className="viz-solid" />
      <circle cx="510" cy="120" r="7" className="viz-hairline" />
      <circle cx="510" cy="480" r="7" className="viz-hairline" />
      <g className="pulse-soft">
        <circle cx="510" cy="300" r="38" />
        <circle cx="510" cy="300" r="60" />
      </g>
      <text x="96" y="344" textAnchor="middle" className="viz-label-small">START</text>
      <text x="510" y="344" textAnchor="middle" className="viz-label-small">EXIT</text>
      <text x="300" y="572" textAnchor="middle" className="viz-label-small">CHOICE / VOICE / REVERSIBILITY</text>
    </>
  );
}

function Equity() {
  const groups = [
    [34, 58, 78, 96, 120],
    [48, 72, 62, 88, 108],
    [66, 60, 74, 82, 92],
  ];
  return (
    <>
      <Grid opacity={0.05} />
      {groups.map((group, gi) => (
        <g key={gi} transform={`translate(${104 + gi * 148}, 440)`}>
          {group.map((height, bi) => (
            <rect key={bi} x={bi * 18} y={-height} width="11" height={height} className={gi === 1 ? "viz-bar" : "viz-bar-faint"} opacity={gi === 1 ? 0.85 : 0.4} />
          ))}
          <line x1="-10" y1="0" x2="98" y2="0" className="viz-solid" />
          <text x="44" y="28" textAnchor="middle" className="viz-label-small">{`G${gi + 1}`}</text>
        </g>
      ))}
      <path d="M104 190h98 M252 190h98 M400 190h98" className="viz-hairline" />
      <text x="300" y="160" textAnchor="middle" className="viz-label-small">DISTRIBUTION OF ADVANTAGE</text>
      <text x="300" y="536" textAnchor="middle" className="viz-label-small">PARITY / ODDS / CALIBRATION</text>
    </>
  );
}

function Rights() {
  return (
    <>
      <Grid opacity={0.06} />
      <g className="float">
        {[0, 1, 2, 3].map((index) => (
          <g key={index} transform={`translate(${138 + index * 108}, 0)`}>
            <path d="M0 470V236l34-46 34 46v234" className={index === 1 ? "viz-solid" : "viz-hairline"} strokeWidth={index === 1 ? 2.4 : 1} />
            <path d="M12 470V250l22-30 22 30v220" />
            <circle cx="34" cy="310" r="14" className="viz-filled" />
            <text x="34" y="512" textAnchor="middle" className="viz-label-small">{["DIGNITY", "PRIVACY", "ACCESS", "VOICE"][index]}</text>
          </g>
        ))}
      </g>
      <path d="M96 190h408" className="viz-solid" strokeWidth="3" />
      <path d="M96 178v24 M504 178v24" />
      <text x="300" y="150" textAnchor="middle" className="viz-label">HUMAN RIGHTS FLOOR</text>
    </>
  );
}

function Codex() {
  return (
    <>
      <Grid opacity={0.05} />
      <g className="float">
        <path d="M108 174l174 28v260L108 434Z" className="viz-hairline" fill="currentColor" fillOpacity="0.04" />
        <path d="M492 174l-174 28v260l174-28Z" className="viz-hairline" fill="currentColor" fillOpacity="0.08" />
        <path d="M282 202v260" className="viz-solid" />
        {[0, 1, 2, 3, 4, 5].map((line) => (
          <g key={line}>
            <path d={`M136 ${230 + line * 28}h116`} className="viz-hairline" opacity={0.7} />
            <path d={`M348 ${230 + line * 28}h116`} className="viz-hairline" opacity={0.7} />
          </g>
        ))}
        <circle cx="300" cy="330" r="26" className="viz-filled" />
        <text x="300" y="336" textAnchor="middle" className="viz-label">§</text>
      </g>
      <text x="195" y="510" textAnchor="middle" className="viz-label-small">ACM</text>
      <text x="405" y="510" textAnchor="middle" className="viz-label-small">IEEE</text>
    </>
  );
}

function Loop() {
  const labels = ["ANTICIPATE", "INCLUDE", "DESIGN", "MEASURE", "MONITOR", "REVISE"];
  return (
    <>
      <g className="spin-slow">
        <circle cx="300" cy="300" r="196" strokeDasharray="2 9" />
      </g>
      <circle cx="300" cy="300" r="154" className="viz-hairline" />
      {labels.map((label, index) => {
        const angle = index * 60 - 90;
        const [x, y] = polar(300, 300, 196, angle);
        const [tx, ty] = polar(300, 300, 250, angle);
        return (
          <g key={label}>
            <circle cx={x} cy={y} r="16" className="viz-filled" />
            <circle cx={x} cy={y} r="5" className="viz-solid" />
            <text x={tx} y={ty + 4} textAnchor="middle" className="viz-label-small">{label}</text>
          </g>
        );
      })}
      <path d="M300 300m-64 0a64 64 0 1 1 64 64" className="viz-solid" strokeWidth="2" />
      <path d="M356 336l8 28 16-24" className="viz-solid" strokeWidth="2" />
      <text x="300" y="296" textAnchor="middle" className="viz-label-small">CONTINUOUS</text>
      <text x="300" y="318" textAnchor="middle" className="viz-label-small">ETHICS</text>
    </>
  );
}

function Datastream() {
  const bits = Array.from({ length: 112 }, (_, index) => ((index * 37) % 2 === 0 ? "1" : "0"));
  return (
    <>
      <Grid opacity={0.12} />
      <g className="viz-mono-grid">
        {bits.map((bit, index) => (
          <text key={index} x={58 + (index % 14) * 36} y={92 + Math.floor(index / 14) * 44} className={index % 17 === 0 ? "viz-code-hot" : "viz-code"}>
            {bit}
          </text>
        ))}
      </g>
      <rect x="94" y="222" width="248" height="30" className="viz-solid" fill="currentColor" fillOpacity="0.18" />
      <path d="M94 222h248" className="viz-solid" strokeWidth="3" />
      <path d="M470 128v344" className="viz-hairline" strokeDasharray="4 8" />
      <circle cx="470" cy="128" r="5" className="viz-solid" />
      <text x="470" y="112" textAnchor="middle" className="viz-label-small">PROFILE</text>
      <text x="300" y="558" textAnchor="middle" className="viz-label-small">BEHAVIOUR / INFERENCE / MARKET</text>
    </>
  );
}

function Vault() {
  return (
    <>
      <Grid opacity={0.05} />
      <g className="float">
        <circle cx="300" cy="300" r="216" />
        <circle cx="300" cy="300" r="170" strokeDasharray="2 8" />
        <circle cx="300" cy="300" r="124" />
        <circle cx="300" cy="300" r="78" />
        <path d="M300 238v54a28 28 0 1 1-16 0v-54" className="viz-solid" strokeWidth="3" />
        <circle cx="300" cy="330" r="10" className="viz-solid" />
        {ticks(300, 300, 216, 24, 10).map((tick, index) => <g key={index}>{tick}</g>)}
      </g>
      <path d="M126 300h-58 M532 300h-58 M300 126v-58 M300 532v-58" className="viz-hairline" />
      <text x="300" y="572" textAnchor="middle" className="viz-label-small">CONTEXT / PURPOSE / CONTROL</text>
    </>
  );
}

function Consent() {
  return (
    <>
      <Grid opacity={0.06} />
      <rect x="100" y="152" width="400" height="292" rx="4" className="viz-hairline" />
      <rect x="126" y="184" width="348" height="18" className="viz-bar" opacity="0.25" />
      {Array.from({ length: 9 }, (_, index) => (
        <rect key={index} x="126" y={222 + index * 17} width={286 - (index % 3) * 42} height="3" className="viz-bar-faint" opacity="0.3" />
      ))}
      <rect x="126" y="388" width="140" height="28" className="viz-faded" />
      <rect x="278" y="388" width="196" height="28" className="viz-solid" fill="currentColor" fillOpacity="0.16" />
      <rect x="416" y="150" width="70" height="70" rx="35" className="viz-solid" fill="currentColor" fillOpacity="0.1" />
      <path d="M432 184l14 14 28-30" className="viz-solid" strokeWidth="3" />
      <text x="300" y="488" textAnchor="middle" className="viz-label-small">FINE PRINT / PRESELECTED / BURIED</text>
    </>
  );
}

function Filter() {
  return (
    <>
      <Grid opacity={0.05} />
      <path d="M132 128h336l-118 174v140l-100 44V302Z" className="viz-hairline" fill="currentColor" fillOpacity="0.04" />
      {Array.from({ length: 25 }, (_, index) => (
        <circle key={index} cx={168 + (index % 9) * 34} cy={160 + Math.floor(index / 9) * 30} r="3" className="viz-solid" opacity={0.55} />
      ))}
      {Array.from({ length: 12 }, (_, index) => (
        <circle key={index} cx={272 + (index % 4) * 20} cy={340 + Math.floor(index / 4) * 24} r="4" className={index % 3 === 0 ? "viz-filled" : "viz-hairline"} />
      ))}
      <path d="M300 440v54" className="viz-solid" strokeWidth="2" />
      <circle cx="300" cy="512" r="18" className="viz-filled" />
      <text x="300" y="572" textAnchor="middle" className="viz-label-small">JUSTIFIED DATA</text>
    </>
  );
}

function Panopticon() {
  return (
    <>
      <Grid opacity={0.06} />
      <g className="spin-slow">
        <circle cx="300" cy="300" r="226" strokeDasharray="1 8" />
        {ticks(300, 300, 226, 48, 7).map((tick, index) => <g key={index}>{tick}</g>)}
      </g>
      <path d="M108 300C170 214 430 214 492 300C430 386 170 386 108 300Z" className="viz-hairline" />
      <circle cx="300" cy="300" r="78" className="viz-solid" strokeWidth="2" />
      <circle cx="300" cy="300" r="32" className="viz-solid" fill="currentColor" fillOpacity="0.24" />
      <circle cx="300" cy="300" r="8" className="viz-solid" />
      {[[180, 250], [226, 340], [380, 240], [420, 330], [300, 212], [300, 388], [148, 320], [452, 272]].map(([x, y], index) => (
        <g key={index} className="pulse-soft">
          <circle cx={x} cy={y} r="6" className="viz-filled" />
          <circle cx={x} cy={y} r="17" className="viz-hairline" />
        </g>
      ))}
      <text x="300" y="564" textAnchor="middle" className="viz-label-small">BEHAVIOURAL SURPLUS</text>
    </>
  );
}

function Breach() {
  return (
    <>
      <Grid opacity={0.14} />
      <g className="float">
        <rect x="138" y="138" width="324" height="324" className="viz-hairline" fill="currentColor" fillOpacity="0.03" />
        <path d="M138 300h324 M300 138v324" className="viz-hairline" />
        <path d="M300 300L210 180 M300 300l128-62 M300 300l42 146 M300 300l-136 94" className="viz-solid" strokeWidth="2.2" />
        <path d="M300 300l-50-150 M300 300l98 120" className="viz-hairline" strokeDasharray="2 6" />
      </g>
      <g className="pulse-soft">
        <circle cx="300" cy="300" r="74" />
        <circle cx="300" cy="300" r="118" />
      </g>
      <rect x="356" y="116" width="106" height="18" className="viz-solid" fill="currentColor" fillOpacity="0.3" />
      <text x="300" y="540" textAnchor="middle" className="viz-label-small">BOUNDARY FAILURE</text>
    </>
  );
}

function Casefile() {
  return (
    <>
      <Grid opacity={0.05} />
      <g className="float" transform="rotate(-3 300 300)">
        <path d="M118 142h264l30 32v286H118Z" className="viz-hairline" fill="currentColor" fillOpacity="0.04" />
        <path d="M382 142v34h30" className="viz-hairline" />
        <rect x="148" y="202" width="190" height="14" className="viz-bar" opacity="0.55" />
        <rect x="148" y="238" width="174" height="7" className="viz-bar-faint" opacity="0.35" />
        <rect x="148" y="258" width="204" height="7" className="viz-bar-faint" opacity="0.35" />
        <rect x="148" y="278" width="148" height="7" className="viz-bar-faint" opacity="0.35" />
        <rect x="148" y="328" width="92" height="20" className="viz-solid" fill="currentColor" fillOpacity="0.22" />
        <rect x="148" y="366" width="206" height="7" className="viz-bar-faint" opacity="0.3" />
        <rect x="148" y="386" width="164" height="7" className="viz-bar-faint" opacity="0.3" />
      </g>
      <g transform="rotate(11 420 380)">
        <rect x="336" y="320" width="170" height="56" className="viz-solid" fill="none" strokeWidth="2" />
        <text x="421" y="354" textAnchor="middle" className="viz-label">CLASSIFIED</text>
      </g>
      <text x="300" y="552" textAnchor="middle" className="viz-label-small">PERMISSIONS / FRIENDS / FLOWS</text>
    </>
  );
}

function Sorting() {
  return (
    <>
      <Grid opacity={0.05} />
      <path d="M72 184h456" className="viz-solid" />
      {Array.from({ length: 10 }, (_, index) => (
        <g key={index}>
          <rect x={104 + index * 42} y={164} width="24" height="24" className="viz-filled" opacity={0.4 + index * 0.05} />
          <rect x={104 + index * 42} y={198} width="24" height="4" className="viz-bar-faint" />
        </g>
      ))}
      {[0, 1, 2].map((col) => (
        <g key={col}>
          <path d={`M300 250L${160 + col * 140} 398`} className="viz-hairline" strokeDasharray="4 7" />
          <rect x={114 + col * 140} y="398" width="92" height="104" className="viz-hairline" />
          <rect x={130 + col * 140} y="414" width="60" height="6" className="viz-bar" opacity={0.4 + col * 0.2} />
          <rect x={130 + col * 140} y="432" width="44" height="6" className="viz-bar-faint" />
          <rect x={130 + col * 140} y="450" width="52" height="6" className="viz-bar-faint" />
        </g>
      ))}
      <circle cx="300" cy="250" r="20" className="viz-solid" fill="currentColor" fillOpacity="0.2" />
      <text x="300" y="556" textAnchor="middle" className="viz-label-small">PROFILE / SCORE / OUTCOME</text>
    </>
  );
}

function Biasloop() {
  return (
    <>
      <Grid opacity={0.05} />
      <circle cx="300" cy="300" r="162" className="viz-hairline" />
      <path d="M300 138a162 162 0 0 1 140 82" className="viz-solid" strokeWidth="2" />
      <path d="M438 206l8 22-24-2" className="viz-solid" strokeWidth="2" />
      {[0, 1, 2, 3, 4].map((index) => {
        const angle = index * 72 - 90;
        const [x, y] = polar(300, 300, 162, angle);
        return (
          <g key={index}>
            <circle cx={x} cy={y} r="18" className="viz-filled" />
            <text x={x} y={y + 4} textAnchor="middle" className="viz-label-small">{`0${index + 1}`}</text>
          </g>
        );
      })}
      <circle cx="300" cy="300" r="70" className="viz-solid" fill="currentColor" fillOpacity="0.08" />
      <text x="300" y="294" textAnchor="middle" className="viz-label-small">FEEDBACK</text>
      <text x="300" y="316" textAnchor="middle" className="viz-label-small">LOOP</text>
      <text x="300" y="546" textAnchor="middle" className="viz-label-small">FRAME / DATA / FEATURE / LOSS / DEPLOY</text>
    </>
  );
}

function Dataset() {
  const cells = Array.from({ length: 64 }, (_, index) => index);
  return (
    <>
      <Grid opacity={0.05} />
      <g transform="translate(126, 128)">
        {cells.map((cell) => {
          const x = (cell % 8) * 44;
          const y = Math.floor(cell / 8) * 44;
          const hot = [9, 18, 19, 27, 36, 44, 53].includes(cell);
          return <rect key={cell} x={x} y={y} width="36" height="36" className={hot ? "viz-solid" : "viz-hairline"} fill={hot ? "currentColor" : "none"} fillOpacity={hot ? 0.22 : 0} />;
        })}
        <rect x="-8" y="130" width="360" height="20" className="viz-solid" fill="currentColor" fillOpacity="0.1" />
        <text x="176" y="144" textAnchor="middle" className="viz-label-small">HISTORICAL OUTCOME</text>
      </g>
      <g className="viz-label-group">
        <text x="300" y="512" textAnchor="middle" className="viz-label-small">SAMPLE / LABEL / PROXY</text>
      </g>
    </>
  );
}

function Facegrid() {
  return (
    <>
      <Grid opacity={0.08} />
      <g className="float">
        <path d="M300 158c-52 0-88 42-88 102 0 78 40 154 88 154s88-76 88-154c0-60-36-102-88-102Z" className="viz-hairline" />
        <path d="M246 286h34 M320 286h34" className="viz-solid" strokeWidth="2.4" />
        <path d="M300 286v36c0 12 10 18 22 18" className="viz-hairline" />
        <path d="M266 380c22 14 46 14 68 0" className="viz-hairline" />
        <rect x="198" y="146" width="204" height="284" className="viz-solid" strokeDasharray="6 6" />
        {[[222, 204], [378, 204], [300, 260], [258, 348], [342, 348]].map(([x, y], index) => (
          <g key={index}>
            <circle cx={x} cy={y} r="4" className="viz-solid" />
            <circle cx={x} cy={y} r="14" className="viz-hairline" />
          </g>
        ))}
      </g>
      <text x="300" y="486" textAnchor="middle" className="viz-label-small">FALSE MATCH / FALSE REJECT</text>
      <path d="M300 446v24" className="viz-solid" />
    </>
  );
}

function Domains() {
  const items = ["HIRING", "HEALTH", "FINANCE"];
  return (
    <>
      <Grid opacity={0.05} />
      {items.map((item, index) => {
        const x = 94 + index * 144;
        return (
          <g key={item} transform={`translate(${x}, 128)`}>
            <rect x="0" y="0" width="118" height="332" className={index === 1 ? "viz-solid" : "viz-hairline"} fill={index === 1 ? "currentColor" : "none"} fillOpacity={index === 1 ? 0.06 : 0} />
            <circle cx="59" cy="78" r="26" className="viz-filled" />
            <path d="M42 84h34 M59 58v52" className="viz-solid" strokeWidth="2" />
            <rect x="22" y="144" width="74" height="7" className="viz-bar" opacity="0.5" />
            <rect x="22" y="164" width="58" height="5" className="viz-bar-faint" />
            <rect x="22" y="180" width="66" height="5" className="viz-bar-faint" />
            <text x="59" y="308" textAnchor="middle" className="viz-label-small">{item}</text>
          </g>
        );
      })}
      <path d="M300 502v24" className="viz-solid" />
      <text x="300" y="560" textAnchor="middle" className="viz-label-small">CONTEXT CHANGES THE THRESHOLD</text>
    </>
  );
}

function Glassbox() {
  return (
    <>
      <Grid opacity={0.05} />
      <g className="float">
        <path d="M300 122l156 78v200l-156 78-156-78V200Z" className="viz-hairline" />
        <path d="M300 122v356 M144 200l156 86 156-86 M144 400l156-86 156 86" className="viz-hairline" />
        <path d="M300 286l156-86v200l-156 78Z" className="viz-solid" fill="currentColor" fillOpacity="0.08" />
        {[[300, 286], [222, 246], [378, 246], [222, 360], [378, 360], [300, 444]].map(([x, y], index) => (
          <circle key={index} cx={x} cy={y} r="7" className={index % 2 === 0 ? "viz-solid" : "viz-filled"} />
        ))}
        <path d="M222 246l78 40 78-40 M222 360l78-74 78 74" className="viz-hairline" />
      </g>
      <text x="300" y="556" textAnchor="middle" className="viz-label-small">MODEL / REASON / REMEDY</text>
    </>
  );
}

function Humanloop() {
  return (
    <>
      <Grid opacity={0.05} />
      <circle cx="300" cy="300" r="184" className="viz-hairline" strokeDasharray="2 8" />
      <path d="M300 116a184 184 0 0 1 159 92" className="viz-solid" strokeWidth="2" />
      <path d="M459 208l4 26-26-6" className="viz-solid" strokeWidth="2" />
      <g className="float">
        <circle cx="300" cy="254" r="42" className="viz-hairline" />
        <path d="M218 414c8-62 40-92 82-92s74 30 82 92" className="viz-hairline" />
        <circle cx="300" cy="254" r="12" className="viz-filled" />
      </g>
      <g className="pulse-soft">
        <circle cx="300" cy="300" r="230" />
      </g>
      <text x="300" y="508" textAnchor="middle" className="viz-label-small">REVIEW / OVERRIDE / RECORD</text>
    </>
  );
}

function Risk() {
  return (
    <>
      <Grid opacity={0.05} />
      <path d="M150 420a150 150 0 0 1 300 0" className="viz-solid" strokeWidth="2" />
      {ticks(300, 420, 150, 16, -14, 180).map((tick, index) => <g key={index}>{tick}</g>)}
      <path d="M300 420L392 292" className="viz-solid" strokeWidth="3" />
      <circle cx="300" cy="420" r="10" className="viz-solid" />
      <path d="M150 420h300" className="viz-hairline" />
      <text x="180" y="456" className="viz-label-small">LOW</text>
      <text x="390" y="456" className="viz-label-small">HIGH</text>
      <text x="300" y="512" textAnchor="middle" className="viz-label-small">SCORE ≠ JUDGMENT</text>
      <g className="float">
        <rect x="356" y="166" width="96" height="46" className="viz-solid" fill="none" strokeDasharray="4 4" />
        <text x="404" y="194" textAnchor="middle" className="viz-label-small">65%</text>
      </g>
    </>
  );
}

function Access() {
  return (
    <>
      <Grid opacity={0.06} />
      <g transform="translate(128, 292)">
        {Array.from({ length: 20 }, (_, index) => (
          <rect key={index} x={(index % 10) * 34} y={Math.floor(index / 10) * 34} width="26" height="26" className={[2, 3, 12, 13, 14, 15].includes(index) ? "viz-solid" : "viz-hairline"} fill={[2, 3, 12, 13].includes(index) ? "currentColor" : "none"} fillOpacity={0.16} />
        ))}
        <path d="M86 38h180v18H86Z" className="viz-solid" fill="currentColor" fillOpacity="0.08" />
      </g>
      <g className="float">
        <path d="M390 356V206l54-32 54 32v150" className="viz-hairline" />
        <path d="M414 356V220l30-18 30 18v136" className="viz-solid" />
        <path d="M444 238v118" className="viz-hairline" />
      </g>
      <text x="300" y="500" textAnchor="middle" className="viz-label-small">PERCEIVABLE / OPERABLE / ROBUST</text>
    </>
  );
}

function Inclusive() {
  return (
    <>
      <Grid opacity={0.05} />
      {[[220, 270, 118], [300, 300, 150], [384, 276, 92], [292, 376, 74]].map(([x, y, r], index) => (
        <circle key={index} cx={x} cy={y} r={r} className={index === 1 ? "viz-solid" : "viz-hairline"} fill="currentColor" fillOpacity={index === 1 ? 0.05 : 0} />
      ))}
      {[[220, 270], [300, 300], [384, 276], [292, 376], [260, 330], [350, 340]].map(([x, y], index) => (
        <g key={index}>
          <circle cx={x} cy={y} r="7" className="viz-filled" />
          <circle cx={x} cy={y} r="3" className="viz-solid" />
        </g>
      ))}
      <path d="M300 92v72 M300 436v72" className="viz-hairline" strokeDasharray="4 8" />
      <text x="300" y="552" textAnchor="middle" className="viz-label-small">WHO / WITH / FOR</text>
    </>
  );
}

function Darkpattern() {
  return (
    <>
      <Grid opacity={0.05} />
      <rect x="112" y="108" width="376" height="384" className="viz-hairline" />
      <path d="M146 156h308v62H146Z M146 246h132v54H146Z M310 246h144v54H310Z M146 330h92v126H146Z M270 330h184v52H270Z M270 414h184v42H270Z" className="viz-hairline" />
      <rect x="310" y="246" width="144" height="54" className="viz-solid" fill="currentColor" fillOpacity="0.2" />
      <rect x="146" y="330" width="92" height="126" className="viz-solid" fill="currentColor" fillOpacity="0.06" />
      <circle cx="432" cy="452" r="9" className="viz-solid" />
      <path d="M432 452l32 26" className="viz-solid" strokeWidth="2" />
      <text x="300" y="540" textAnchor="middle" className="viz-label-small">EXIT NOT FOUND</text>
    </>
  );
}

function Attention() {
  return (
    <>
      <Grid opacity={0.06} />
      <g className="spin-slow">
        <circle cx="300" cy="300" r="210" strokeDasharray="3 10" />
        <circle cx="300" cy="300" r="166" />
      </g>
      <g className="spin-reverse">
        <circle cx="300" cy="300" r="112" strokeDasharray="44 14" />
      </g>
      <circle cx="300" cy="300" r="64" className="viz-solid" fill="currentColor" fillOpacity="0.12" />
      <circle cx="300" cy="300" r="12" className="viz-solid" />
      {[0, 1, 2, 3, 4, 5].map((index) => {
        const [x, y] = polar(300, 300, 166, index * 60);
        return <circle key={index} cx={x} cy={y} r="6" className="viz-filled" />;
      })}
      <path d="M300 90v40 M300 470v40 M90 300h40 M470 300h40" className="viz-hairline" />
      <text x="300" y="556" textAnchor="middle" className="viz-label-small">REWARD / LOOP / RETURN</text>
    </>
  );
}

function Wellbeing() {
  const points = Array.from({ length: 61 }, (_, index) => {
    const x = 60 + index * 8;
    const t = index / 60;
    const y = 300 + Math.sin(t * Math.PI * 6) * 58 * Math.exp(-Math.abs(t - 0.5) * 2.2) + Math.sin(t * Math.PI * 22) * 8;
    return `${x},${y}`;
  }).join(" ");
  return (
    <>
      <Grid opacity={0.05} />
      <polyline points={points} className="viz-solid" strokeWidth="2.4" />
      <line x1="60" y1="300" x2="540" y2="300" className="viz-hairline" strokeDasharray="4 8" />
      <g className="pulse-soft">
        <circle cx="300" cy="300" r="86" />
        <circle cx="300" cy="300" r="124" />
      </g>
      <text x="300" y="488" textAnchor="middle" className="viz-label-small">WELLBEING / SLEEP / SAFETY</text>
      <text x="300" y="376" textAnchor="middle" className="viz-label-small">SIGNAL ≠ CAUSE</text>
    </>
  );
}

function Autonomy() {
  return (
    <>
      <Grid opacity={0.05} />
      <g className="float">
        <path d="M196 468V202l104-64 104 64v266" className="viz-hairline" />
        <path d="M222 468V216l78-46 78 46v252" className="viz-solid" fill="currentColor" fillOpacity="0.05" />
        <path d="M300 220v248" className="viz-hairline" />
        <circle cx="278" cy="344" r="6" className="viz-solid" />
        <path d="M300 300h150" className="viz-hairline" strokeDasharray="3 7" />
        <path d="M450 300l-24-14v28Z" className="viz-solid" fill="currentColor" />
      </g>
      <text x="300" y="526" textAnchor="middle" className="viz-label-small">CAPABILITY / CHOICE / EXIT</text>
    </>
  );
}

function Shield() {
  return (
    <>
      <Grid opacity={0.05} />
      <g className="float">
        <path d="M300 102l166 58v138c0 92-66 158-166 200-100-42-166-108-166-200V160Z" className="viz-hairline" />
        <path d="M300 142l126 44v112c0 70-50 122-126 156-76-34-126-86-126-156V186Z" className="viz-hairline" strokeDasharray="3 7" />
        <path d="M300 186l86 30v82c0 48-34 86-86 112-52-26-86-64-86-112v-82Z" className="viz-solid" fill="currentColor" fillOpacity="0.1" />
        <path d="M266 302l24 24 48-56" className="viz-solid" strokeWidth="3" />
      </g>
      <text x="300" y="556" textAnchor="middle" className="viz-label-small">PREVENT / DETECT / RECOVER</text>
    </>
  );
}

function Safety() {
  return (
    <>
      <Grid opacity={0.05} />
      {[0, 1, 2].map((index) => (
        <g key={index} transform={`translate(${132 + index * 128}, 0)`}>
          <path d="M0 160h76v64H0Z M38 224v120 M38 344l-38 84 M38 344l38 84" className={index === 2 ? "viz-solid" : "viz-hairline"} strokeWidth={index === 2 ? 2 : 1} />
          <circle cx="38" cy="192" r="8" className={index === 1 ? "viz-solid" : "viz-filled"} />
          <text x="38" y="474" textAnchor="middle" className="viz-label-small">{`PATH ${index + 1}`}</text>
        </g>
      ))}
      <path d="M132 128h304" className="viz-hairline" strokeDasharray="5 8" />
      <text x="300" y="104" textAnchor="middle" className="viz-label-small">REDUNDANCY</text>
      <text x="300" y="550" textAnchor="middle" className="viz-label-small">HAZARD / BARRIER / REVIEW</text>
    </>
  );
}

function Transparency() {
  return (
    <>
      <Grid opacity={0.05} />
      {[0, 1, 2, 3].map((index) => (
        <g key={index} className={index === 1 ? "float" : ""}>
          <path d={`M300 ${180 + index * 54}l160 74-160 74-160-74Z`} className={index === 1 ? "viz-solid" : "viz-hairline"} fill={index === 1 ? "currentColor" : "none"} fillOpacity={index === 1 ? 0.06 : 0} />
          <text x="474" y={188 + index * 54} className="viz-label-small">{`L${index + 1}`}</text>
        </g>
      ))}
      <path d="M300 142v300" className="viz-hairline" strokeDasharray="3 7" />
      <text x="300" y="536" textAnchor="middle" className="viz-label-small">DOCUMENT / VERIFY / REMEDY</text>
    </>
  );
}

function Accountability() {
  return (
    <>
      <Grid opacity={0.05} />
      <path d="M80 300h440" className="viz-solid" strokeWidth="2" />
      {[0, 1, 2, 3, 4].map((index) => (
        <g key={index}>
          <circle cx={90 + index * 105} cy="300" r="26" className={index === 2 ? "viz-solid" : "viz-filled"} fill={index === 2 ? "currentColor" : "none"} fillOpacity={index === 2 ? 0.16 : 0} />
          <circle cx={90 + index * 105} cy="300" r="5" className="viz-solid" />
          <text x={90 + index * 105} y="258" textAnchor="middle" className="viz-label-small">{`0${index + 1}`}</text>
          <path d={`M${90 + index * 105} 326v62`} className="viz-hairline" />
        </g>
      ))}
      <rect x="90" y="388" width="420" height="72" className="viz-hairline" />
      <rect x="108" y="408" width="140" height="8" className="viz-bar" opacity="0.4" />
      <rect x="108" y="428" width="220" height="8" className="viz-bar-faint" />
      <text x="300" y="524" textAnchor="middle" className="viz-label-small">OWNER / EVIDENCE / REMEDY</text>
    </>
  );
}

function Carbon() {
  return (
    <>
      <Grid opacity={0.05} />
      <g className="spin-slow">
        <circle cx="300" cy="300" r="218" strokeDasharray="1 9" />
        <circle cx="300" cy="300" r="176" />
      </g>
      {[0, 1, 2, 3, 4, 5, 6].map((index) => {
        const h = 40 + ((index * 53) % 150);
        return <rect key={index} x={234 + index * 18} y={430 - h} width="8" height={h} className="viz-bar" opacity={0.25 + index * 0.08} />;
      })}
      <circle cx="300" cy="300" r="86" className="viz-solid" fill="currentColor" fillOpacity="0.1" />
      <text x="300" y="296" textAnchor="middle" className="viz-label">460</text>
      <text x="300" y="320" textAnchor="middle" className="viz-label-small">TWh / 2022</text>
      <text x="300" y="540" textAnchor="middle" className="viz-label-small">COMPUTE / WATER / MATERIALS</text>
    </>
  );
}

function Supply() {
  return (
    <>
      <Grid opacity={0.05} />
      {[[300, 120], [180, 220], [420, 220], [120, 340], [252, 350], [360, 350], [486, 340], [212, 458], [300, 486], [404, 458]].map(([x, y], index) => (
        <g key={index}>
          <rect x={x - 24} y={y - 24} width="48" height="48" className={index === 4 ? "viz-solid" : "viz-hairline"} fill={index === 4 ? "currentColor" : "none"} fillOpacity={index === 4 ? 0.18 : 0} />
          <text x={x} y={y + 4} textAnchor="middle" className="viz-label-small">{String.fromCharCode(65 + index)}</text>
        </g>
      ))}
      <g className="viz-hairline">
        <path d="M300 144v44 M300 244l-96 82 M300 244l96 82 M180 244l-48 72 M180 244l60 82 M420 244l-48 82 M420 244l54 72 M120 364l80 70 M252 374l36 88 M360 374l36 88 M486 364l-70 70" />
      </g>
      <circle cx="252" cy="350" r="8" className="viz-solid" />
      <text x="300" y="556" textAnchor="middle" className="viz-label-small">DEPENDENCY / PROVENANCE / TRUST</text>
    </>
  );
}

function Framework() {
  const nodes = Array.from({ length: 6 }, (_, index) => polar(300, 300, 174, index * 60 - 90));
  return (
    <>
      <Grid opacity={0.05} />
      <path d={`M${nodes.map(([x, y]) => `${x},${y}`).join(" L ")} Z`} className="viz-hairline" />
      {nodes.map(([x, y], index) => (
        <g key={index}>
          <circle cx={x} cy={y} r="26" className={index === 0 ? "viz-solid" : "viz-filled"} fill={index === 0 ? "currentColor" : "none"} fillOpacity={index === 0 ? 0.18 : 0} />
          <text x={x} y={y + 4} textAnchor="middle" className="viz-label">{index + 1}</text>
          <line x1="300" y1="300" x2={x} y2={y} className="viz-hairline" strokeDasharray="3 7" />
        </g>
      ))}
      <circle cx="300" cy="300" r="48" className="viz-solid" fill="currentColor" fillOpacity="0.08" />
      <text x="300" y="296" textAnchor="middle" className="viz-label-small">DECIDE</text>
      <text x="300" y="316" textAnchor="middle" className="viz-label-small">& RECORD</text>
    </>
  );
}

function Generative() {
  const points = Array.from({ length: 80 }, (_, index) => {
    const angle = index * 137.5;
    const radius = 8 + Math.sqrt(index) * 22;
    const [x, y] = polar(270, 300, radius, angle);
    return { x, y, r: 1.5 + (index % 4) };
  });
  return (
    <>
      <Grid opacity={0.07} />
      <g className="pulse-soft">
        {points.map((point, index) => (
          <circle key={index} cx={point.x} cy={point.y} r={point.r} className={index % 11 === 0 ? "viz-solid" : "viz-filled"} />
        ))}
      </g>
      <path d="M442 198h70v204h-70Z" className="viz-hairline" />
      {[0, 1, 2, 3, 4].map((index) => (
        <rect key={index} x="454" y={218 + index * 34} width={46 - (index % 2) * 10} height="8" className={index === 2 ? "viz-solid" : "viz-bar"} opacity={index === 2 ? 0.8 : 0.35} />
      ))}
      <path d="M390 300h46" className="viz-solid" strokeWidth="2" />
      <path d="M436 300l-14-8v16Z" className="viz-solid" fill="currentColor" />
      <text x="300" y="552" textAnchor="middle" className="viz-label-small">LATENT SPACE / OUTPUT</text>
    </>
  );
}

function Deepfake() {
  const cells = Array.from({ length: 100 }, (_, index) => index);
  return (
    <>
      <Grid opacity={0.05} />
      <g transform="translate(150, 130)">
        {cells.map((cell) => {
          const x = (cell % 10) * 30;
          const y = Math.floor(cell / 10) * 30;
          const inFace = ((x - 150) ** 2) / 90 ** 2 + ((y - 150) ** 2) / 130 ** 2 < 1;
          return <rect key={cell} x={x} y={y} width="26" height="26" className={inFace ? (cell % 7 === 0 ? "viz-solid" : "viz-bar") : "viz-hairline"} fill={inFace && cell % 7 === 0 ? "currentColor" : "none"} fillOpacity={inFace && cell % 7 === 0 ? 0.22 : 0} opacity={inFace ? 0.7 : 0.25} />;
        })}
      </g>
      <path d="M128 250h344 M128 340h344" className="viz-solid" strokeWidth="2" strokeDasharray="14 8 4 8" />
      <text x="300" y="500" textAnchor="middle" className="viz-label-small">AUTHENTIC / SYNTHETIC</text>
    </>
  );
}

function Control() {
  return (
    <>
      <Grid opacity={0.05} />
      <path d="M160 420a140 140 0 1 1 280 0" className="viz-solid" strokeWidth="2" />
      {ticks(300, 420, 140, 21, -14, 180).map((tick, index) => <g key={index}>{tick}</g>)}
      <path d="M300 420L384 310" className="viz-solid" strokeWidth="3" />
      <circle cx="300" cy="420" r="12" className="viz-solid" />
      <path d="M160 420h280" className="viz-hairline" />
      <g className="pulse-soft">
        <circle cx="300" cy="420" r="190" />
      </g>
      <text x="186" y="454" className="viz-label-small">HUMAN</text>
      <text x="382" y="454" className="viz-label-small">AUTONOMOUS</text>
      <text x="300" y="526" textAnchor="middle" className="viz-label-small">ENVELOPE / MONITOR / STOP</text>
    </>
  );
}

function Governance() {
  return (
    <>
      <Grid opacity={0.14} />
      <g className="spin-slow">
        <circle cx="300" cy="300" r="226" strokeDasharray="2 9" />
        <ellipse cx="300" cy="300" rx="226" ry="112" />
        <ellipse cx="300" cy="300" rx="112" ry="226" />
      </g>
      {[[208, 210], [390, 240], [252, 388], [430, 360], [168, 332], [340, 172]].map(([x, y], index) => (
        <g key={index}>
          <circle cx={x} cy={y} r="8" className={index < 2 ? "viz-solid" : "viz-filled"} />
          <circle cx={x} cy={y} r="20" className="viz-hairline" />
        </g>
      ))}
      <path d="M252 388L208 210 M390 240l40 120 M252 388l88-56" className="viz-hairline" strokeDasharray="3 6" />
      <text x="300" y="554" textAnchor="middle" className="viz-label-small">LAW / STANDARD / PRACTICE</text>
    </>
  );
}

function Engineer() {
  return (
    <>
      <Grid opacity={0.06} />
      <g className="float">
        <path d="M300 132l30 78-30 258-30-258Z" className="viz-hairline" fill="currentColor" fillOpacity="0.04" />
        <path d="M300 192l124 166-124 110-124-110Z" className="viz-hairline" />
        <circle cx="300" cy="330" r="6" className="viz-solid" />
        <path d="M300 132v150 M176 358l124-28 124 28" className="viz-solid" strokeWidth="2" />
        <path d="M120 474h360" className="viz-hairline" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
          <path key={index} d={`M${150 + index * 44} 474v${index % 2 === 0 ? 18 : 10}`} className="viz-hairline" />
        ))}
      </g>
      <text x="300" y="548" textAnchor="middle" className="viz-label-small">ASK / DOCUMENT / ESCALATE</text>
    </>
  );
}

function Checklist() {
  return (
    <>
      <Grid opacity={0.05} />
      <g transform="translate(144, 138)">
        {Array.from({ length: 12 }, (_, index) => {
          const x = (index % 3) * 108;
          const y = Math.floor(index / 3) * 96;
          const checked = [0, 1, 3, 4, 6, 8, 10].includes(index);
          return (
            <g key={index}>
              <rect x={x} y={y} width="28" height="28" className={checked ? "viz-solid" : "viz-hairline"} fill={checked ? "currentColor" : "none"} fillOpacity={checked ? 0.2 : 0} />
              {checked && <path d={`M${x + 6} ${y + 14}l6 6 12-16`} className="viz-solid" strokeWidth="2.4" />}
              <rect x={x + 40} y={y + 7} width="48" height="5" className="viz-bar-faint" />
              <rect x={x} y={y + 42} width="76" height="3" className="viz-bar-faint" opacity="0.5" />
            </g>
          );
        })}
      </g>
      <text x="300" y="548" textAnchor="middle" className="viz-label-small">DISCOVER / DESIGN / BUILD / OPERATE</text>
    </>
  );
}

function Horizon() {
  return (
    <>
      <Grid opacity={0.04} />
      <defs>
        <radialGradient id="horizonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="300" cy="300" r="220" fill="url(#horizonGlow)" className="pulse-soft" />
      <circle cx="300" cy="300" r="104" className="viz-solid" fill="currentColor" fillOpacity="0.18" />
      <path d="M48 352h504" className="viz-solid" strokeWidth="2" />
      <path d="M92 384h416 M146 416h308 M210 448h180" className="viz-hairline" />
      {Array.from({ length: 9 }, (_, index) => {
        const angle = 200 + index * 17.5;
        const [x1, y1] = polar(300, 300, 110, angle);
        const [x2, y2] = polar(300, 300, 230, angle);
        return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} className="viz-hairline" opacity="0.5" />;
      })}
      <text x="300" y="500" textAnchor="middle" className="viz-label">THE CHOICE AHEAD</text>
    </>
  );
}

function Archive() {
  return (
    <>
      <Grid opacity={0.04} />
      {[0, 1, 2, 3, 4].map((row) => (
        <g key={row} transform={`translate(104, ${142 + row * 68})`}>
          <path d="M0 0h392" className="viz-solid" opacity={0.9 - row * 0.12} />
          {Array.from({ length: 5 }, (_, index) => (
            <rect key={index} x={index * 78} y="8" width={index === row ? 62 : 50} height="42" className={index === row ? "viz-solid" : "viz-hairline"} fill={index === row ? "currentColor" : "none"} fillOpacity={index === row ? 0.12 : 0} />
          ))}
        </g>
      ))}
      <path d="M104 482h392" className="viz-hairline" />
      <text x="300" y="534" textAnchor="middle" className="viz-label-small">PRIMARY / PEER-REVIEWED / OFFICIAL</text>
    </>
  );
}

const VISUALS: Record<VisualKind, () => ReactNode> = {
  orbit: Orbit,
  threshold: Threshold,
  splitfield: Splitfield,
  layers: Layers,
  network: Network,
  compass: Compass,
  spiral: Spiral,
  principles: Principles,
  balance: Balance,
  path: Paths,
  equity: Equity,
  rights: Rights,
  codex: Codex,
  loop: Loop,
  datastream: Datastream,
  vault: Vault,
  consent: Consent,
  filter: Filter,
  panopticon: Panopticon,
  breach: Breach,
  casefile: Casefile,
  sorting: Sorting,
  biasloop: Biasloop,
  dataset: Dataset,
  facegrid: Facegrid,
  domains: Domains,
  glassbox: Glassbox,
  humanloop: Humanloop,
  risk: Risk,
  access: Access,
  inclusive: Inclusive,
  darkpattern: Darkpattern,
  attention: Attention,
  wellbeing: Wellbeing,
  autonomy: Autonomy,
  shield: Shield,
  safety: Safety,
  transparency: Transparency,
  accountability: Accountability,
  carbon: Carbon,
  supply: Supply,
  framework: Framework,
  generative: Generative,
  deepfake: Deepfake,
  control: Control,
  governance: Governance,
  engineer: Engineer,
  checklist: Checklist,
  horizon: Horizon,
  archive: Archive,
};

export function VisualGraphic({ spec }: { spec: VisualSpec }) {
  const Graphic = VISUALS[spec.kind] ?? Orbit;
  return (
    <svg className={`viz-svg viz-kind-${spec.kind}`} viewBox="0 0 600 600" role="presentation" focusable="false" aria-hidden="true">
      <Frame />
      <Graphic />
    </svg>
  );
}
