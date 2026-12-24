# RELATÓRIO FINAL — revisão total do D&D Concept (0.87.2 → 0.87.5)

> 23/12/2026 · Foundry 14.371 · branch `codex/fase-1` · **nada foi enviado ao GitHub nem publicado.** Os commits são locais.

## 1. Resposta curta
- O sistema está **bom no núcleo** (ataque, dano, carga, magia de área, efeito de magia, poção, duração, permissões básicas): tudo que testei no Foundry real deu o número certo.
- A revisão achou **1 furo de segurança real** (jogador adulterar o dano), **6 erros de regra/dado** e **muitas lacunas de automação**. Os 7 problemas comprovados foram **corrigidos e instalados (0.87.3 a 0.87.5)**.
- **Ainda não está pronto para publicar**: faltam as decisões da seção 6 e a correção/decisão dos achados P1 abertos (seção 4). Os testes como Mestre **e** Jogador cobrem só uma parte dos casos escritos (seção 2).

## 2. O que foi provado no Foundry real (Mestre e Jogador em duas abas)
| Teste | Resultado |
|---|---|
| Carga por Força 1 a 26, quatro pesos cada (104 casos) | **104/104 certos** (condição «Carga Média/Pesada» sozinha) |
| Ataque do Jogador (d20 15 + BBA 2 + For 3 = 20) e dano (d8 4 + For 3 = 7) aplicado pelo Mestre | **certo**, PV 60→53 |
| Alvo Imenso: ataque e dano | **certo** depois da correção (antes falhava) |
| Bola de Fogo (CD 17, 6 m, 2 alvos, Reflexos, 7d6, metade) | **tudo certo**: 28 e 14 de dano, PV 60→32 e 60→46 |
| Escudo Arcano: CA 12→16, some em 1 min | **certo** (e a magia pessoal agora funciona sem marcar alvo) |
| Poção de Cura II: 2d6+2, quantidade 3→2→1 | **certo** |
| Jogador tenta alterar/criar/apagar o que não é dele | **bloqueado** pelo Foundry |
| Jogador adultera o dado do dano antes do Mestre aplicar | **era possível** (11 em vez de 5); **agora o Mestre recusa** e não deixa aplicar duas vezes |
| Varreduras de 4.278 itens: imagens (0 faltando) e textos (0 link quebrado) | **ok** |
Dados dos testes foram todos apagados (`ZZ-*`, mensagens, tokens). O relógio do mundo avançou ~100 s no teste de duração.

## 2b. Varredura completa item a item (0.87.6)
Todas as armas (89), armaduras e escudos (88), magias (948 lançadas), itens com efeito automático (1.223), 42 classes e 205 itens com uso foram executados no Foundry real. Resultado e limites: [23](23-varredura-completa-item-a-item.md). Crítico/erro crítico: [21](21-roteiro-critico-e-erro-critico.md).

## 3. Corrigido (todas com `npm run check` verde: 1.090 testes)
| Versão | Correção |
|---|---|
| 0.87.3 | Carga com Força 27+ = ×13 / ×19 (sua decisão); **selo contra dano adulterado**; escape de HTML na Ficha do Grupo |
| 0.87.4 | Dano contra alvo **Imenso**; magia por varinha/pergaminho/item **sem** modificador do atributo (LJ p.386); Explosões **+1d10 por multiplicador** de crítico; «constructo» escrito certo em 5 itens (código, patch e mundo) |
| 0.87.5 | Magia **pessoal** sem área/ataque/teste mira o conjurador sozinha |
| 0.87.6 | Escudo limita a Destreza; Hibernar usa o valor de Constituição |

## 4. Achados abertos mais graves (lista completa: [ACHADOS](ACHADOS.md) e os arquivos 01–19)
1. **Dados de classe do OCR**: Reflexos do Senhor da Guerra e do Xamã acima do livro; pool de chi do Monge incompleto (só nível 10+). Falta conferir a página do livro (não consegui abrir o PDF por tamanho) e aplicar patch no mundo.
2. **Magias**: Raio Polar, Relâmpago e outras sem dado principal ou sem área; RM não é pedida por padrão; **falhar na concentração não encerra a magia**; ~107 magias com duração por nível/especial não expiram sozinhas; ~25 com botão de salvaguarda sem ter.
3. **Itens**: limite de 4 regras por arma descarta efeitos em silêncio; Sagrada sem a etiqueta «mal»; Escudo Grande não limita a Destreza; durabilidade mágica não calculada; 10 propriedades de arma e ~15 de armadura continuam manuais.
4. **Combate**: dano por tamanho de Enorme+ (tabela p.343), economia de ações não imposta, «perde o turno» só avisa, penalidade de alcance e ataque de oportunidade só avisam.
5. **Segurança**: eventos secretos do calendário legíveis pelo jogador; CA/PV do alvo em dados da mensagem pública; pedidos de partilha e de ajuste de objeto sem selo.
6. **Interface**: sem foco visível por teclado em HUD/grupo/chat; ~106 textos abaixo de 12 px; descrições pesadas no Navegar (~6 MB só nas magias).
7. **Desempenho**: ficha redesenha a cada item criado; carimbo automático varre 4.278 itens a cada login do Mestre.

## 5. Propriedades manuais de arma/armadura (pedido seu)
Avaliei uma por uma em [06](06-itens-e-aprimoramentos.md) (seções 2.4–2.5), com o ponto exato do código. Resumo: **cabem no sistema com esforço médio** Defensora, Energia Brilhante, Espectral, Estrondosa, Velocidade, Agravante, Disruptora e Vorpal (armas) e Fortificação, Cura Canalizada, Absorção Cinética, Cegante, Toque Espectral, Deflexão de Flechas, Empurrão (armadura); **esforço pequeno**: Alpha (mas o livro diz «pelo menos 18 m», ambíguo), Boa Confiança, Selvagem, Brisas (queda suave); **ficam em texto** (grande ou interpretativo): Armazenar Magia, Dançarina, Animado, Camuflagem, Devolução, Reflexão. Só a Explosão foi corrigida nesta rodada; o resto fica para o próximo ciclo.

## 6. Decisões que dependem de você
Lista numerada em [DECISOES-PENDENTES](DECISOES-PENDENTES.md): 15 dúvidas de regra do livro (bônus morais, dano maciço, limite de morte, descanso, concentração, circunstância na CA, Mochila Extra-planar…), 5 de segurança/desenho e 4 de publicação.

## 7. Checklist «pronto para publicar no GitHub» (nada feito, por sua ordem)
Detalhes em [20](20-instalacao-e-github.md): conteúdo do mundo para outro PC (G-02), licença do código e das imagens (G-04), `system.json` com URL/manifest/download e descrição nova (G-03), tirar PNGs pesados da raiz (G-05), tirar caminhos pessoais dos docs (G-06), zip de release e instalação limpa em outra pasta (G-08/09), README público (G-10).

## 8. Sugestões
- Corrigir antes de publicar: dados de classe (Senhor da Guerra, Xamã, Monge) e concentração das magias.
- Próximo ciclo de automação: Energia Brilhante, Velocidade e Vorpal (números fechados no livro).
- Rodar de novo a bateria de números (harness `scripts/revisao-harness.js`) a cada versão.
