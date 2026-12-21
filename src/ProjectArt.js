import React, { useEffect, useRef } from 'react';
import { SIZE, addSpeckle, makeScene } from './speckle';

// One drawing per project, showing what the project does. Colours come from the
// active theme. Everything is drawn on a 640 x 300 canvas.
const c = (name) => `var(--${name})`;

const Box = ({ x, y, w, h, color = 'line', fill = 'panel', dashed, r = 5 }) => (
  <rect
    x={x} y={y} width={w} height={h} rx={r}
    style={{ fill: fill === 'none' ? 'none' : c(fill), stroke: c(color), strokeWidth: 2, strokeDasharray: dashed && '8 7' }}
  />
);
const Text = ({ x, y, children, color = 'text', size = 18, anchor = 'start', bold }) => (
  <text x={x} y={y} textAnchor={anchor} style={{ fill: c(color), fontSize: size, fontWeight: bold ? 700 : 400 }}>{children}</text>
);
const Node = ({ x, y, w, label, color = 'line', h = 46 }) => (
  <>
    <Box x={x} y={y} w={w} h={h} color={color} />
    <Text x={x + w / 2} y={y + h / 2 + 6} anchor="middle">{label}</Text>
  </>
);
const Line = ({ d, color = 'muted', width = 2.5, arrow, dashed }) => (
  <path
    d={d}
    markerEnd={arrow ? 'url(#art-arrow)' : undefined}
    style={{ fill: 'none', stroke: c(color), strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round', strokeDasharray: dashed && '7 7' }}
  />
);
const Dot = ({ x, y, r = 8, color = 'accent' }) => <circle cx={x} cy={y} r={r} style={{ fill: c(color) }} />;
const Bar = ({ x, y, w, color = 'line', h = 8 }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} style={{ fill: c(color) }} />;

// Lines of pretend source code.
const Code = ({ x, y, rows }) => rows.map((parts, i) => {
  let at = x;
  return parts.map(([w, color], j) => {
    const bar = <Bar key={`${i}-${j}`} x={at} y={y + i * 20} w={w} color={color} />;
    at += w + 8;
    return bar;
  });
});

const drawings = {
  monarch: ['Monarch: an editor with a file tree, a diff and a feed of agents, running in a Docker sandbox', () => (
    <>
      <Box x={24} y={22} w={592} h={214} />
      <Line d="M150 22V236M428 22V236" color="line" />
      <Code x={42} y={46} rows={[[[70, 'blue']], [[54, 'muted']], [[62, 'muted']], [[76, 'accent']], [[48, 'muted']], [[66, 'blue']], [[52, 'muted']]]} />
      <Code x={170} y={46} rows={[[[44, 'purple'], [90, 'text']], [[30, 'blue'], [120, 'muted']]]} />
      <Text x={168} y={109} color="red">-</Text><Bar x={186} y={99} w={150} color="red" />
      <Text x={168} y={131} color="green">+</Text><Bar x={186} y={121} w={204} color="green" />
      <Text x={168} y={153} color="green">+</Text><Bar x={186} y={143} w={120} color="green" />
      <Code x={170} y={172} rows={[[[60, 'purple'], [100, 'muted']], [[36, 'text']]]} />
      {['orchestrator', 'classifier', 'guardrails'].map((t, i) => (
        <g key={t}><Dot x={452} y={56 + i * 40} r={6} color="green" /><Text x={470} y={62 + i * 40}>{t}</Text></g>
      ))}
      <Dot x={452} y={176} r={6} color="yellow" /><Text x={470} y={182} color="yellow">developer</Text>
      <Text x={24} y={272} color="muted">docker sandbox</Text>
      <Text x={616} y={272} color="muted" anchor="end">1 CPU, 1 GB RAM, 100 PIDs</Text>
    </>
  )],
  'jr-arch': ['jr-arch: a terminal where guardrails allow a commit and block a force push', () => (
    <>
      <Box x={60} y={24} w={520} h={252} />
      <Text x={88} y={66} size={21} bold><tspan style={{ fill: c('blue') }}>$ </tspan>npx jr-arch</Text>
      {[['pass', 'secret-scan', 'green'], ['pass', 'scope-fence', 'green'], ['pass', 'build-gate', 'green'], ['stop', 'no-force-push', 'red']].map(([v, t, col], i) => (
        <g key={t}><Text x={88} y={112 + i * 34} color={col} size={20} bold>{v}</Text><Text x={160} y={112 + i * 34} size={20}>{t}</Text></g>
      ))}
      <Text x={88} y={254} color="muted">branch jr-arch/session, ready to review</Text>
    </>
  )],
  reposandbox: ['RepoSandbox: an orchestrator sends edits to junior, senior or architect agents', () => (
    <>
      <Node x={24} y={127} w={120} label="request" />
      <Node x={204} y={127} w={150} label="orchestrator" color="accent" />
      <Line d="M144 150H196" arrow />
      <Line d="M354 150C390 150 380 63 410 63M354 150H410M354 150C390 150 380 237 410 237" arrow />
      {[['junior', 'one file', 40, 'green'], ['senior', 'many files', 127, 'yellow'], ['architect', 'whole system', 214, 'red']].map(([a, b, y, col]) => (
        <g key={a}><Box x={420} y={y - 6} w={196} h={58} color={col} /><Text x={436} y={y + 18} bold color={col}>{a}</Text><Text x={436} y={y + 40} color="muted" size={16}>{b}</Text></g>
      ))}
    </>
  )],
  'vox-build': ['Vox Build: a spoken request becomes a website', () => (
    <>
      {[26, 58, 96, 50, 128, 82, 146, 64, 108, 40, 74, 24].map((h, i) => (
        <rect key={i} x={32 + i * 18} y={128 - h / 2} width={9} height={h} rx={4.5} style={{ fill: c(i % 3 ? 'accent' : 'cyan') }} />
      ))}
      <Text x={32} y={242} size={17}>&quot;make the header green&quot;</Text>
      <Line d="M272 128H326" arrow />
      <Box x={346} y={30} w={270} h={240} />
      <rect x={347} y={31} width={268} height={42} style={{ fill: c('green') }} />
      <Bar x={364} y={96} w={170} color="text" h={14} /><Bar x={364} y={124} w={120} color="muted" />
      <Box x={364} y={156} w={70} h={92} color="blue" fill="bg" /><Box x={446} y={156} w={70} h={92} color="purple" fill="bg" /><Box x={528} y={156} w={70} h={92} color="orange" fill="bg" />
    </>
  )],
  afterburn: ['Afterburn: a graph of past incidents with one causal chain leading to a pull request', () => {
    const n = [[60, 70], [150, 150], [70, 230], [220, 50], [260, 220], [330, 130], [400, 50], [420, 235], [480, 150]];
    return (
      <>
        {[[0, 1], [2, 1], [0, 3], [3, 5], [4, 7], [2, 4], [5, 6], [6, 8], [7, 8], [3, 6]].map(([a, b]) => (
          <Line key={`${a}${b}`} d={`M${n[a]}L${n[b]}`} color="line" />
        ))}
        <Line d={`M${n[1]}L${n[4]}L${n[5]}L${n[8]}H524`} color="red" width={4} />
        {n.map(([x, y], i) => <Dot key={i} x={x} y={y} r={[1, 4, 5, 8].includes(i) ? 13 : 9} color={[1, 4, 5, 8].includes(i) ? 'red' : 'muted'} />)}
        <Box x={528} y={120} w={88} h={60} color="yellow" /><Text x={572} y={157} anchor="middle" bold color="yellow">PR</Text>
        <Text x={24} y={284} color="muted" size={17}>post-mortems</Text><Text x={616} y={214} color="yellow" anchor="end" size={17}>seen before</Text>
      </>
    );
  }],
  gitbot: ['GitBot: a review comment on a pull request diff', () => (
    <>
      <Box x={40} y={24} w={560} h={252} />
      <Code x={96} y={50} rows={[[[60, 'purple'], [150, 'muted']]]} />
      <rect x={42} y={70} width={556} height={30} style={{ fill: c('red'), opacity: 0.16 }} /><Text x={60} y={92} color="red">-</Text><Bar x={96} y={81} w={230} color="red" />
      <rect x={42} y={100} width={556} height={30} style={{ fill: c('green'), opacity: 0.16 }} /><Text x={60} y={122} color="green">+</Text><Bar x={96} y={111} w={310} color="green" />
      <Box x={96} y={150} w={480} h={106} color="yellow" fill="bg" />
      <Text x={116} y={182} color="yellow" bold>Request changes</Text>
      <Text x={116} y={210} size={17}>severity: high</Text>
      <Bar x={116} y={228} w={330} color="muted" />
    </>
  )],
  ragbot: ['RAGBOT: a PDF is split into chunks, and the matching chunks support an answer', () => (
    <>
      <Box x={28} y={60} w={120} h={160} /><Text x={88} y={96} anchor="middle" bold color="red">PDF</Text>
      <Code x={48} y={118} rows={[[[80, 'muted']], [[64, 'muted']], [[76, 'muted']], [[50, 'muted']]]} />
      <Line d="M160 140H204" arrow />
      {Array.from({ length: 20 }, (_, i) => {
        const hit = [6, 9, 13].includes(i);
        return <Box key={i} x={222 + (i % 4) * 38} y={48 + Math.floor(i / 4) * 38} w={28} h={28} color={hit ? 'accent' : 'line'} fill={hit ? 'accent' : 'panel'} />;
      })}
      <Line d="M384 140H424" arrow />
      <Box x={444} y={74} w={172} h={132} color="accent" />
      <Code x={464} y={98} rows={[[[130, 'text']], [[108, 'text']], [[122, 'text']], [[70, 'accent']]]} />
      <Text x={88} y={256} anchor="middle" color="muted">upload</Text><Text x={292} y={266} anchor="middle" color="muted">retrieve</Text><Text x={530} y={256} anchor="middle" color="muted">answer</Text>
    </>
  )],
  crawl2md: ['crawl2md: linked web pages become a Markdown file', () => (
    <>
      <Line d="M120 78V120M120 120H56V154M120 120V154M120 120H184V154M184 200V226" color="muted" />
      <Box x={72} y={32} w={96} h={48} color="blue" /><Text x={120} y={62} anchor="middle" size={17}>&lt;html&gt;</Text>
      {[24, 92, 160].map((x) => <Box key={x} x={x} y={156} w={56} h={44} color="blue" />)}
      <Box x={156} y={228} w={56} h={44} color="blue" />
      <Line d="M250 150H316" arrow />
      <Box x={344} y={26} w={256} h={248} color="orange" />
      <Text x={368} y={66} color="orange" bold size={22}># Page</Text><Code x={368} y={84} rows={[[[190, 'muted']], [[150, 'muted']]]} />
      <Text x={368} y={152} color="orange" bold size={20}>## Section</Text>
      {[0, 1, 2].map((i) => <g key={i}><Text x={368} y={184 + i * 26} color="orange">-</Text><Bar x={388} y={174 + i * 26} w={[150, 110, 134][i]} color="text" /></g>)}
    </>
  )],
  'sandbox-engine-cli': ['sandbox-engine-cli: a project is detected, its imports read, and it runs in an isolated environment', () => (
    <>
      <Box x={28} y={76} w={170} h={148} /><Text x={46} y={108} color="purple" size={17}>import flask</Text><Text x={46} y={138} color="purple" size={17}>import numpy</Text>
      <Code x={46} y={162} rows={[[[110, 'muted']], [[80, 'muted']]]} />
      <Line d="M210 150H262" arrow />
      <Box x={284} y={36} w={332} h={228} color="orange" fill="none" dashed />
      <Text x={304} y={68} color="orange">isolated venv</Text>
      <Node x={304} y={90} w={136} label="flask" /><Node x={458} y={90} w={136} label="numpy" />
      <Box x={304} y={158} w={290} h={82} color="green" /><Dot x={328} y={186} r={6} color="green" /><Text x={344} y={192}>running</Text><Text x={322} y={222} color="muted" size={17}>localhost:5000</Text>
    </>
  )],
  'blog-automation': ['Blog automation: research, keywords and writing fan out to forty sites', () => (
    <>
      {[['research', 34], ['keywords', 104], ['write', 174]].map(([t, y], i) => (
        <g key={t}><Node x={28} y={y} w={140} label={t} color="accent" />{i < 2 && <Line d={`M98 ${y + 46}V${y + 62}`} arrow />}</g>
      ))}
      <Line d="M168 197H214" arrow />
      <Node x={232} y={174} w={116} label="publish" color="green" />
      {Array.from({ length: 40 }, (_, i) => {
        const x = 438 + (i % 5) * 40;
        const y = 34 + Math.floor(i / 5) * 32;
        return (
          <g key={i}>
            {i % 5 === 0 && <Line d={`M348 197C400 197 390 ${y} 424 ${y}`} color="line" />}
            <Dot x={x} y={y} r={8} color={['blue', 'purple', 'green', 'cyan', 'orange'][(i * 3 + Math.floor(i / 5)) % 5]} />
          </g>
        );
      })}
      <Text x={518} y={288} anchor="middle" color="muted">40+ sites</Text>
    </>
  )],
  'object-sorting': ['Object sorting: electronic parts on a conveyor, each found and labelled', () => (
    <>
      <Box x={24} y={196} w={592} h={26} fill="line" />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={54 + i * 48} cy={236} r={11} style={{ fill: 'none', stroke: c('muted'), strokeWidth: 3 }} />)}
      <Line d="M58 166H92M148 166H182" color="muted" width={4} /><Box x={92} y={150} w={56} h={32} color="orange" fill="orange" /><Line d="M106 150V182M120 150V182M134 150V182" color="bg" width={4} />
      <Box x={296} y={112} w={48} h={62} color="blue" fill="blue" /><Line d="M308 174V194M332 174V194" color="muted" width={4} />
      <path d="M486 160V134a24 24 0 0 1 48 0V160Z" style={{ fill: c('red') }} /><Line d="M480 162H540M500 162V194M520 162V194" color="muted" width={4} />
      {[[46, 134, 148, 60, 'resistor', 'orange'], [276, 98, 88, 98, 'capacitor', 'blue'], [462, 98, 96, 98, 'LED', 'red']].map(([x, y, w, h, t, col]) => (
        <g key={t}><Box x={x} y={y} w={w} h={h} color={col} fill="none" dashed r={0} /><Text x={x} y={y - 12} color={col}>{t}</Text></g>
      ))}
      <Text x={616} y={284} anchor="end" color="muted">SSD MobileNet on ESP32</Text>
    </>
  )],
  'ontology-kg': ['Knowledge graph: documents become a graph of named entities', () => (
    <>
      {['PDF', 'DOCX', 'TXT'].map((t, i) => <Node key={t} x={28} y={44 + i * 76} w={96} h={56} label={t} color="purple" />)}
      <Line d="M140 148H200" arrow />
      <Line d="M400 148L280 68M400 148L292 236M400 148L540 82M400 148L530 236M540 82L530 236" color="muted" />
      {[[400, 148, 48, 'person', 'accent'], [280, 68, 40, 'place', 'blue'], [292, 236, 40, 'event', 'orange'], [546, 82, 44, 'group', 'purple'], [534, 236, 40, 'date', 'cyan']].map(([x, y, r, t, col]) => (
        <g key={t}><circle cx={x} cy={y} r={r} style={{ fill: c('panel'), stroke: c(col), strokeWidth: 3 }} /><Text x={x} y={y + 6} anchor="middle" size={17}>{t}</Text></g>
      ))}
    </>
  )],
  chayachitra: ['ChayaChitra: noise turns into a picture over four steps', () => {
    const palette = ['blue', 'yellow', 'green', 'purple', 'red', 'cyan', 'orange'];
    const target = (x, y) => {
      if ((x - 7) ** 2 + (y - 2) ** 2 < 2.4) return 'yellow';
      if (y > 7 || y > 4 + Math.abs(x - 3)) return 'green';
      return y > 4 + Math.abs(x - 7) * 0.9 ? 'purple' : 'blue';
    };
    return (
      <>
        <Text x={28} y={50} size={19}>&quot;mountains at sunrise&quot;</Text>
        {[1, 0.6, 0.25, 0].map((noise, t) => (
          <g key={noise}>
            {Array.from({ length: 100 }, (_, i) => {
              const x = i % 10;
              const y = Math.floor(i / 10);
              const roll = ((i * 7919 + t * 104729 + ((i * i * 31) % 977)) % 100) / 100;
              const color = roll < noise ? palette[(i * 13 + ((i * i) % 11) + t) % 7] : target(x, y);
              return <rect key={i} x={28 + t * 150 + x * 13.4} y={84 + y * 13.4} width={13.8} height={13.8} style={{ fill: c(color) }} />;
            })}
          </g>
        ))}
        <Line d="M28 256H600" color="muted" arrow />
      </>
    );
  }],
  asl: ['ASL detection: hand landmarks joined into a skeleton, read as the letter L', () => {
    const f = [
      [[210, 262], [160, 226], [122, 196], [84, 172], [48, 152]],
      [[210, 262], [178, 158], [174, 108], [172, 68], [170, 32]],
      [[210, 262], [214, 154], [218, 124], [216, 150], [212, 176]],
      [[210, 262], [246, 160], [252, 134], [248, 158], [242, 182]],
      [[210, 262], [274, 172], [282, 150], [276, 170], [270, 190]],
    ];
    return (
      <>
        <Line d="M178 158L214 154L246 160L274 172" color="muted" width={4} />
        {f.map((p, i) => <Line key={i} d={`M${p.join('L')}`} color={['orange', 'green', 'blue', 'purple', 'cyan'][i]} width={5} />)}
        {f.flat().map(([x, y], i) => <Dot key={i} x={x} y={y} r={6} color="text" />)}
        <Line d="M330 150H392" arrow />
        <Box x={424} y={62} w={176} h={176} color="accent" /><Text x={512} y={190} anchor="middle" size={116} bold color="accent">L</Text>
      </>
    );
  }],
  piezo: ['Piezo power: pressure on a tile becomes pulses, is rectified and charges a battery', () => (
    <>
      <Line d="M92 34V92" color="text" width={5} arrow />
      <Box x={28} y={124} w={128} h={22} color="yellow" fill="yellow" /><Box x={28} y={152} w={128} h={14} fill="line" />
      <Text x={92} y={212} anchor="middle">footstep</Text>
      <Line d="M184 145C196 85 208 85 220 145S244 205 256 145S280 85 292 145" color="yellow" width={4} /><Text x={238} y={236} anchor="middle" color="muted">AC pulse</Text>
      <Line d="M322 116L322 174L370 145ZM372 116V174" color="orange" width={4} /><Text x={346} y={212} anchor="middle">rectifier</Text>
      <Line d="M392 145H440" arrow />
      <Box x={466} y={94} w={134} h={102} color="green" /><rect x={601} y={128} width={11} height={34} style={{ fill: c('green') }} />
      {[0, 1, 2].map((i) => <rect key={i} x={480 + i * 37} y={108} width={28} height={74} style={{ fill: c('green'), opacity: 0.45 + i * 0.27 }} />)}
      <Text x={533} y={236} anchor="middle" color="muted">stored</Text>
    </>
  )],
};

// The SAR images are computed from a made-up scene, not taken from project output.
const FIELDS = [[96, 124, 60], [142, 160, 84], [70, 104, 62], [170, 156, 98], [116, 140, 70]];

function optical(v) {
  if (v < 30) return [38, 84, 128];
  if (v === 205) return [196, 188, 172];
  if (v === 240) return [214, 120, 92];
  return FIELDS[Math.floor(v) % FIELDS.length];
}

const grey = (v) => [v, v, v];

const tiles = {
  sartoeo: {
    label: 'SAR to EO: a grainy grey radar tile beside the same fields in colour. Drawn from a synthetic scene.',
    names: ['radar (SAR)', 'optical (EO)'],
    make: (scene) => [Array.from(addSpeckle(scene, 3, 4), grey), Array.from(scene, optical)],
  },
  'sar-speckle': {
    label: 'Speckle simulation: a clean scene, then the same scene with light and heavy speckle',
    names: ['clean', '8 looks', '1 look'],
    make: (scene) => [scene, addSpeckle(scene, 8, 2), addSpeckle(scene, 1, 3)].map((t) => Array.from(t, grey)),
  },
};

function TileArt({ art }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvases = ref.current.querySelectorAll('canvas');
    if (!canvases[0].getContext('2d')) return;
    art.make(makeScene()).forEach((pixels, n) => {
      const ctx = canvases[n].getContext('2d');
      const image = ctx.createImageData(SIZE, SIZE);
      pixels.forEach((rgb, i) => image.data.set([...rgb, 255], i * 4));
      ctx.putImageData(image, 0, 0);
    });
  }, [art]);
  return (
    <div className="project-art project-tiles" role="img" aria-label={art.label} ref={ref}>
      {art.names.map((name) => (
        <div key={name}>
          <canvas width={SIZE} height={SIZE} />
          <p>{name}</p>
        </div>
      ))}
    </div>
  );
}

function ProjectArt({ id }) {
  if (tiles[id]) return <TileArt art={tiles[id]} />;
  if (!drawings[id]) return null;
  const [label, Draw] = drawings[id];
  return (
    <svg className="project-art" viewBox="0 0 640 300" role="img" aria-label={label}>
      <defs>
        <marker id="art-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M1 1L8 5L1 9" style={{ fill: 'none', stroke: c('muted'), strokeWidth: 2 }} />
        </marker>
      </defs>
      <Draw />
    </svg>
  );
}

export const hasArt = (id) => Boolean(tiles[id] || drawings[id]);
export default ProjectArt;
