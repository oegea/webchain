# Segurança prática: como cuidar da tua carteira

**Para quem é:** para qualquer pessoa que vá criar uma carteira, nem que seja só para experimentar.

**O que convém ter lido antes:** [O que é a webchain](01-que-es.md). Ajuda ter lido [O token](02-el-token.md).

Tudo o que se segue são conselhos. Ninguém te obriga a segui-los e a rede não verifica se o fazes: és tu que decides quanto cuidado merece aquilo que tens.

## O que é uma carteira

Uma carteira não é um utilizador com palavra-passe guardado no computador de uma empresa (embora o site lhe chame por vezes «conta»). É **uma chave secreta**: um número muito comprido que só tu tens. Os teus tokens não estão «dentro» da carteira; estão anotados no livro da rede junto ao teu endereço, e a chave é a única coisa que permite movê-los.

Daqui resultam três consequências que convém assumir desde o início:

- **Quem tem a chave, manda.** Não há outra verificação. Se alguém conseguir a tua chave, pode fazer com a tua carteira tudo o que tu podes fazer.
- **Não existe «esqueci-me da palavra-passe».** Não há um serviço que guarde uma cópia, nem uma pessoa que a possa repor. Nem o autor nem quem mantém os nós tem acesso à tua chave.
- **O que está feito não o desfazes tu, nem ninguém por ti.** Um envio confirmado fica anotado. (A única coisa que poderia alterar um saldo depois seriam regras novas aprovadas por mais de dois terços do stake, como explica [O que é a webchain](01-que-es.md).)

Há três segredos, e não são a mesma coisa. Num banco, «chave» e «palavra-passe» são sinónimos; aqui não:

| O quê | Para que serve | Se o perderes |
| --- | --- | --- |
| **As 24 palavras** | Delas saem as chaves das tuas carteiras. Recuperam tudo, em qualquer navegador. Ficam em papel. | Se além disso perderes o navegador, não há remédio. |
| **A palavra-passe mestra** | És tu que a escolhes. Abre as tuas carteiras neste navegador. | Escolhe-se outra, recuperando com as 24 palavras. |
| **A chave privada** | O segredo de uma única carteira. Só tens de a guardar à parte se adicionaste uma carteira «com chave privada». | Essa carteira perde-se. |

## As 24 palavras

Quando crias a tua carteira no site, a primeira coisa que vês são 24 palavras comuns numa ordem concreta. É a tua **frase de recuperação**.

**O que são.** Uma forma de escrever um número secreto muito grande de maneira que uma pessoa o possa copiar sem se enganar. É um sistema padrão, usado também por outras carteiras e por alguns aparelhos para guardar chaves (mais abaixo fala-se de um).

**Porque é que delas saem todas as tuas carteiras.** A partir desse número calculam-se, sempre da mesma maneira, tantas chaves quantas quiseres, cada uma com o seu endereço: ou seja, tantas carteiras quantas quiseres. O site também lhes chama «contas» (a conta 1, a conta 2…): uma conta é uma carteira. É por isso que, ao criares uma **Nova conta**, não tens de anotar nada de novo. E é por isso que com as 24 palavras recuperas as tuas carteiras em qualquer navegador: a primeira sempre, e as seguintes, por ordem, enquanto tiverem saldo, stake ou operações (a procura para na primeira que não tenha nada). Se alguma não aparecer, cria-a outra vez com **Nova conta**: sai a mesma.

**Como guardá-las.**

- Em **papel**, à mão, na ordem exata.
- Em **dois sítios** diferentes, para o caso de um se perder, arder ou molhar.
- **Nunca numa fotografia, na nuvem, num e-mail, num chat nem num ficheiro não cifrado do computador.** Tudo isso é copiado e viaja sem que o vejas.

**O que acontece se as perderes.** Enquanto o teu navegador conservar a carteira e te lembrares da palavra-passe, podes continuar a usá-la, e o site volta a mostrar-tas (**Ver a minha frase de recuperação**): anota-as outra vez. Mas se além disso perderes o navegador (mudas de computador, os dados dele são apagados, o disco avaria), não há forma de recuperar nada. Ninguém te pode ajudar.

**O que acontece se alguém as vir.** Tem as tuas carteiras, todas, tal como tu. Não há maneira de «mudar a fechadura» a uma carteira: a única coisa que podes fazer é criar uma carteira nova com outras palavras e enviar para ela o que tiveres, antes que a outra pessoa o faça. O que estiver em stake pode demorar a poder ser recuperado, por isso convém não chegar a essa situação.

**Ninguém legítimo tas pedirá, nunca.** Nem o autor, nem um validador, nem o «suporte», nem uma aplicação. Quem te pede as palavras quer as tuas carteiras.

## A palavra-passe do site

Além das palavras, o site pede-te uma **palavra-passe mestra**. Faz um trabalho diferente e mais modesto.

**O que protege.** As chaves das tuas carteiras ficam guardadas no teu navegador cifradas (ilegíveis sem a palavra-passe). Se alguém copiar os dados do teu navegador, sem a palavra-passe não consegue ler as tuas chaves; consegue, sim, ver que endereços tens, e o teu selo. O site pede-a para entrar numa carteira. Uma vez lá dentro, as operações que fizeres no site da rede são assinadas **sem voltar a pedi-la** até que a bloqueies, feches o separador ou passem 15 minutos sem assinares nada: nessa altura bloqueia-se sozinha (pode demorar mais uns segundos) e a operação seguinte volta a pedir a palavra-passe. Cada operação que é confirmada, e cada recarregamento da página, reiniciam esse prazo; andar pelo site sem assinar, não. Enquanto está desbloqueada não há proteção: a chave em uso está aberta nesse separador. Se te afastares do computador, não esperes pelo prazo: bloqueia-a. (A janela que as aplicações abrem para te pedir uma assinatura pede, essa sim, a palavra-passe de cada vez. As carteiras de um Ledger não usam palavra-passe: confirmam-se no aparelho.)

**O que não protege.**

- **Não serve para recuperar nada.** Se a esqueceres, o que te salva são as 24 palavras.
- **Não protege de um computador comprometido.** Um programa malicioso que registe o que escreves no teclado vê a palavra-passe.
- **É tão forte quanto for comprida.** Um ficheiro cifrado com uma palavra-passe curta pode ser atacado à força de tentativas. O site exige 8 caracteres no mínimo; uma frase comprida é melhor.

**O selo.** Sempre que o site te pede a palavra-passe mostra três símbolos: o teu **selo**. São escolhidos ao acaso da primeira vez e ficam guardados no teu navegador, onde as aplicações alojadas não os conseguem ler. Se alguma vez te pedirem a palavra-passe e os símbolos não estiverem lá, ou forem outros, não a escrevas. O selo protege-te de uma aplicação ou de outro site que imite o ecrã da palavra-passe. Não te protege do próprio nó por onde entras: explica-o a secção sobre confiar no nó, mais abaixo.

**As tuas carteiras ficam guardadas num navegador concreto e para um endereço web concreto.** Se entrares por outro nó (que tem outro endereço web) ou a partir de outro navegador, verás a mesma rede e os mesmos saldos, mas as tuas carteiras não estarão lá: terás de as trazer com as tuas 24 palavras ou com uma cópia.

## Cópias de segurança

Tens três formas de não depender de um só navegador:

- **As 24 palavras**, em papel. Recuperam as carteiras que saem da tua frase.
- **Uma cópia cifrada**: carrega na tua carteira, em cima, para abrir a página **As tuas carteiras**; no fim, em **Cópia de segurança → Exportar cópia cifrada**, é descarregado um ficheiro `.json` com as tuas carteiras (e a tua frase), cifrado com a palavra-passe que escolheres nesse momento. É tão seguro como essa palavra-passe, e sem ela não serve de nada.
- **A chave privada** de uma carteira avulsa, para as que adicionaste «com chave privada» e não saem da tua frase. Estas **não** se recuperam com as 24 palavras: guarda a respetiva chave ou uma cópia cifrada.

As carteiras de um Ledger não se recuperam a partir da cópia: adicionam-se de novo com o assistente.

## Usar um Ledger

Se não tens um Ledger, podes saltar esta secção.

Um Ledger é um aparelho pequeno que guarda as chaves fora do computador. Com ele, cada operação é confirmada carregando nos seus botões.

**O que traz.** A chave não está no navegador nem sai do aparelho. Mesmo que o teu computador esteja comprometido, ou que o nó por onde entras te sirva um site manipulado, nada é assinado sem que tu o confirmes no aparelho, e o aparelho mostra no seu próprio ecrã o que vai assinar. Há uma exceção: uma operação de uma aplicação (não da própria rede) que tenha acentos ou outros símbolos é assinada às cegas; o aparelho avisa e mostra apenas um hash.

**O que vês no aparelho.** Antes de assinares, o site diz-te o que deve aparecer no ecrã do Ledger: a rede, a operação, o destino, o montante. Compara. Se coincidir, confirmas em «Sign operation»; se não, avanças até «Reject operation». Os textos do aparelho estão em inglês, e o seu ecrã não desenha acentos: o texto livre que não tem efeito (o motivo de uma proposta, por exemplo) é mostrado simplificado depois de um ecrã que o avisa. Nas operações da própria rede, o que tem efeito (endereços, montantes, nomes, domínios) é mostrado com exatidão. O aparelho não compara nada por ti: quem compara e rejeita és tu.

**O que tens de saber antes de o usar.**

- **A app não é oficial.** Não está no catálogo da Ledger nem foi revista pela Ledger. Instala-se a partir do próprio site, por USB, e o aparelho avisa disso. Nada é instalado sem que o aceites no aparelho.
- **Compara o identificador.** Antes de instalar, o aparelho mostra o identificador da app. O assistente mostra o que é esperado, e este está também publicado no repositório do projeto (`ledger/README.md`): vê-o aí se não quiseres depender do nó por onde entras.
- **Só funciona com o Ledger Nano S Plus**, num computador com Chrome, Edge, Brave ou Opera, e com o site servido por HTTPS.
- **Está pouco testada em aparelhos reais.** Foi testada no emulador da Ledger, com um aparelho simulado e num único aparelho físico: o Nano S Plus do autor, a 27 de novembro de 2026 (instalação a partir do site com o botão, registo de uma carteira e um envio assinado). Os restantes casos e outras versões do aparelho não foram testados num aparelho físico.
- **Não a recomendamos a quem não queira instalar no seu aparelho algo que a Ledger não reviu.** É uma decisão tua.

Por conceção, se o teu Ledger usar as mesmas 24 palavras que uma carteira do site, os endereços deveriam ser os mesmos; isso não foi verificado num aparelho real.

## Ao usar o site

**Verifica o endereço de destino antes de enviar.** Um envio para um endereço errado não se recupera. Compara o princípio e o fim, não apenas o princípio.

**Lê o que assinas, e repara em que botão carregas.** Os envios, as cedências, colocar ou recuperar stake e publicar mostram um resumo antes de assinar: é o momento de parar se alguma coisa não bater certo. Outras ações (cobrar, levantar, alugar um nome, um voto corrente) são assinadas ao carregar no botão, sem passo intermédio.

**Desconfia de quem pede as palavras ou a chave.** Sempre.

**O que pode e o que não pode fazer uma aplicação alojada.** As aplicações que as pessoas publicam na rede abrem-se no teu navegador isoladas de tudo o resto:

O que não podem:

- **Não podem** ler as tuas carteiras, a tua palavra-passe nem o teu selo.
- **Não podem** fazer pedidos a outros servidores nem carregar nada de fora da rede.
- **Não podem** pedir-te que assines operações da própria rede (enviar tokens, stake, votos, nomes). Se o tentarem, a janela da carteira rejeita-o.

O que podem:

- **Podem** pedir-te que assines uma operação da própria aplicação, com ou sem um pagamento associado. Abre-se então a janela da carteira, que é da rede e não da aplicação, e mostra-te **a que aplicação se destina** a operação (não qual a pediu: isso não o pode saber), que operação é, com que dados e quanto pagas. Se houver pagamento, o montante aparece em destaque.
- **Podem** pedir-te que digas que carteira usas. Só recebem o teu endereço, que é público.
- **Podem** abrir uma ligação ou uma janela para outro site, ou enviar um formulário, e com isso levar para fora o que tu escreveres nelas. Por isso: **nunca escrevas a tua palavra-passe nem as tuas 24 palavras dentro de uma aplicação**, peça o que pedir e pareça-se com o que se parecer.

O nome que uma aplicação mostra é posto por quem a publicou e pode dizer qualquer coisa. O que a identifica sem engano é o identificador que aparece junto dele na janela de assinatura (um texto que começa por `s`). É o mesmo que mostra a ficha dessa aplicação em **Apps**: se fores pagar, compara-os.

**O que guardas numa aplicação é público.** Não escrevas nada que não publicarias, e muito menos dados pessoais: o que se pode fazer depois com eles é limitado ([Dados pessoais](16-datos-personales.md)).

## O que significa confiar no nó por onde entras

O site que vês é-te enviado pelo nó por onde entras. Um nó honesto envia-te o site que a rede aprovou. Um nó desonesto poderia enviar-te outro: um que pareça igual e que, quando escreveres a tua palavra-passe, fique com as tuas chaves. O teu navegador não tem forma de verificar por si só que o site recebido é o aprovado. O selo também não te avisaria: esse site falso chega do mesmo endereço web e consegue lê-lo.

O que podes fazer:

- **Entrar por um nó de alguém em quem confies**, ou pelo teu próprio. Se não conheces ninguém que mantenha um, usa pouco saldo.
- **Reparar no endereço web** da barra do navegador: que seja o de um nó que conheces (esta documentação é lida a partir de {{site:url}}) e que comece por `https`, a ligação protegida.
- **Usar um Ledger** para o que te importa: a chave não passa pelo site.
- **Separar carteiras**: uma para o dia a dia, com pouco saldo, e outra para o que quiseres guardar.

## O que fazer se algo correr mal

- **Achas que alguém viu as tuas palavras ou a tua chave.** Cria uma carteira nova (com palavras novas) e envia para ela o que tiveres livre o quanto antes. O que tiveres em stake, recupera-o e levanta-o quando passar o prazo.
- **Esqueceste-te da palavra-passe.** Não pode ser recuperada. O que conservas são as tuas 24 palavras: com elas recuperas as tuas carteiras num navegador (ou num perfil de navegador) que ainda não tenha carteiras desta rede, escolhendo aí uma palavra-passe nova. A opção é **Já tenho uma → As minhas 24 palavras de recuperação**.
- **Perdeste o navegador ou o computador.** O mesmo: as 24 palavras, ou a tua cópia cifrada.
- **Enviaste para um endereço errado.** Não se pode desfazer. Se conheces quem tem esse endereço, só essa pessoa to pode devolver.
- **O nó por onde entras não responde.** Entra por outro. Os teus tokens não estão num nó: estão no livro, que todos têm.
- **Viste algo estranho na rede ou no programa.** Avisa: [Segurança do projeto](14-seguridad-del-proyecto.md) explica como.

**Seguinte:** [Primeiros passos](05-primeros-pasos.md)
