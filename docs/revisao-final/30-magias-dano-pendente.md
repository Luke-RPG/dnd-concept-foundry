# Magias com dano no livro e sem dano nos dados (0.87.12)

Método: o texto de cada magia nos 4 livros de magia (extraído com pdftotext) foi comparado com os dados do mundo. Das 142 magias com dano nos dados, 134 batem; Juízo Final e dois tipos foram corrigidos. Das 806 sem dano nos dados, 16 tinham dano simples no livro e foram preenchidas; as abaixo têm vários componentes de dano, ataques encadeados ou dano condicional e precisam de leitura caso a caso (usar `damageExtra`).


## Atualização 0.87.13

31 magias passaram a ter o dano completo (vários componentes, dano por nível e dano de especialista), conferido nos livros. Rajada do Trovão, Golpe do Abismo, Rajada de Perfuratriz e Rajada dos 100 Cortes usam o sistema de dados extras da rajada mística. Padrão Hipnótico e Leque Cromático já estavam completos (só dano de especialista). O que sobrou ficou de fora de propósito, pelos motivos abaixo (dano só em turnos seguintes, auras, ataques que dependem de uma escolha/sorteio, alvo por tendência, armas encantadas, invocações): Escudo de Fogo, Imolação, Manto de Chamas/Eletricidade/Gelo, Aproximação Sombria, Coroa Definhadora, Sangue Fervente, Fluxo Elétrico, Esfera Flamejante, Extinguir a Vida, Muralha de Energia, Realidade Cruel, Derreter Metal, Dilacerar Músculos (escolha fogo/ácido), Raio de Atordoamento (sorteio), Iluminar o Campo de Batalha (alvo aleatório), Destruição Mística, Golpe da Escuridão Suprema, Rajada Dissipadora, Rajada do Mau Eterno (tendência/chance), Propagação Elétrica, Propriedade Divina (Menor/Maior/Superior), Infundir com os Elementos, Tornar-se Iceberg, Provocação Radiosa (Maior/Superior), Lembrança de Dor e Agonia, Pacto da Sepultura, Chicote de Espinhos, Divisão Primal, A Fúria, A Podridão.

O Raio Polar para em 20d6 (o livro diz até 22d6): o nível máximo do sistema é 20.

## Lista original que ainda não foi automatizada
- Escudo de Fogo (condicional: 1d8 pontos de dano por fogo)
- Imolação (condicional: 2d8 pontos de dano por fogo)
- Lembrança de Dor e Agonia (condicional: 1d4 pontos de dano por concussão)
- Pacto da Sepultura (condicional: 1d6 de dano necrótico)
- Provocação Radiosa Maior (condicional: 1d8 pontos de dano radiante)
- A Fúria (vários componentes)
- A Podridão (vários componentes)
- Aproximação Sombria (vários componentes)
- Chicote de Espinhos (vários componentes)
- Coroa Definhadora (vários componentes)
- Derreter Metal (vários componentes)
- Destruição Mística (vários componentes)
- Dilacerar Músculos (vários componentes)
- Divisão Primal (vários componentes)
- Esfera Flamejante (vários componentes)
- Extinguir a Vida (vários componentes)
- Fluxo Elétrico (vários componentes)
- Golpe da Escuridão Suprema (vários componentes)
- Iluminar o Campo de Batalha (vários componentes)
- Infundir com os Elementos (vários componentes)
- Manto de Chamas (vários componentes)
- Manto de Eletricidade (vários componentes)
- Manto de Gelo (vários componentes)
- Muralha de Energia (vários componentes)
- Propagação Elétrica (vários componentes)
- Propriedade Divina Maior (vários componentes)
- Propriedade Divina Menor (vários componentes)
- Propriedade Divina Superior (vários componentes)
- Provocação Radiosa Superior (vários componentes)
- Raio de Atordoamento (vários componentes)
- Rajada Dissipadora (vários componentes)
- Rajada do Mau Eterno (vários componentes)
- Realidade Cruel (vários componentes)
- Sangue Fervente (vários componentes)
- Tornar-se Iceberg (vários componentes)
