import React, { useState, useEffect, useRef } from 'react';

const BLOCK_SIZE = 6;

function QuestionScreen({
  question,
  selected,
  onAnswer,
  onPrevious,
  questionNumber,
  totalQuestions,
}) {
  const [choice, setChoice] = useState(selected);
  const headingRef = useRef(null);
  const pointerRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => {
    setChoice(selected);
    if (headingRef.current) headingRef.current.focus();
    document.title = `Questão ${questionNumber} de ${totalQuestions} · DICA`;
    return () => window.clearTimeout(timerRef.current);
  }, [questionNumber, selected, totalQuestions]);

  /* Avanço automático só no toque e no clique. No teclado, as setas trocam a
     seleção do grupo de radio a cada tecla: avançar sozinho tiraria a pessoa
     da tela antes de ela terminar de ler as quatro opções. */
  const select = (type) => {
    setChoice(type);
    if (!pointerRef.current) return;
    pointerRef.current = false;
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => onAnswer(type), 380);
  };

  const block = Math.ceil(questionNumber / BLOCK_SIZE);
  const blocks = Math.ceil(totalQuestions / BLOCK_SIZE);
  const progress = questionNumber / totalQuestions;
  const isLast = questionNumber === totalQuestions;

  return (
    <main className="app-shell">
      <header className="qs-header anim-fade-in">
        <span className="logo-mark">DICA</span>
        <span className="qs-step">
          Bloco {block} de {blocks}
          <span className="sr-only">, </span>
          <span aria-hidden="true"> · </span>
          {questionNumber} / {totalQuestions}
        </span>
      </header>

      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={questionNumber}
        aria-valuemin={1}
        aria-valuemax={totalQuestions}
        aria-label="Progresso do questionário"
      >
        <div className="progress-fill" style={{ transform: `scaleX(${progress})` }} />
      </div>

      <div key={questionNumber} className="anim-fade-up" style={{ flex: 1 }}>
        <h1 className="qs-question" ref={headingRef} tabIndex={-1}>
          Escolha o que melhor descreve você
        </h1>
        <p className="qs-question-sub">
          Não há resposta certa. Vá pela primeira reação.
        </p>

        <fieldset className="option-list">
          <legend className="sr-only">
            Questão {questionNumber} de {totalQuestions}
          </legend>

          {question.map((opt) => {
            const isSelected = choice === opt.type;
            return (
              <label
                key={opt.type}
                className={`option-card${isSelected ? ' is-selected' : ''}`}
                onPointerDown={() => { pointerRef.current = true; }}
              >
                <input
                  type="radio"
                  name={`questao-${questionNumber}`}
                  value={opt.type}
                  checked={isSelected}
                  onChange={() => select(opt.type)}
                />
                <span className="option-badge" aria-hidden="true" />
                <span>{opt.text}</span>
              </label>
            );
          })}
        </fieldset>
      </div>

      <div className="qs-footer anim-fade-in">
        <button
          className="btn-ghost"
          onClick={onPrevious}
          style={{
            visibility: questionNumber > 1 ? 'visible' : 'hidden',
          }}
        >
          ← Questão anterior
        </button>

        <button
          className="btn-inline"
          onClick={() => choice && onAnswer(choice)}
          disabled={!choice}
        >
          {isLast ? 'Ver resultado' : 'Continuar'}
        </button>
      </div>
    </main>
  );
}

export default QuestionScreen;
