import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// Tokens extraídos do CSS público do Riff Theory.
const COLORS = {
  background: '#F7F8FA',
  surface: '#FFFFFF',
  surfaceMuted: '#F0F2F5',
  text: '#202124',
  muted: '#667085',
  subtle: '#6B7280',
  border: '#DDE2EA',
  borderStrong: '#CBD5E1',
  primary: '#1749E8',
  primaryHover: '#1238B7',
  primarySoft: '#EAF0FF',
  info: '#315CE8',
  infoText: '#2449C8',
  success: '#19845B',
  successSoft: '#EDF8F2',
  error: '#BD4338',
  errorSoft: '#FDE8E5',
  wood: '#8A5A3C',
  woodDark: '#6A3F27',
  fretLabel: '#1F4F8F',
  openNote: '#2F6FE0',
};

// Mapa de sincronia palavra a palavra (segundos no mp3 original). Sem texto da letra:
// o índice da linha/palavra corresponde a TEST_LYRICS no Composition.tsx (13 linhas).
// Linha 0 ("primeiro verso") é estimada com menor precisão.
type SyncLine = {chord: 'Am' | 'G' | 'C'; start: number; end: number; words: number[]; wordEnds: number[]};

// Ponto do mp3 em que o trecho de letra começa a tocar no vídeo.
const AUDIO_START = 69.5;
// Ajuste fino global (segundos). Positivo = destaque entra mais tarde.
const SYNC_NUDGE = 0;
// Último instante cantado do trecho.
const SYNC_END = 127.70;

const SYNC: SyncLine[] = [
  {chord: 'Am', start: 70.16, end: 75.00, words: [70.16, 70.56, 70.96, 72.16, 72.80, 73.84], wordEnds: [70.56, 70.96, 72.16, 72.80, 73.84, 75.00]},
  {chord: 'Am', start: 77.64, end: 80.45, words: [77.64, 78.56, 78.96, 79.26, 79.56], wordEnds: [78.56, 78.96, 79.26, 79.56, 80.45]},
  {chord: 'G', start: 80.56, end: 85.50, words: [80.56, 80.88, 81.04, 81.68, 82.96, 83.44, 83.68, 84.48], wordEnds: [80.88, 81.04, 81.68, 82.96, 83.44, 83.68, 84.48, 85.50]},
  {chord: 'Am', start: 85.96, end: 88.50, words: [85.96, 86.72, 87.02, 87.61], wordEnds: [86.72, 87.02, 87.61, 88.50]},
  {chord: 'G', start: 88.50, end: 92.50, words: [88.50, 88.80, 90.40, 90.66, 90.92], wordEnds: [88.80, 90.40, 90.66, 90.92, 92.50]},
  {chord: 'Am', start: 92.50, end: 96.15, words: [92.50, 92.73, 93.20, 93.44, 93.71, 94.24, 94.52, 95.08, 95.36, 95.62], wordEnds: [92.73, 93.20, 93.44, 93.71, 94.24, 94.52, 95.08, 95.36, 95.62, 96.15]},
  {chord: 'G', start: 96.20, end: 100.30, words: [96.20, 96.52, 96.88, 97.64, 97.84, 98.24, 98.56, 99.20, 99.52, 99.78], wordEnds: [96.52, 96.88, 97.64, 97.84, 98.24, 98.56, 99.20, 99.52, 99.78, 100.30]},
  {chord: 'Am', start: 100.40, end: 104.30, words: [100.40, 101.04, 102.96], wordEnds: [101.04, 102.96, 104.30]},
  {chord: 'G', start: 104.36, end: 107.60, words: [104.36, 105.32, 105.76], wordEnds: [105.32, 105.76, 107.60]},
  {chord: 'Am', start: 108.04, end: 112.00, words: [108.04, 108.52, 108.70, 108.88, 110.24, 110.88], wordEnds: [108.52, 108.70, 108.88, 110.24, 110.88, 112.00]},
  {chord: 'G', start: 112.08, end: 115.80, words: [112.08, 112.52, 113.99, 114.48], wordEnds: [112.52, 113.99, 114.48, 115.80]},
  {chord: 'Am', start: 116.00, end: 122.20, words: [116.00, 116.32, 116.76, 118.04, 118.44, 118.76, 120.32, 120.88, 121.12], wordEnds: [116.32, 116.76, 118.04, 118.44, 118.76, 120.32, 120.88, 121.12, 122.20]},
  {chord: 'G', start: 122.32, end: 127.70, words: [122.32, 122.68, 123.04, 124.45, 125.95], wordEnds: [122.68, 123.04, 124.45, 125.50, 127.70]},
];

// >>> COLE AQUI o seu array original, exatamente como estava no arquivo antigo:
// const TEST_LYRICS = [ {chord: 'Am' as ChordName, text: '...', startBeat: 0}, ... ];
// (os startBeat podem ficar, não são mais usados)
// Depois apague as 2 linhas de comentário e mantenha a linha abaixo.
const LYRICS: string[] = TEST_LYRICS.map((l) => l.text);

const sec = (seconds: number, fps: number) => Math.round(seconds * fps);
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// Ordem correta: corda 6 (Mi grave) até corda 1 (Mi agudo).
// null = X/muda; 0 = corda solta; número positivo = casa.
type ChordName = 'Am' | 'G' | 'C';
type ChordPosition = {fret: number | null; finger?: number};

const CHORDS: Record<ChordName, ChordPosition[]> = {
  Am: [
    {fret: null},
    {fret: 0},
    {fret: 2, finger: 2},
    {fret: 2, finger: 3},
    {fret: 1, finger: 1},
    {fret: 0},
  ],
  G: [
    {fret: 3, finger: 2},
    {fret: 2, finger: 1},
    {fret: 0},
    {fret: 0},
    {fret: 0},
    {fret: 3, finger: 3},
  ],
  C: [
    {fret: null},
    {fret: 3, finger: 3},
    {fret: 2, finger: 2},
    {fret: 0},
    {fret: 1, finger: 1},
    {fret: 0},
  ],
};

const SONG_MAP = [
  {name: 'Verso', progression: 'Am  |  G  |  Am  |  G'},
  {name: 'Refrão', progression: 'C  |  Am  |  G'},
];

function fadeIn(frame: number, start: number, duration = 12) {
  return interpolate(frame, [start, start + duration], [0, 1], clamp);
}

function slideUp(frame: number, start: number, distance = 28) {
  return interpolate(frame, [start, start + 14], [distance, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
}

function Header({progress}: {progress: number}) {
  return (
    <div style={{position: 'absolute', left: 56, right: 56, top: 48, zIndex: 10}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <div style={{width: 34, height: 34, borderRadius: 10, background: COLORS.primary, display: 'grid', placeItems: 'center', color: COLORS.surface, fontWeight: 900, fontSize: 18}}>RT</div>
          <div style={{fontFamily: 'Montserrat, Segoe UI, Arial, sans-serif', fontSize: 25, letterSpacing: -0.5, color: COLORS.text, fontWeight: 800}}>riff theory</div>
        </div>
        <div style={{fontSize: 20, color: COLORS.muted, fontWeight: 700}}>prática guiada</div>
      </div>
      <div style={{height: 7, marginTop: 22, borderRadius: 10, background: COLORS.border, overflow: 'hidden'}}>
        <div style={{height: '100%', width: `${progress * 100}%`, background: COLORS.primary, borderRadius: 10}} />
      </div>
    </div>
  );
}

function Pill({children, tone = 'blue'}: {children: React.ReactNode; tone?: 'blue' | 'gray' | 'green'}) {
  const palette = tone === 'green'
    ? {background: COLORS.successSoft, color: COLORS.success}
    : tone === 'gray'
      ? {background: COLORS.surfaceMuted, color: COLORS.muted}
      : {background: COLORS.primarySoft, color: COLORS.infoText};
  return <div style={{display: 'inline-flex', alignItems: 'center', padding: '10px 16px', borderRadius: 999, background: palette.background, color: palette.color, fontSize: 20, fontWeight: 800}}>{children}</div>;
}

function IntroScene() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const opacity = fadeIn(frame, 0);
  const scale = spring({frame, fps, config: {damping: 16, stiffness: 130}});
  return (
    <AbsoluteFill style={{opacity, justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 66}}>
      <Pill>MICROTUTORIAL</Pill>
      <div style={{fontFamily: 'Montserrat, Segoe UI, Arial, sans-serif', fontSize: 76, lineHeight: 1.03, fontWeight: 900, letterSpacing: -2, color: COLORS.text, transform: `scale(${0.9 + scale * 0.1})`, marginTop: 28}}>
        Pescador<br />de Ilusões
      </div>
      <div style={{marginTop: 36, color: COLORS.muted, fontSize: 28}}>A primeira troca, sem pular etapa.</div>
      <div style={{marginTop: 32, padding: '16px 24px', borderRadius: 14, background: COLORS.primary, color: COLORS.surface, fontSize: 27, fontWeight: 850}}>Am → G → Am · 60 BPM</div>
    </AbsoluteFill>
  );
}

function SetupScene() {
  const frame = useCurrentFrame();
  const opacity = fadeIn(frame, 0);
  return (
    <AbsoluteFill style={{opacity, alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 64}}>
      <Pill tone="gray">ANTES DE COMEÇAR</Pill>
      <div style={{fontFamily: 'Montserrat, Segoe UI, Arial, sans-serif', fontSize: 58, fontWeight: 900, color: COLORS.text, marginTop: 24}}>Capo na 1ª casa</div>
      <div style={{fontSize: 28, color: COLORS.muted, marginTop: 14}}>afinação padrão</div>
      <div style={{marginTop: 44, padding: 24, background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 22, boxShadow: '0 12px 30px #20212414'}}>
        <div style={{fontSize: 19, color: COLORS.muted, fontWeight: 800, marginBottom: 14}}>CORDAS · 6 → 1</div>
        <div style={{display: 'flex', gap: 10}}>
          {['E', 'A', 'D', 'G', 'B', 'E'].map((note, index) => (
            <div key={`${note}-${index}`} style={{width: 70, height: 70, borderRadius: 14, background: COLORS.primarySoft, color: COLORS.infoText, display: 'grid', placeItems: 'center', fontSize: 30, fontWeight: 900}}>{note}</div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
}

function ChordDiagram({chord, start}: {chord: ChordName; start: number}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const positions = CHORDS[chord];
  const opacity = fadeIn(frame, start);
  const offset = spring({frame: frame - start, fps, config: {damping: 18, stiffness: 150}});
  const translateY = interpolate(offset, [0, 1], [42, 0], clamp);
  const left = 150;
  const top = 146;
  const stringGap = 92;
  const fretGap = 78;
  const fretCount = 4;
  const boardWidth = stringGap * 5;
  const boardHeight = fretGap * fretCount;

  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 154, opacity, transform: `translateY(${translateY}px)`}}>
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18}}>
        <div style={{fontFamily: 'Montserrat, Segoe UI, Arial, sans-serif', fontSize: 72, lineHeight: 1, fontWeight: 900, color: COLORS.text}}>{chord}</div>
        <Pill>{chord === 'Am' ? 'LÁ MENOR' : chord === 'G' ? 'SOL MAIOR' : 'DÓ MAIOR'}</Pill>
      </div>
      <div style={{position: 'relative', width: 820, height: 610, margin: '28px auto 0', background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 24, boxShadow: '0 12px 30px #20212414'}}>
        <div style={{position: 'absolute', left: 50, top: 28, color: COLORS.muted, fontSize: 18, fontWeight: 700}}>cordas</div>
        <div style={{position: 'absolute', left: 50, bottom: 18, color: COLORS.muted, fontSize: 18, fontWeight: 700}}>casa</div>
        <svg width="820" height="610" viewBox="0 0 820 610">
          {Array.from({length: 6}).map((_, index) => {
            const x = left + index * stringGap;
            return <line key={`string-${index}`} x1={x} y1={top} x2={x} y2={top + boardHeight} stroke={COLORS.woodDark} strokeWidth={index < 3 ? 5 : 3} opacity="0.8" />;
          })}
          {Array.from({length: fretCount + 1}).map((_, index) => {
            const y = top + index * fretGap;
            return <line key={`fret-${index}`} x1={left} y1={y} x2={left + boardWidth} y2={y} stroke={index === 0 ? COLORS.woodDark : COLORS.borderStrong} strokeWidth={index === 0 ? 12 : 4} />;
          })}
          {Array.from({length: fretCount}).map((_, index) => (
            <text key={`fret-label-${index}`} x={left - 38} y={top + (index + 0.5) * fretGap + 8} textAnchor="middle" fill={COLORS.fretLabel} fontSize="20" fontWeight="800">{index + 1}</text>
          ))}
          {['E', 'A', 'D', 'G', 'B', 'E'].map((note, index) => (
            <text key={`string-label-${index}`} x={left + index * stringGap} y={top - 44} textAnchor="middle" fill={COLORS.fretLabel} fontSize="20" fontWeight="800">{note}</text>
          ))}
          {positions.map((position, stringIndex) => {
            const x = left + stringIndex * stringGap;
            if (position.fret === null) return <text key={`x-${stringIndex}`} x={x} y={top - 74} textAnchor="middle" fill={COLORS.error} fontSize="30" fontWeight="900">X</text>;
            if (position.fret === 0) return <circle key={`o-${stringIndex}`} cx={x} cy={top - 64} r="14" fill="none" stroke={COLORS.openNote} strokeWidth="4" />;
            const y = top + (position.fret - 0.5) * fretGap;
            return (
              <g key={`finger-${stringIndex}`}>
                <circle cx={x} cy={y} r="27" fill={COLORS.primary} />
                <text x={x} y={y + 8} textAnchor="middle" fill={COLORS.surface} fontSize="24" fontWeight="900">{position.finger}</text>
              </g>
            );
          })}
        </svg>
        <div style={{position: 'absolute', left: 54, right: 54, bottom: 18, display: 'flex', justifyContent: 'space-between', color: COLORS.muted, fontSize: 18, fontWeight: 700}}>
          <span>X = não toca</span><span>○ = corda solta</span><span>número = dedo</span>
        </div>
      </div>
    </div>
  );
}

function Meter({start, end}: {start: number; end: number}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const beatFrames = fps;
  const local = Math.max(0, frame - start);
  const beat = Math.floor(local / beatFrames) % 4;
  const pulse = interpolate(local % beatFrames, [0, 5, 16], [1.2, 1.04, 1], clamp);
  const opacity = interpolate(frame, [start, start + 8, end - 8, end], [0, 1, 1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 66, right: 66, bottom: 132, opacity}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{color: COLORS.muted, fontSize: 21, fontWeight: 800}}>60 BPM · TROCA NO 4º TEMPO</div>
        <div style={{display: 'flex', gap: 12}}>
          {[0, 1, 2, 3].map((value) => {
            const active = value === beat;
            return <div key={value} style={{width: 28, height: 28, borderRadius: '50%', background: active ? COLORS.primary : COLORS.border, transform: `scale(${active ? pulse : 1})`, boxShadow: active ? `0 0 0 8px ${COLORS.primarySoft}` : 'none'}} />;
          })}
        </div>
      </div>
    </div>
  );
}

function BeatPattern({start}: {start: number}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const stepFrames = Math.max(1, Math.round(fps / 2));
  const step = Math.floor(Math.max(0, frame - start) / stepFrames) % 8;
  const pattern = ['↓', '·', '↓', '↑', '·', '↑', '↓', '↑'];
  const opacity = fadeIn(frame, start);
  return (
    <div style={{opacity, marginTop: 28, padding: '18px 22px', background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 18, boxShadow: '0 10px 24px #20212414'}}>
      <div style={{fontSize: 18, color: COLORS.muted, fontWeight: 800, letterSpacing: 1}}>BATIDA DIDÁTICA · 78 BPM</div>
      <div style={{display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'center', marginTop: 12}}>
        {pattern.map((mark, index) => {
          const active = index === step && mark !== '·';
          return <div key={`${mark}-${index}`} style={{minWidth: 34, color: active ? COLORS.primary : mark === '·' ? COLORS.borderStrong : COLORS.text, fontSize: active ? 40 : 32, lineHeight: 1, fontWeight: 900, transform: active ? 'translateY(-4px)' : 'none'}}>{mark}</div>;
        })}
      </div>
      <div style={{textAlign: 'center', marginTop: 8, color: COLORS.muted, fontSize: 18, fontWeight: 700}}>↓ ↓↑ ↑↓↑</div>
    </div>
  );
}

function SongMapCard() {
  return (
    <div style={{marginTop: 32, width: 850, background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 20, padding: '22px 28px', boxShadow: '0 10px 24px #20212414'}}>
      <div style={{fontSize: 19, color: COLORS.muted, fontWeight: 800, letterSpacing: 1}}>MAPA DA MÚSICA · CAPO 1</div>
      {SONG_MAP.map((section) => (
        <div key={section.name} style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 16}}>
          <div style={{width: 112, color: COLORS.text, fontSize: 22, fontWeight: 900}}>{section.name}</div>
          <div style={{color: COLORS.primary, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 25, fontWeight: 900}}>{section.progression}</div>
        </div>
      ))}
      <div style={{marginTop: 16, color: COLORS.muted, fontSize: 17, fontWeight: 700}}>Use a batida acima e troque no início de cada acorde.</div>
    </div>
  );
}

function HookScene() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scale = spring({frame, fps, config: {damping: 15, stiffness: 140}});
  return <AbsoluteFill style={{opacity: fadeIn(frame, 0), justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 50}}>
    <Pill>VOCÊ TRAVA AQUI?</Pill>
    <div style={{fontFamily: 'Montserrat, Segoe UI, Arial, sans-serif', fontSize: 59, lineHeight: 1.05, fontWeight: 900, color: COLORS.text, marginTop: 24, transform: `scale(${0.92 + scale * 0.08})`}}>Se a troca<br /><span style={{color: COLORS.primary}}>Am → G</span> trava,<br />a música não sai.</div>
    <div style={{marginTop: 24, color: COLORS.muted, fontSize: 25}}>Pescador de Ilusões · 78 BPM</div>
  </AbsoluteFill>;
}

function ContextScene() {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{opacity: fadeIn(frame, 0), justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 66}}>
    <Pill>CONTEXTO</Pill>
    <div style={{fontFamily: 'Montserrat, Segoe UI, Arial, sans-serif', fontSize: 70, lineHeight: 1.04, fontWeight: 900, color: COLORS.text, marginTop: 24}}>Pescador<br />de Ilusões</div>
    <div style={{marginTop: 22, color: COLORS.muted, fontSize: 27}}>O Rappa · versão com capo</div>
    <div style={{display: 'flex', gap: 14, marginTop: 34}}><Pill tone="gray">CAPO 1ª CASA</Pill><Pill tone="gray">AFINAÇÃO PADRÃO</Pill></div>
    <div style={{marginTop: 34, padding: '15px 24px', borderRadius: 14, background: COLORS.primary, color: COLORS.surface, fontSize: 27, fontWeight: 850}}>78 BPM</div>
  </AbsoluteFill>;
}

function ChordsScene() {
  const frame = useCurrentFrame();
  const names: ChordName[] = ['Am', 'G', 'C'];
  const labels = {Am: 'X 0 2 2 1 0', G: '3 2 0 0 0 3', C: 'X 3 2 0 1 0'};
  return <AbsoluteFill style={{opacity: fadeIn(frame, 0), justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 50}}>
    <Pill>ACORDES</Pill>
    <div style={{fontFamily: 'Montserrat, Segoe UI, Arial, sans-serif', fontSize: 52, fontWeight: 900, color: COLORS.text, marginTop: 22}}>formas usadas na versão</div>
    <div style={{display: 'flex', gap: 18, marginTop: 38}}>{names.map((name) => <div key={name} style={{width: 250, padding: '24px 14px', borderRadius: 20, background: COLORS.surface, border: `1px solid ${COLORS.border}`, boxShadow: '0 10px 24px #20212414'}}><div style={{fontFamily: 'Montserrat, Segoe UI, Arial, sans-serif', fontSize: 58, color: COLORS.primary, fontWeight: 900}}>{name}</div><div style={{marginTop: 14, color: COLORS.muted, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 20, fontWeight: 800}}>{labels[name]}</div><div style={{marginTop: 10, color: COLORS.subtle, fontSize: 17}}>6 → 1</div></div>)}</div>
    <div style={{marginTop: 32, color: COLORS.muted, fontSize: 21, fontWeight: 700}}>X = não toca · 0 = corda solta</div>
  </AbsoluteFill>;
}

function BeatScene({start}: {start: number}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const beat = Math.floor(Math.max(0, frame - start) / Math.max(1, Math.round((60 / 78) * fps)));
  const chord: ChordName = ['Am', 'G', 'Am'][Math.floor(beat / 4) % 3];
  return <AbsoluteFill style={{opacity: fadeIn(frame, start), justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
    <Pill>BATIDA</Pill>
    <div style={{marginTop: 22, fontFamily: 'Montserrat, Segoe UI, Arial, sans-serif', fontSize: 54, fontWeight: 900, color: COLORS.primary}}>{chord}</div>
    <div style={{fontFamily: 'Montserrat, Segoe UI, Arial, sans-serif', fontSize: 58, fontWeight: 900, color: COLORS.text, marginTop: 24}}>↓ ↓↑ ↑↓↑</div>
    <div style={{marginTop: 18, fontSize: 26, color: COLORS.muted}}>compasso {Math.floor(beat / 4) % 3 + 1} de 3 · 78 BPM</div>
    <BeatPattern start={start} />
  </AbsoluteFill>;
}

function CycleScene({start}: {start: number}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const beat = Math.floor(Math.max(0, frame - start) / Math.max(1, Math.round((60 / 78) * fps)));
  const verse: ChordName[] = ['Am', 'G', 'Am', 'G'];
  const chorus: ChordName[] = ['C', 'Am', 'G'];
  const isChorus = beat >= 8;
  const chords = isChorus ? chorus : verse;
  const activeIndex = Math.floor((beat % (isChorus ? 12 : 16)) / 4) % chords.length;
  return <AbsoluteFill style={{opacity: fadeIn(frame, 0), justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 50}}>
    <Pill>CICLO DE ACORDES</Pill>
    <div style={{marginTop: 26, display: 'flex', gap: 14}}>{chords.map((chord, index) => <div key={`${chord}-${index}`} style={{minWidth: 158, padding: '22px 12px', borderRadius: 18, background: index === activeIndex ? COLORS.primary : COLORS.surface, color: index === activeIndex ? COLORS.surface : COLORS.text, border: `1px solid ${COLORS.border}`, fontSize: 42, fontWeight: 900, boxShadow: '0 10px 24px #20212414'}}>{chord}</div>)}</div>
    <div style={{marginTop: 28, color: COLORS.muted, fontSize: 25, fontWeight: 700}}>{isChorus ? 'refrão · C → Am → G' : 'verso · Am → G → Am → G'}</div>
    <BeatPattern start={0} />
  </AbsoluteFill>;
}

// Letra sincronizada com o áudio real (tempos em syncMap.ts, texto em lyrics.ts).
function LyricsScene({start}: {start: number}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const localFrame = Math.max(0, frame - start);
  // tempo real dentro do mp3
  const t = AUDIO_START + localFrame / fps - SYNC_NUDGE;

  let activeIndex = 0;
  SYNC.forEach((line, i) => {
    if (t >= line.start - 0.12) activeIndex = i;
  });

  // rolagem suave: desliza em ~0,45 s a cada troca de linha
  const sinceLine = t - (SYNC[activeIndex].start - 0.12);
  const ease = interpolate(sinceLine, [0, 0.45], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const scrollFrom = Math.max(0, activeIndex - 2) * 112;
  const scrollTo = Math.max(0, activeIndex - 1) * 112;
  const scrollY = scrollFrom + (scrollTo - scrollFrom) * ease;

  return <AbsoluteFill style={{opacity: fadeIn(frame, start), padding: '150px 48px 68px', display: 'flex', flexDirection: 'column'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}><Pill>PESCADOR DE ILUSÕES · CIFRA</Pill><div style={{color: COLORS.muted, fontSize: 20, fontWeight: 800}}>sincronizado com o áudio</div></div>
    <div style={{marginTop: 18, color: COLORS.subtle, fontSize: 18, fontWeight: 700}}>Os acordes ficam acima da linha e o atual é destacado.</div>
    <div style={{position: 'relative', flex: 1, minHeight: 0, marginTop: 26, overflow: 'hidden', borderRadius: 22, background: COLORS.surface, border: `1px solid ${COLORS.border}`, boxShadow: '0 10px 24px #20212414'}}>
      <div style={{transform: `translateY(${-scrollY}px)`, padding: '38px 42px 80px'}}>{SYNC.map((sync, index) => {
        const active = index === activeIndex;
        const words = (LYRICS[index] ?? '').split(' ');
        // palavra atual: a última cujo início já passou; apaga depois do fim da linha
        let spokenWord = -1;
        if (active && t <= sync.end + 0.3) {
          sync.words.forEach((ws, w) => {
            if (t >= ws) spokenWord = w;
          });
        }
        return <div key={`${sync.chord}-${index}`} style={{height: 112, display: 'block', opacity: active ? 1 : 0.42, transform: active ? 'scale(1.02)' : 'scale(1)', transformOrigin: 'left center'}}>
          <div style={{color: active ? COLORS.primary : COLORS.infoText, fontSize: 24, fontWeight: 900, marginBottom: 8}}>{sync.chord}</div>
          <div style={{fontSize: active ? 30 : 27, color: COLORS.text, fontWeight: active ? 850 : 650}}>{words.map((word, wordIndex) => <span key={`${word}-${wordIndex}`} style={{color: wordIndex === spokenWord ? COLORS.primary : COLORS.text, background: wordIndex === spokenWord ? COLORS.primarySoft : 'transparent', borderRadius: 5, padding: '2px 3px', marginRight: 5}}>{word}</span>)}</div>
        </div>;
      })}</div>
    </div>
  </AbsoluteFill>;
}

function LoopScene() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const beatFrames = fps;
  const step = Math.floor(frame / (beatFrames * 4));
  const sequence: ChordName[] = ['Am', 'G', 'Am'];
  const chord = sequence[step % sequence.length];
  const transition = step * beatFrames * 4;
  const progress = (frame % (beatFrames * 12)) / (beatFrames * 12);
  return (
    <AbsoluteFill>
      <ChordDiagram chord={chord} start={0} />
      <Meter start={0} end={fps * 5} />
      <div style={{position: 'absolute', left: 66, right: 66, bottom: 76, height: 8, background: COLORS.border, borderRadius: 8}}>
        <div style={{width: `${progress * 100}%`, height: '100%', background: COLORS.primary, borderRadius: 8}} />
      </div>
      <div style={{position: 'absolute', top: 142, right: 66, color: COLORS.muted, fontSize: 19, fontWeight: 800}}>LOOP Am → G → Am · {transition / fps / 4 + 1}</div>
    </AbsoluteFill>
  );
}

function CorrectionScene() {
  const frame = useCurrentFrame();
  const opacity = fadeIn(frame, 0);
  return (
    <AbsoluteFill style={{opacity, justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 54}}>
      <div style={{fontFamily: 'Montserrat, Segoe UI, Arial, sans-serif', fontSize: 42, fontWeight: 900, color: COLORS.text, marginBottom: 34}}>A troca embolou?</div>
      <div style={{display: 'flex', gap: 22}}>
        <div style={{width: 390, padding: 28, borderRadius: 22, background: COLORS.errorSoft, border: `1px solid #E9B8B2`}}>
          <div style={{color: COLORS.error, fontSize: 22, fontWeight: 900}}>EVITE</div>
          <div style={{fontSize: 48, color: COLORS.text, fontWeight: 900, marginTop: 12}}>CORRER</div>
          <div style={{fontSize: 58, color: COLORS.error, fontWeight: 900, marginTop: 6}}>×</div>
        </div>
        <div style={{width: 390, padding: 28, borderRadius: 22, background: COLORS.successSoft, border: `1px solid #B8DDCB`}}>
          <div style={{color: COLORS.success, fontSize: 22, fontWeight: 900}}>FAÇA</div>
          <div style={{fontSize: 48, color: COLORS.text, fontWeight: 900, marginTop: 12}}>60 BPM</div>
          <div style={{fontSize: 58, color: COLORS.success, fontWeight: 900, marginTop: 6}}>✓</div>
        </div>
      </div>
      <div style={{marginTop: 34, color: COLORS.muted, fontSize: 27, fontWeight: 700}}>limpeza antes de velocidade</div>
      <BeatPattern start={0} />
    </AbsoluteFill>
  );
}

function CtaScene() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const opacity = fadeIn(frame, 0);
  const scale = spring({frame, fps, config: {damping: 15, stiffness: 120}});
  return (
    <AbsoluteFill style={{opacity, justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 60}}>
      <Pill>PRÓXIMO PASSO</Pill>
      <div style={{fontFamily: 'Montserrat, Segoe UI, Arial, sans-serif', fontSize: 58, color: COLORS.text, fontWeight: 900, marginTop: 24, transform: `scale(${0.9 + scale * 0.1})`}}>Cifra verificada</div>
      <SongMapCard />
      <div style={{marginTop: 24, fontSize: 28, color: COLORS.text, fontWeight: 800}}>Segue o Riff Theory</div>
      <div style={{marginTop: 10, fontSize: 22, color: COLORS.muted}}>pratique a troca e continue a aula no próximo vídeo</div>
      <div style={{marginTop: 42, padding: '16px 26px', borderRadius: 14, background: COLORS.primary, color: COLORS.surface, fontSize: 25, fontWeight: 900}}>SALVA · PRATICA · SEGUE</div>
    </AbsoluteFill>
  );
}

export const StoryLoopVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const chordsStart = sec(2, fps);
  const beatStart = sec(7, fps);
  const cycleStart = sec(12.5, fps);
  const lyricsStart = sec(14.5, fps);
  const progress = interpolate(frame, [0, durationInFrames], [0, 1], clamp);

  return (
    <AbsoluteFill style={{background: COLORS.background, color: COLORS.text, fontFamily: 'Montserrat, Segoe UI, Arial, sans-serif', overflow: 'hidden'}}>
      <Header progress={progress} />
      {frame < chordsStart && <HookScene />}
      {frame >= chordsStart && frame < beatStart && <ChordsScene />}
      {frame >= beatStart && frame < cycleStart && <BeatScene start={beatStart} />}
      {frame >= cycleStart && frame < lyricsStart && <CycleScene start={cycleStart} />}
      {frame >= lyricsStart && <LyricsScene start={lyricsStart} />}
      <Sequence from={lyricsStart}>
        <Audio src={staticFile('pescador.mp3')} startFrom={Math.round(AUDIO_START * fps)} />
      </Sequence>
    </AbsoluteFill>
  );
};