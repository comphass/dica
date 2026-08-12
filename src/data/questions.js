/*
 * Banco de itens DICA, 24 blocos de escolha forçada.
 * Os itens são substantivos, não adjetivos: substantivo abstrato não flexiona
 * em gênero, então cada bloco lê igual para qualquer pessoa que responda.
 * A ordem dos blocos e o mapeamento de tipo vêm do material impresso de origem.
 */
const questionsData = [
    [
      { text: "Energia", type: "D" },
      { text: "Expressividade", type: "I" },
      { text: "Cuidado", type: "C" },
      { text: "Autocontrole", type: "A" }
    ],
    [
      { text: "Pioneirismo", type: "D" },
      { text: "Empolgação", type: "I" },
      { text: "Exatidão", type: "C" },
      { text: "Satisfação", type: "A" }
    ],
    [
      { text: "Audácia", type: "D" },
      { text: "Animação", type: "I" },
      { text: "Precisão", type: "C" },
      { text: "Disposição", type: "A" }
    ],
    [
      { text: "Argumentação", type: "D" },
      { text: "Imprevisibilidade", type: "I" },
      { text: "Ceticismo", type: "C" },
      { text: "Indecisão", type: "A" }
    ],
    [
      { text: "Ousadia", type: "D" },
      { text: "Extroversão", type: "I" },
      { text: "Respeito", type: "C" },
      { text: "Paciência", type: "A" }
    ],
    [
      { text: "Autoconfiança", type: "D" },
      { text: "Persuasão", type: "I" },
      { text: "Lógica", type: "C" },
      { text: "Comando", type: "A" }
    ],
    [
      { text: "Decisão", type: "D" },
      { text: "Festividade", type: "I" },
      { text: "Prudência", type: "C" },
      { text: "Moderação", type: "A" }
    ],
    [
      { text: "Afirmação", type: "D" },
      { text: "Estima", type: "I" },
      { text: "Perfeccionismo", type: "C" },
      { text: "Generosidade", type: "A" }
    ],
    [
      { text: "Inflexibilidade", type: "D" },
      { text: "Vivacidade", type: "I" },
      { text: "Modéstia", type: "C" },
      { text: "Serenidade", type: "A" }
    ],
    [
      { text: "Persistência", type: "D" },
      { text: "Adaptabilidade", type: "I" },
      { text: "Sistemática", type: "C" },
      { text: "Amabilidade", type: "A" }
    ],
    [
      { text: "Determinação", type: "D" },
      { text: "Comunicabilidade", type: "I" },
      { text: "Submissão", type: "C" },
      { text: "Prestatividade", type: "A" }
    ],
    [
      { text: "Obstinação", type: "D" },
      { text: "Humor", type: "I" },
      { text: "Observação", type: "C" },
      { text: "Cordialidade", type: "A" }
    ],
    [
      { text: "Aventura", type: "D" },
      { text: "Encanto", type: "I" },
      { text: "Disciplina", type: "C" },
      { text: "Intenção", type: "A" }
    ],
    [
      { text: "Agressividade", type: "D" },
      { text: "Atratividade", type: "I" },
      { text: "Influência", type: "C" },
      { text: "Constância", type: "A" }
    ],
    [
      { text: "Determinação", type: "D" },
      { text: "Idealismo", type: "I" },
      { text: "Análise", type: "C" },
      { text: "Compreensão", type: "A" }
    ],
    [
      { text: "Controle", type: "D" },
      { text: "Impulsividade", type: "I" },
      { text: "Crítica", type: "C" },
      { text: "Lentidão", type: "A" }
    ],
    [
      { text: "Personalidade forte", type: "D" },
      { text: "Vigor", type: "I" },
      { text: "Competitividade", type: "C" },
      { text: "Descontração", type: "A" }
    ],
    [
      { text: "Independência", type: "D" },
      { text: "Influência", type: "I" },
      { text: "Método", type: "C" },
      { text: "Gentileza", type: "A" }
    ],
    [
      { text: "Franqueza", type: "D" },
      { text: "Popularidade", type: "I" },
      { text: "Idealismo", type: "C" },
      { text: "Simpatia", type: "A" }
    ],
    [
      { text: "Impaciência", type: "D" },
      { text: "Emotividade", type: "I" },
      { text: "Seriedade", type: "C" },
      { text: "Procrastinação", type: "A" }
    ],
    [
      { text: "Competitividade", type: "D" },
      { text: "Espontaneidade", type: "I" },
      { text: "Aprendizado", type: "C" },
      { text: "Lealdade", type: "A" }
    ],
    [
      { text: "Coragem", type: "D" },
      { text: "Convencimento", type: "I" },
      { text: "Autossacrifício", type: "C" },
      { text: "Atenção", type: "A" }
    ],
    [
      { text: "Empreendedorismo", type: "D" },
      { text: "Volubilidade", type: "I" },
      { text: "Calma", type: "C" },
      { text: "Dependência", type: "A" }
    ],
    [
      { text: "Direção", type: "D" },
      { text: "Estímulo", type: "I" },
      { text: "Convenção", type: "C" },
      { text: "Tolerância", type: "A" }
    ]
  ];

  export default questionsData;
