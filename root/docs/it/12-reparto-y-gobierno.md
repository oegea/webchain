# Distribuzione e governance: come la rete passerebbe in altre mani

**A chi si rivolge:** a chi vuole sapere con precisione chi decide, che cosa dovrebbe succedere perché questo cambi e che cosa accade a ogni passo.

**Che cosa conviene aver letto prima:** [Il token](02-el-token.md). Il fermo di emergenza e il wallet che pubblica, qui menzionati, sono spiegati in [Come funziona la rete](11-como-funciona.md).

**Finché l’autore ha più di due terzi dello stake, decide lui.** Così comincia la rete. Questa pagina spiega che cosa permette ciascuna quota dello stake e che cosa cambierebbe se venisse distribuito. Non prevede che accadrà: non c’è un piano con date.

## Ciò che conta è lo stake, non i token

Quanti token esistono è solo una scala. A decidere è **quanto stake c’è e di chi è**. I token liberi in un wallet non votano.

Secondo le regole attuali, ecco che cosa permette ciascuna quota dello stake. Nelle votazioni si misura su tutto lo stake della rete:

| Quota dello stake | Che cosa permette |
| --- | --- |
| Un terzo o più | **Bloccare**: senza di te non si può approvare niente che richieda più di due terzi. |
| La metà o più | Attivare un **fermo di emergenza**. |
| Più di due terzi | **Decidere**: impostazioni, regole, versioni di protocollo, il wallet che pubblica, rimuovere contenuti. |
| 80 % o più | **Cancellare** contenuti e approvare una versione di protocollo urgente. |

Queste frazioni fanno parte delle regole, non sono impostazioni. Cambiarle richiede di approvare regole nuove, cosa che a sua volta richiede più di due terzi.

Tra le impostazioni decise da quella maggioranza ci sono le due di **Chiedi token**: quanto consegna la rete a chi chiede e ogni quante ore (in questo momento, {{tokens:handoutAmount}} ogni {{param:handoutHours}} ore; con la quantità a 0, la rete non consegna). Ciò che è già nel fondo delle consegne non si può ritirare: secondo le regole attuali, esce soltanto venendo consegnato. Il meccanismo è spiegato in [Come funziona la rete](11-como-funciona.md).

C’è una seconda soglia, diversa: per confermare i blocchi servono più di due terzi dello stake **dei validatori**. Chi gestisce validatori che sommano un terzo o più di quello stake può fermare la conferma dei blocchi smettendo di firmare. Quel potere è di chi gestisce i nodi, non di chi ha messo lo stake.

## Che cosa può fare chi ha più di due terzi

Cambiare qualsiasi regola. Regole nuove sono codice nuovo e possono cambiare qualsiasi cosa da lì in avanti: le impostazioni, le maggioranze, il modo in cui vengono creati i token, e perfino il saldo di un wallet o una cessione già accettata. Non c’è un’impossibilità tecnica che lo impedisca.

Ciò che non può fare è farlo di nascosto né cambiare ciò che è già accaduto: la proposta, il codice delle regole e i voti restano nel registro, e il passato del registro non si riscrive.

A proteggere gli altri sono, quindi, due cose: che serva quella maggioranza e che ogni cambiamento resti scritto e sotto gli occhi di tutti. La protezione che manca è che lo stake sia distribuito, e all’inizio non lo è.

## Come comincia

Una rete nasce con tutti i suoi token nel wallet di chi la crea. Il programma, se non gli si indica altro, mette in stake solo il minimo perché il primo nodo validi e lascia libero il resto. Finché lo stake è così poco, basterebbe che un’altra persona ne mettesse poco più del doppio per decidere lei: per questo chi crea una rete deve mettere in stake la propria parte prima di distribuire.

Da lì in poi non c’è un piano definito. È un progetto personale. Non si cercano validatori: non c’è un bando né ci sono condizioni pubblicate. I nodi che validano sono dell’autore e di persone che lui conosce personalmente e che fanno parte del progetto, con cui ne ha parlato. Il protocollo è aperto: chiunque può mettere su un nodo con il programma, che è libero. Distribuire la governance della rete resta un obiettivo, e lo si fa per quella via: cedendo stake a persone che l’autore conosce.

## Il budget e che cosa comporterebbe per il controllo

Il budget si trova in [Il token](02-el-token.md), con la sua tabella e con il calcolo completo. È l’orientamento di partenza dell’autore: non è una regola, né un impegno, né un piano con date. Le percentuali sono del totale dei token: 60 % per l’autore in stake, 10 % di riserva, 3 % per il fondo da cui escono i token per provare la rete e 2 % libero per l’autore. Lo stake per persone che l’autore conosce non ha una cifra.

In sintesi: l’autore **continua a decidere da solo** finché ha più di due terzi dello stake, cioè finché lo stake di tutte le altre persone messe insieme non arriva alla metà del suo. Con 60 milioni suoi in stake, le altre dovrebbero raccoglierne 30.

Tre cose che pesano in quel calcolo:

- **La riserva è dell’autore e la gestisce lui.** I suoi token portano la restrizione «non trasferibile» per anni: non può spenderli né inviarli prima del tempo. Quella restrizione non impedisce di metterli in stake, e allora votano con lui: con 70 milioni in stake, le altre persone dovrebbero raccoglierne 35.
- **Il rendimento.** Lo stake su un nodo che valida produce token nuovi per chi lo ha messo, nella percentuale fissata da un’impostazione (in questo momento, il {{pct:rewardBps}} % all’anno), e quel rendimento è libero. Chi ha più stake riceve di più. Se lo rimette in stake, la sua quota non scende con il tempo.
- **Le commissioni.** I blocchi vengono proposti in proporzione allo stake di ciascun validatore, quindi ciò che non viene distrutto delle commissioni va, soprattutto, ai nodi con più stake.

**Lo stake che viene ceduto ad altre persone.** Viene ceduto a persone che l’autore conosce personalmente e che fanno parte del progetto, parlandone con loro. Non c’è un bando, né ci sono condizioni o quantità pubblicate. Chi lo riceve non dà niente in cambio e decide che cosa farne. Il token ceduto può portare una restrizione tecnica («non trasferibile», od «obbligato allo stake» per un certo periodo): è una proprietà di quei token.

## Come la governance passerebbe in altre mani

Non c’è un atto di passaggio. Il meccanismo è quello di sempre:

1. L’autore cede token a un’altra persona, di norma come «obbligato allo stake» fino a una data e in più invii con date diverse.
2. Quella persona accetta ogni cessione. Da quell’istante quei token sono suoi, sono in stake e votano con lei.
3. Il registro lo riflette: chiunque può vedere quanto stake ha ogni indirizzo e quali scadenze lo vincolano.

Due proprietà delle regole attuali danno peso a tutto questo:

- **Non esiste alcuna operazione che disfi una cessione accettata.** Finché qualcuno raccoglie più di due terzi può cambiare quelle regole; quanto più lo stake è distribuito, tanto più accordo servirà per farlo.
- **L’autore può imporsi la stessa restrizione** sui propri token liberi, che entrano così in stake fino a una data. (Ciò che ha già in stake dovrebbe prima recuperarlo e aspettare il periodo di attesa.) Non perde voto, ma non può più toglierli dallo stake. Ha un costo: ciò che ha una restrizione non può nemmeno cederlo finché non scade. Per questo il budget parla di scadenze annuali: ogni anno resta libero uno scaglione che può essere ceduto.

Le restrizioni non sono un modo per trattenere il controllo per sempre: gli scaglioni lasciano via via liberi i token, e cedere stake è proprio il modo in cui la governance passa ad altri. A che cos’altro servono è spiegato in [Il token](02-el-token.md).

## Che cosa succederebbe se l’autore smettesse di avere più di due terzi

**Nelle votazioni:**

- Non potrebbe più approvare da solo nessuna proposta che richieda più di due terzi: né impostazioni, né regole nuove, né una rimozione di contenuti, né cambiare il wallet che pubblica. Avrebbe bisogno che altri votassero a favore.
- Le sue proposte smetterebbero di essere applicate nell’istante in cui le presenta.
- Finché conservasse un terzo o più, **niente verrebbe approvato senza di lui**: potrebbe ancora bloccare.
- Finché conservasse la metà o più, potrebbe attivare da solo un fermo di emergenza.
- Solo scendendo sotto un terzo gli altri potrebbero decidere senza contare su di lui, se raccolgono più di due terzi tra loro.

C’è quindi un tratto intermedio, tra due terzi e un terzo, in cui nessuno decide da solo e l’autore conserva il veto. È ciò che risulta dal calcolo.

**In ciò che non dipende dallo stake:**

- **Il wallet che pubblica.** Chi lo controlla pubblica il programma che installano i nodi con aggiornamento automatico (vedi [Come funziona](11-como-funciona.md)). Lo mette l’autore. Lo autorizza, e può toglierlo quando vuole, chi ha lo stake: finché l’autore decide da solo, lui; poi, chi raccoglie più di due terzi. Ogni persona che gestisce un nodo può disattivare l’aggiornamento automatico sul proprio.
- **Il repository.** Il codice è aperto e chiunque può copiarlo, ma il repository di riferimento lo mantiene l’autore.

**Nella posizione dell’autore.** La pagina **Note legali** del sito dice che, quando l’autore smetterà di avere più di due terzi, non risponderà di ciò che decide la rete, perché non potrà più imporre né impedire niente. La seconda cosa non è esatta: con un terzo o più può ancora impedire, e finché controlla il wallet che pubblica conserva quell’altro potere. La posizione dell’autore sul token e sulla norma europea è spiegata in [Il token e la legge](15-el-token-y-la-ley.md).

**E la rete potrebbe prendere un’altra direzione.** È un’ipotesi, non un piano: con la governance distribuita, altri potrebbero decidere cose che l’autore non deciderebbe, compreso ciò che si fa con il token. È spiegato in [Il token](02-el-token.md).

## Ciò che questa pagina non può assicurare

- Che la distribuzione sarà quella del budget. È un orientamento di partenza.
- Quando verrebbe superata ciascuna soglia, o se verrà superata. Non c’è un calendario: non si cercano validatori, e dipende da quello che si vedrà strada facendo.
- Che la governance arrivi a essere distribuita. La rete può restare piccola.

Com’è la distribuzione in ogni momento, invece, si può vedere: in **Rete** e in **Registro**.

**Successiva:** [Essere validatore](13-ser-validador.md)
