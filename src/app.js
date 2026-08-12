import React, { useState, useEffect } from 'react';
import './App.css';
import QuestionScreen from './components/QuestionScreen';
import ResultScreen from './components/ResultScreen';
import questionsData from './data/questions';
import { PROGRESS_KEY, HISTORY_KEY, readJSON, writeJSON, removeKey } from './storage';

const TOTAL = questionsData.length;
export const TYPES = ['D', 'I', 'C', 'A'];

/* A resposta de cada bloco é guardada pelo índice do bloco, não somada num
   contador. Contador corrente não tem como ser desfeito: voltar e responder
   de novo somava duas vezes e enviesava o resultado em silêncio. */
export function tally(list) {
  return list.reduce(
    (acc, type) => {
      if (TYPES.indexOf(type) !== -1) acc[type] += 1;
      return acc;
    },
    { D: 0, I: 0, C: 0, A: 0 }
  );
}

const emptyAnswers = () => new Array(TOTAL).fill(null);

/* Só aceita de volta o que ainda faz sentido para esta versão do banco de
   itens: tipo válido, índice dentro do intervalo, tamanho certo. */
function loadProgress() {
  const saved = readJSON(PROGRESS_KEY, null);
  if (!saved || !Array.isArray(saved.answers)) return null;

  const answers = emptyAnswers();
  saved.answers.slice(0, TOTAL).forEach((type, i) => {
    if (TYPES.indexOf(type) !== -1) answers[i] = type;
  });

  const answered = answers.filter(Boolean).length;
  if (answered === 0) return null;

  const at = Number(saved.currentQuestion);
  return {
    answers,
    currentQuestion: Number.isInteger(at) ? Math.min(Math.max(at, 0), TOTAL - 1) : 0,
    done: saved.done === true && answered === TOTAL,
  };
}

function App() {
  const [saved] = useState(loadProgress);
  const [answers, setAnswers] = useState(() => (saved ? saved.answers : emptyAnswers()));
  const [currentQuestion, setCurrentQuestion] = useState(() => (saved ? saved.currentQuestion : 0));
  const [appState, setAppState] = useState(() => {
    if (!saved) return 'intro';
    return saved.done ? 'result' : 'resume';
  });

  const answeredCount = answers.filter(Boolean).length;

  useEffect(() => {
    if (appState !== 'test') return;
    writeJSON(PROGRESS_KEY, { answers, currentQuestion, done: false });
  }, [appState, answers, currentQuestion]);

  const finish = (list) => {
    setAppState('processing');
    window.setTimeout(() => {
      const counts = tally(list);
      const history = readJSON(HISTORY_KEY, []);
      writeJSON(
        HISTORY_KEY,
        (Array.isArray(history) ? history : []).concat([{ date: new Date().toISOString(), counts }]).slice(-10)
      );
      writeJSON(PROGRESS_KEY, { answers: list, currentQuestion: TOTAL - 1, done: true });
      setAppState('result');
    }, 1800);
  };

  const handleAnswer = (type) => {
    const next = answers.slice();
    next[currentQuestion] = type;
    setAnswers(next);

    if (currentQuestion < TOTAL - 1) setCurrentQuestion(currentQuestion + 1);
    else finish(next);
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) setCurrentQuestion(currentQuestion - 1);
  };

  const start = () => {
    setAnswers(emptyAnswers());
    setCurrentQuestion(0);
    removeKey(PROGRESS_KEY);
    setAppState('test');
  };

  const resume = () => setAppState('test');

  const reset = () => {
    setAnswers(emptyAnswers());
    setCurrentQuestion(0);
    removeKey(PROGRESS_KEY);
    setAppState('intro');
  };

  if (appState === 'result') {
    return <ResultScreen counts={tally(answers)} onReset={reset} />;
  }

  if (appState === 'processing') {
    return (
      <main className="app-shell">
        <div className="processing anim-fade-in">
          <h1 className="processing__title">Somando suas escolhas</h1>
          <p className="processing__sub" role="status">
            Nada é coletado. O cálculo acontece no seu aparelho.
          </p>
          <div className="processing__dots" aria-hidden="true">
            <div className="processing__dot" style={{ animationDelay: '0s' }} />
            <div className="processing__dot" style={{ animationDelay: '0.2s' }} />
            <div className="processing__dot" style={{ animationDelay: '0.4s' }} />
          </div>
        </div>
      </main>
    );
  }

  if (appState === 'test') {
    return (
      <QuestionScreen
        question={questionsData[currentQuestion]}
        selected={answers[currentQuestion]}
        onAnswer={handleAnswer}
        onPrevious={handlePrevious}
        questionNumber={currentQuestion + 1}
        totalQuestions={TOTAL}
      />
    );
  }

  if (appState === 'resume') {
    return (
      <main className="app-shell">
        <div className="intro anim-fade-up">
          <div className="intro__inner">
            <span className="intro__logo">DICA</span>
            <h1 className="intro__title">Você parou na questão {currentQuestion + 1}</h1>
            <p className="intro__desc">
              Suas {answeredCount} respostas continuam guardadas neste aparelho.
              Dá para seguir de onde parou ou recomeçar do zero.
            </p>
            <div className="rs-actions">
              <button className="btn-primary" onClick={resume}>Continuar</button>
              <button className="btn-secondary" onClick={start}>Começar de novo</button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <div className="intro anim-fade-up">
        <div className="intro__inner">
          <span className="intro__logo">DICA</span>
          <h1 className="intro__title">Descubra seu perfil comportamental</h1>
          <p className="intro__desc">
            Responda com honestidade. Não há respostas certas ou erradas: cada escolha
            revela um traço genuíno da sua forma de agir no mundo. É uma autoavaliação
            do seu momento, e você pode refazer quantas vezes quiser.
          </p>
          <button className="btn-primary" onClick={start}>
            Iniciar Avaliação
          </button>
          <p className="intro__meta">
            {TOTAL} questões · ~5 minutos · não coletamos nenhuma informação
          </p>
        </div>
      </div>
    </main>
  );
}

export default App;
