# Segurança do projeto: como foi posto à prova e como avisar de uma falha

**Para quem é:** para quem quer saber até que ponto pode confiar no programa, e para quem encontrou uma falha e quer avisar.

**O que convém ter lido antes:** [Como funciona a rede](11-como-funciona.md).

## O método: rondas de ataque independentes

Quem escreve um programa testa aquilo de que se lembra. Um atacante testa aquilo de que quem o escreveu não se lembrou. Por isso os testes próprios não bastam.

O método que aqui se seguiu é repetir **rondas de ataque**. Em cada ronda, um revisor que não escreveu o código e que só conhece as correções anteriores pelos documentos recebe uma incumbência: quebrar a rede e demonstrá-lo. Convém dizer o que é esse revisor: na prática, **um agente de inteligência artificial novo em cada ronda**, sem memória das anteriores. Não é uma auditoria de uma empresa especializada nem de uma pessoa externa.

Cada ronda segue os mesmos passos:

1. O código fica congelado enquanto ela dura. O revisor trabalha apenas em modo de leitura, levanta os seus próprios nós e ataca.
2. Entrega um relatório: cada falha encontrada, a sua gravidade e o guião que a demonstra (um programa pequeno que reproduz o ataque passo a passo). Distingue o que foi demonstrado do que é suspeita, e diz o que não chegou a testar.
3. Cada falha grave é reproduzida antes de ser dada como certa.
4. Corrige-se procurando a causa de fundo, não tapando o caso concreto. Se a correção de fundo for demasiado grande, não se disfarça: regista-se como limite conhecido.
5. Cada falha corrigida deixa um teste que reproduz o ataque, e o guião do atacante volta a ser executado contra a correção.
6. Escreve-se o que falhou, porque foi possível abusar, porque não se viu antes e como pode repetir-se. E lança-se a ronda seguinte, com um revisor novo.

Considera-se **grave** o que permita criar ou destruir tokens, roubar ou congelar tokens de outra pessoa, desacertar a contabilidade, contornar um prazo, falsear uma votação, parar a rede ou um nó com pouco custo, fazer com que nós honestos calculem resultados diferentes, ou bloquear as operações de outros.

Além das rondas, o projeto tem uma bateria de testes automáticos que inclui uma rede real de quatro nós.

## Quantas rondas e o que encontraram

Quando esta página foi escrita (novembro de 2026), o repositório documentava **dezoito rondas**. O que delas saiu:

- **As primeiras rondas encontraram falhas graves, e algumas críticas.** Entre elas: uma forma de criar tokens a partir do nada; várias formas de parar a rede inteira sem ter stake e quase sem custo; casos em que dois nós honestos calculavam resultados diferentes; e uma forma de anular a penalização por dupla assinatura.
- **Várias rondas quebraram a correção da ronda anterior.** É o dado mais incómodo e o mais útil: durante um longo período, cada correção que consistia em subir um limite ou tapar o campo apontado caía na ronda seguinte. Aguentaram as correções que mudaram o desenho.
- **A ronda 11 foi a primeira sem falhas graves. A 12, pensada para o confirmar, não o confirmou**: encontrou uma porta para a qual ninguém tinha olhado (o ficheiro anexo a uma operação), com duas falhas críticas.
- **A ronda 14 fechou a primeira versão** sem falhas graves. Não encontrou forma de alguém sem stake criar ou roubar tokens, parar a rede ou escrever no livro sem pagar.
- **As rondas 15 a 18 cobriram o que foi acrescentado depois**: as chaves cifradas do nó, os comandos para o operar, a app do Ledger e a atualização automática. A 15 encontrou três problemas graves (dois nas ferramentas de quem mantém um nó e um na instalação da app do Ledger, que afetava o computador do utilizador) e nenhum naquilo que o aparelho assina. A 16 descobriu que a correção da 15 abria a porta a uma dupla assinatura, e outra falha grave nas ferramentas do nó. A 17 encontrou mais duas falhas graves em correções recentes: o bloqueio que impede arrancar duas vezes o mesmo nó continuava a ter uma brecha, e o Ledger podia assinar uma proposta mostrando de forma diferente um dado com efeito. As duas foram corrigidas. Na atualização automática, a 17 não encontrou nada de grave, embora tenha trabalhado em boa parte lendo o código, o que não equivale a confirmá-lo. A 18, já em execução, também não encontrou nela nada de grave.

As falhas agrupam-se em sete famílias, que o projeto usa agora como lista de verificação:

1. Confiar num dado escolhido pelo adversário.
2. Impor algo a um terceiro sem o seu consentimento.
3. Usar a computação como arma: fazer com que a operação de outro esgote o seu teto.
4. Corrigir uma coisa e abrir outra.
5. Corrigir um dado derivado ao lê-lo, depois de ter mudado aquilo de que depende.
6. Avisar de um problema em vez de o impedir.
7. Aceitar um dado de um tipo diferente do esperado.

O pormenor de cada ronda está em `docs/seguridad-lecciones.md`, o método em `COMO_PROBAR_SEGURIDAD.md` e o que fica por resolver em `PENDIENTES.md`, os três no repositório.

## O que tudo isto não garante

- **Não demonstra que não restem falhas.** Dezoito rondas em que quase todas encontraram alguma coisa dizem sobretudo que a seguinte pode encontrar mais. O critério com que se fechou a primeira versão não foi «zero falhas», que nunca se alcança, mas este: uma ronda em que ninguém sem stake consegue roubar, criar tokens, parar a rede nem escrever sem pagar. Desde então, a regra é fazer uma ronda quando muda o núcleo, o nó, o interpretador que executa as aplicações ou as regras. Nem tudo o que foi acrescentado já a teve.
- **Não dizem nada sobre o que pode fazer quem tem a maioria do stake.** As rondas procuram o que alguém pode fazer **sem** essa maioria. O que pode fazer quem a tem (alterar as regras) não é uma falha: é o desenho, e está explicado em [Repartição e governação](12-reparto-y-gobierno.md).
- **Não é uma auditoria externa.** Ninguém alheio ao projeto reviu o código de forma profissional.
- **Quase tudo foi testado numa única máquina.** Não se viu como se comportam máquinas de tipos diferentes a executar o mesmo livro.
- **Não há uso real.** Uma rede com poucas pessoas não mostra o que mostra uma com muitas.
- **Há peças menos testadas do que outras.** A atualização automática é a mais delicada; a app do Ledger foi testada num único aparelho físico; e o visualizador que mostra esta documentação (o conversor que a passa a página web) e as últimas alterações do site aguardam a sua ronda.
- **Há limites conhecidos por resolver**, resumidos em [Como funciona](11-como-funciona.md).

A conclusão do próprio projeto é esta: software experimental, razoável para uma rede pequena cujos tokens hoje não têm valor monetário, e não para dinheiro a sério.

## Como avisar de uma falha de segurança

Se encontrares algo que julgues ser uma falha de segurança, agradece-se muito que avises.

**Onde.**

- Por correio eletrónico, para `imoriol@duck.com`. É a via adequada para o que é delicado, porque é privada.
- Pelo GitHub, no repositório `https://github.com/oegea/webchain`. Tem em conta que o que lá escreveres é público.

**Agradece-se que não a publiques antes de avisar.** Se a falha permitir causar dano (mover fundos alheios, parar a rede, executar algo num nó), escrever primeiro em privado dá margem para a corrigir antes de alguém a aproveitar. É um pedido, não uma condição: tu decides.

**O que incluir no aviso.**

- **O que encontraste**, numa ou duas frases, e que parte afeta (o nó, as regras, o site, a app do Ledger, a atualização automática).
- **O que permite fazer** e quem o poderia fazer: é preciso ter stake?, quanto custa?
- **Como reproduzi-la**: os passos e, se o tiveres, o guião ou a operação exata.
- **Onde a testaste**: numa rede própria na tua máquina, ou na rede em funcionamento. O recomendável é a primeira opção: montar uma rede local é questão de dois comandos (estão no [guia para programadores](20-desarrolladores.md)), e assim não afetas ninguém.
- **Com que versão** do programa: a que o nó mostra, ou o identificador da alteração no repositório.
- **O que viste e o que apenas suspeitas.** As duas coisas servem, mas convém distingui-las.
- Se queres ser mencionado quando for corrigida, e como.

Não incluas dados pessoais de terceiros nem chaves reais.

Tem presente que o projeto é mantido por uma pessoa: não há uma equipa de prevenção nem um programa de recompensas, e a resposta pode demorar.

Se aquilo de que queres avisar não é uma falha do programa mas sim **um conteúdo** que não deveria estar na rede, o caminho é outro: o pedido de retirada, explicado em [Porque existe e o que defende](10-valores.md).

**Seguinte:** [O token e a lei](15-el-token-y-la-ley.md)
