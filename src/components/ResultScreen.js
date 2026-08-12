import React, { useState, useEffect, useRef } from 'react';
import { createResultPdf } from '../pdf';

const ORDER = ['D', 'I', 'A', 'C'];

/* Os quatro eixos do DICA. Rótulos e descrições usam substantivos e verbos,
   nunca adjetivos que concordem com quem lê, para que o relatório sirva a
   qualquer pessoa sem flexão de gênero. */
/* Os quatro eixos vêm do material impresso: Dominador, Intenso, Controlador e
   Amoroso. Ficam no substantivo porque as quatro formas originais flexionam em
   gênero; o que a pessoa tende a ser é dito na linha de apoio, em verbo, que
   não flexiona.
   As cores derivam do ciano de marca #1fb1c9 da Edificando, escurecidas até
   passarem de 3:1 sobre o fundo, mínimo do WCAG para elemento gráfico. */
const DICA_META = {
  D: { label: 'Domínio',      color: '#0f7382' },
  I: { label: 'Intensidade',  color: '#b0701a' },
  A: { label: 'Amor',         color: '#47804f' },
  C: { label: 'Controle',     color: '#3b5c8a' },
};

/* Descrição curta e observável. Sem parágrafo de perfil, sem conselho e sem
   pergunta de introspecção: aquilo lia como horóscopo e afirmava sobre a
   pessoa mais do que 24 escolhas permitem afirmar. */
const PROFILES = {
  D: {
    title: 'Domínio',
    subtitle: 'Você tende a assumir o comando.',
    traits: ['Decide rápido', 'Vai direto ao ponto', 'Assume a frente quando ninguém assume'],
  },
  I: {
    title: 'Intensidade',
    subtitle: 'Você tende a sentir e reagir com força.',
    traits: ['Fala com energia', 'Se envolve rápido com as pessoas', 'Mostra o que sente'],
  },
  A: {
    title: 'Amor',
    subtitle: 'Você tende a acolher.',
    traits: ['Escuta até o fim', 'Evita o conflito desnecessário', 'Cuida de quem está por perto'],
  },
  C: {
    title: 'Controle',
    subtitle: 'Você tende a organizar e conferir.',
    traits: ['Confere antes de seguir', 'Trabalha por método', 'Prefere dado a palpite'],
  },
};

/* Arredonda para inteiros que somam exatamente 100. Arredondar cada eixo de
   forma independente produzia totais de 99 ou 101 na legenda. */
function percentages(counts) {
  const total = ORDER.reduce((sum, key) => sum + counts[key], 0);
  if (!total) return ORDER.map(() => 0);

  const raw = ORDER.map((key) => (counts[key] / total) * 100);
  const out = raw.map(Math.floor);
  const missing = 100 - out.reduce((a, b) => a + b, 0);
  const byRemainder = raw
    .map((value, i) => i)
    .sort((a, b) => (raw[b] - Math.floor(raw[b])) - (raw[a] - Math.floor(raw[a])));

  for (let i = 0; i < missing; i += 1) out[byRemainder[i % byRemainder.length]] += 1;
  return out;
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Radar chart ──────────────────────────────────────── */
function RadarChart({ values, description }) {
  const SIZE = 340, CX = SIZE / 2, CY = SIZE / 2, R = 110;
  const rings = [0.25, 0.5, 0.75, 1];
  /* axes: D=top, I=right, A=bottom, C=left */
  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

  const [t, setT] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    /* requestAnimationFrame não roda em aba oculta: sem esta guarda o gráfico
       fica com os quatro vértices colapsados no centro para quem trocou de
       app durante a tela de cálculo e voltou depois. */
    if (document.hidden || prefersReducedMotion()) {
      setT(1);
      return undefined;
    }

    let start = null;
    const dur = 1100;
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const tick = (ts) => {
      if (start === null) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      setT(ease(p));
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  /* A escala é relativa ao eixo mais alto, não a 100. Num instrumento de
     escolha forçada com quatro eixos, o máximo real gira em torno de 50%:
     numa grade de 0 a 100 todo mundo via um polígono minúsculo. */
  const peak = Math.max(...values, 1);

  const pt = (val, ai) => {
    const r = R * (val / peak) * t;
    return [CX + r * Math.cos(angles[ai]), CY + r * Math.sin(angles[ai])];
  };

  const labelOffset = R + 32;
  const labelPos = (ai) => [
    CX + labelOffset * Math.cos(angles[ai]),
    CY + labelOffset * Math.sin(angles[ai]),
  ];
  const textAnchor = (ai) => (ai === 1 ? 'start' : ai === 3 ? 'end' : 'middle');

  const triangles = ORDER.map((key, i) => {
    const next = (i + 1) % ORDER.length;
    const [x1, y1] = pt(values[i], i);
    const [x2, y2] = pt(values[next], next);
    return { key, color: DICA_META[key].color, pts: `${CX},${CY} ${x1},${y1} ${x2},${y2}` };
  });

  const edges = ORDER.map((key, i) => {
    const next = (i + 1) % ORDER.length;
    const [x1, y1] = pt(values[i], i);
    const [x2, y2] = pt(values[next], next);
    return { key, color: DICA_META[key].color, x1, y1, x2, y2 };
  });

  return (
    <svg
      className="radar-svg"
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={description}
    >
      <title>{description}</title>

      {/* Grid rings */}
      {rings.map((ring) => {
        const pts = angles
          .map((a) => [CX + R * ring * Math.cos(a), CY + R * ring * Math.sin(a)].join(','))
          .join(' ');
        return (
          <polygon
            key={ring}
            points={pts}
            fill="none"
            stroke="var(--border)"
            strokeWidth={ring === 1 ? 1.5 : 0.75}
          />
        );
      })}

      {/* Axis lines */}
      {angles.map((a, i) => (
        <line
          key={i}
          x1={CX} y1={CY}
          x2={CX + R * Math.cos(a)} y2={CY + R * Math.sin(a)}
          stroke="var(--border)"
          strokeWidth="0.75"
        />
      ))}

      {triangles.map(({ key, color, pts }) => (
        <polygon key={key} points={pts} fill={color} fillOpacity="0.18" stroke="none" />
      ))}

      {edges.map(({ key, color, x1, y1, x2, y2 }) => (
        <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="2" strokeLinecap="round" />
      ))}

      {values.map((v, i) => {
        const [vx, vy] = pt(v, i);
        return <circle key={ORDER[i]} cx={vx} cy={vy} r="4" fill={DICA_META[ORDER[i]].color} />;
      })}

      {ORDER.map((key, i) => {
        const [lx, ly] = labelPos(i);
        return (
          <text
            key={key}
            x={lx} y={ly}
            textAnchor={textAnchor(i)}
            dy="0.35em"
            fontSize="12"
            fontWeight="500"
            fill="var(--muted)"
            fontFamily="var(--font-body)"
          >
            {DICA_META[key].label}
          </text>
        );
      })}
    </svg>
  );
}

/* ── Main component ──────────────────────────────────── */
function ResultScreen({ counts, onReset }) {
  const values = percentages(counts);
  const peak = Math.max(...values);
  const dominants = ORDER.filter((key, i) => values[i] === peak);
  const profile = PROFILES[dominants[0]];
  const isTie = dominants.length > 1;
  const reportRef = useRef(null);

  useEffect(() => {
    document.title = `Seu perfil: ${isTie ? 'combinado' : profile.title} · DICA`;
  }, [isTie, profile.title]);

  const chartDescription = ORDER.map(
    (key, i) => `${DICA_META[key].label} ${values[i]}%`
  ).join(', ');

  const [shareState, setShareState] = useState('idle');

  const downloadPdf = (pdf) => {
    const url = URL.createObjectURL(pdf);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'meu-perfil-dica.pdf';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setShareState('baixado');
  };

  const share = async () => {
    try {
      const report = reportRef.current;
      report.classList.add('pdf-capture');
      let pdf;
      try {
        pdf = await createResultPdf(report);
      } finally {
        report.classList.remove('pdf-capture');
      }
      const file = typeof File === 'function'
        ? new File([pdf], 'meu-perfil-dica.pdf', { type: 'application/pdf' })
        : null;

      if (navigator.share && file) {
        const canShareFiles = typeof navigator.canShare !== 'function'
          || navigator.canShare({ files: [file] });
        if (!canShareFiles) {
          downloadPdf(pdf);
          return;
        }

      try {
          await navigator.share({ title: 'Meu perfil DICA', files: [file] });
          setShareState('compartilhado');
          return;
        } catch (err) {
          /* cancelar a folha de compartilhamento não é erro: não baixa nada */
          if (err && err.name === 'AbortError') return;
        }
      }

      downloadPdf(pdf);
    } catch (err) {
      setShareState('erro');
    }
  };

  const shareLabel =
    shareState === 'compartilhado' ? 'PDF compartilhado'
      : shareState === 'baixado' ? 'PDF baixado'
        : shareState === 'erro' ? 'Não foi possível gerar o PDF'
          : 'Compartilhar PDF';

  return (
    <main ref={reportRef} className="app-shell">
      <header className="rs-header anim-fade-in">
        <span className="logo-mark">DICA</span>
        <button className="btn-ghost" onClick={onReset}>Refazer avaliação</button>
      </header>

      <div className="report-card anim-slide-up">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
          <h1 className="report-card__title" style={{ margin: 0 }}>
            {isTie ? 'Perfil combinado' : profile.title}
          </h1>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {dominants.map((key) => (
              <span key={key} style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: '2.75rem', height: '2.75rem', borderRadius: '50%',
                background: DICA_META[key].color, color: '#fff',
                fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1.35rem',
                flexShrink: 0, letterSpacing: '-0.01em',
              }}>{key}</span>
            ))}
          </div>
        </div>

        <p className="report-card__subtitle">
          {isTie
            ? dominants.map((k) => DICA_META[k].label).join(' · ')
            : profile.subtitle}
        </p>
        <p className="rs-date">É como você se vê hoje.</p>

        <div className="report-card__body">
          <div>
            {isTie ? (
              /* Empate concatenava as descrições num parágrafo que se
                 contradizia. Cada eixo dominante fica no seu próprio bloco. */
              dominants.map((key) => (
                <section className="rs-list rs-combined" key={key}>
                  <h2>{PROFILES[key].title}</h2>
                  <p className="report-card__subtitle">{PROFILES[key].subtitle}</p>
                  <ul>
                    {PROFILES[key].traits.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </section>
              ))
            ) : (
              <section className="rs-list">
                <h2>Como isso costuma aparecer</h2>
                <ul>
                  {profile.traits.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </section>
            )}
          </div>

          <div>
            <hr className="report-card__divider" />
            <p className="report-card__section-label">Mapa Comportamental DICA</p>

            <div className="radar-wrap">
              <RadarChart values={values} description={`Mapa DICA: ${chartDescription}`} />
            </div>
            <p className="radar-caption">
              A grade é relativa ao seu eixo mais alto, não a 100%.
            </p>

            <div className="disc-legend">
              {ORDER.map((key, i) => (
                <div className="disc-legend-row" key={key}>
                  <span className="disc-legend-dot" style={{ background: DICA_META[key].color }} />
                  <span className="disc-legend-label">{DICA_META[key].label}</span>
                  <span className="disc-legend-val">{values[i]}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      <div className="rs-actions anim-slide-up" style={{ animationDelay: '0.25s' }}>
        <button className="btn-primary" onClick={share}>
          {shareLabel}
        </button>
        <button className="btn-secondary" onClick={() => window.print()}>
          Imprimir resumo
        </button>
        <button className="btn-secondary" onClick={onReset}>Voltar ao Início</button>
      </div>
    </main>
  );
}

export default ResultScreen;
