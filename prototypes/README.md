# Provas de conceito — não instalar como sistema

`rules.mjs` demonstra algumas funções matemáticas puras (Estamina, CA toque, dado brutal base, Forçar como elegibilidade, níveis de treino, bônus de Ataque Certeiro e arredondamento). Sem dependências e sem escrita de dados. Não representa regras completas, não calcula CA normal, ataques ou dano final, não aplica condições, não trata todos os casos-limite. Regras a auditar não foram preenchidas por analogia.

No terminal, a partir da raiz do kit: `node --test prototypes/rules.test.mjs`. Use Node LTS compatível. Os vetores em `tests/rule-vectors.json` descrevem as entradas e resultados. Os testes futuros não são executados.

`diagnostico-foundry.js`: opcionalmente copiar em macro Script de um mundo de teste. Apenas lê versão e presença de APIs, escreve um log no console e notificação local. Não é necessário criar campanha agora. Ainda não foi testada em instalação Foundry; o script passou por verificação sintática. Não execute em campanha real, e não cole logs contendo informações privadas.
