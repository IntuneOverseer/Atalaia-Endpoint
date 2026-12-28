
/* ---------- Falas da Julie (v0.5.8): roteiro fixo, [português, inglês]. Não há IA no produto. ----------
   Cada grupo é embaralhado e só repete depois de usar todas as frases; o que já saiu fica salvo no navegador. */
const JULIE={
welcome:[
['Olá, sou a Julie! Quem vai acessar hoje?','Hi, I am Julie! Who is signing in today?'],
['Oi! Eu sou a Julie. Escolha um perfil e eu te apresento o acesso.','Hello! I am Julie. Pick a profile and I will walk you through it.'],
['Bem-vindo ao Atalaia! Com qual perfil vamos trabalhar?','Welcome to Atalaia! Which profile are we working with?'],
['Que bom ter você aqui. Quem assume o turno hoje?','Good to have you here. Who is taking this shift?'],
['Julie na escuta. Qual perfil você quer usar?','Julie listening. Which profile would you like?'],
['O parque está sob vigia. Quem vai cuidar dele agora?','The fleet is being watched. Who is looking after it now?'],
['Olá! Toque em um perfil ao lado e vamos começar.','Hello! Tap one of the profiles and let’s begin.'],
['Tudo pronto por aqui. Só falta você escolher quem é.','All set here. You just need to choose who you are.'],
['Oi, aqui é a Julie. Posso te acompanhar na entrada?','Hi, Julie here. May I guide you in?'],
['Seja bem-vindo! Cada perfil enxerga o sistema de um jeito.','Welcome! Each profile sees the system differently.'],
['Vamos vigiar uns endpoints? Escolha seu acesso.','Shall we watch over some endpoints? Choose your access.'],
['Olá! Administrador, analista, auditor ou DBA: quem vem?','Hello! Administrator, analyst, auditor or DBA: who is it?']],
back:[
['Legal, você voltou! Quem vai acessar hoje?','Great, you are back! Who is signing in today?'],
['Ah, você está aí. Vamos escolher um perfil?','Ah, there you are. Shall we pick a profile?'],
['Senti o mouse se mexer. Posso ajudar?','I felt the mouse move. Can I help?'],
['Que bom que voltou. Guardei seu lugar.','Glad you are back. I saved your spot.'],
['Opa, movimento na sala! Quem é?','Oh, movement in the room! Who is it?'],
['De volta ao posto? Então escolha o acesso.','Back at your post? Then choose your access.'],
['Pronto, agora estou de olho em você. Quem entra?','There, my eyes are on you now. Who is coming in?'],
['Bem-vindo de volta! Os endpoints continuam aqui.','Welcome back! The endpoints are still here.'],
['Voltou na hora certa. Vamos trabalhar?','Right on time. Shall we get to work?'],
['Olha quem apareceu! Qual perfil vai ser?','Look who showed up! Which profile will it be?'],
['Café buscado? Então é só escolher o perfil.','Got your coffee? Then just pick a profile.'],
['Achei que tinha ido almoçar. Vamos entrar?','I thought you had gone to lunch. Shall we go in?']],
idle:[
['Quando quiser entrar, me avise. Estou aqui aguardando.','Whenever you want to sign in, let me know. I am waiting.'],
['Sem pressa. Fico de vigia enquanto você decide.','No rush. I will keep watch while you decide.'],
['Ainda por aqui? É só clicar em um perfil.','Still there? Just click a profile.'],
['Enquanto isso, continuo olhando o parque.','Meanwhile, I keep an eye on the fleet.'],
['Se ficar em dúvida, comece pela Marina: ela é administradora global.','If in doubt, start with Marina: she is the global administrator.'],
['Posso esperar. Sentinela tem paciência.','I can wait. A sentinel is patient.'],
['Mexa o mouse que eu acompanho com os olhos.','Move the mouse and I will follow with my eyes.'],
['Na hora da senha eu fecho os olhos, combinado?','When you type the password I close my eyes, deal?'],
['Qual será o primeiro perfil do dia?','Which will be the first profile today?'],
['Estou só observando. Fique à vontade.','Just watching. Take your time.'],
['Os perfis ao lado são de demonstração. Pode explorar.','The profiles beside me are for demonstration. Explore freely.'],
['Nada quebra aqui: os dados são fictícios.','Nothing breaks here: the data is fictitious.'],
['Se preferir, digite o usuário. Qualquer senha vale na demonstração.','You can also type the username. Any password works in the demo.'],
['Um clique no perfil e eu explico o que ele pode fazer.','Click a profile and I will explain what it can do.'],
['Continuo de plantão.','Still on duty.'],
['Respirando fundo antes do turno? Faz bem.','Taking a breath before the shift? Good idea.']],
tip:[
['Dica: dá para trocar o tema nas bolinhas lá em cima.','Tip: change the theme with the dots up there.'],
['Dica: o PT / EN no canto troca o idioma na hora.','Tip: PT / EN in the corner switches the language instantly.'],
['Dica: o analista cria ações e um administrador de endpoint aprova.','Tip: the analyst creates actions and an endpoint administrator approves.'],
['Dica: a auditoria registra quem entrou e o que foi feito.','Tip: the audit log records who signed in and what was done.'],
['Dica: em Perguntar você consulta o parque com frases comuns.','Tip: in Ask you query the fleet in plain sentences.'],
['Dica: as implantações seguem anéis, do piloto à produção.','Tip: deployments go in rings, from pilot to production.'],
['Dica: cada ação tem um caminho de volta. Rollback sempre.','Tip: every action has a way back. Rollback, always.'],
['Dica: o perfil DBA trabalha no banco de dados embutido.','Tip: the DBA profile works on the built-in database.'],
['Dica: o botão Ambiente real mostra o kit de scripts.','Tip: the Real environment button shows the script kit.'],
['Dica: dá para restaurar a demonstração e começar de novo.','Tip: you can restore the demo and start over.'],
['Dica: no seu perfil dá para trocar o avatar.','Tip: you can change your avatar in your profile.'],
['Dica: o menu lateral pode ficar só com ícones.','Tip: the side menu can show icons only.'],
['Dica: em Descoberta aparecem máquinas ainda sem gestão.','Tip: Discovery shows machines that are not managed yet.'],
['Dica: Windows, Linux e macOS ficam no mesmo inventário.','Tip: Windows, Linux and macOS share one inventory.'],
['Dica: a auditora vê os endpoints, mas não executa nada.','Tip: the auditor sees the endpoints but runs nothing.'],
['Dica: sem acesso ao banco, esse módulo fica fechado.','Tip: without database access, that module stays closed.'],
['Dica: o administrador global define os acessos de cada pessoa.','Tip: the global administrator sets everyone’s access.'],
['Dica: teste perfis diferentes e compare os menus.','Tip: try different profiles and compare the menus.'],
['Dica: o Atalaia é código aberto, licença MIT.','Tip: Atalaia is open source, MIT licensed.'],
['Dica: os relatórios ajudam a mostrar a situação do parque.','Tip: reports help you show how the fleet is doing.']],
hi:[
['Olá, {n}!','Hello, {n}!'],['Oi, {n}! Que bom te ver.','Hi, {n}! Good to see you.'],['{n}, seja bem-vindo ao turno.','{n}, welcome to your shift.'],
['E aí, {n}!','Hey there, {n}!'],['Prazer em te receber, {n}.','Nice to have you, {n}.'],['{n}! Já estava te esperando.','{n}! I was expecting you.'],
['Olha o reforço chegando: {n}.','Here comes the backup: {n}.'],['Perfil reconhecido: {n}.','Profile recognised: {n}.'],['Boa escolha. Oi, {n}!','Good choice. Hi, {n}!'],
['{n}, o posto é seu.','{n}, the post is yours.'],['Salve, {n}!','Greetings, {n}!'],['Aí está você, {n}.','There you are, {n}.']],
cta:[
['Quando terminar de ler, clique em Entrar.','When you finish reading, click Sign in.'],
['É só clicar em Entrar quando quiser.','Just click Sign in whenever you like.'],
['Tudo certo? Então clique em Entrar.','All good? Then click Sign in.'],
['Clique em Entrar e vamos começar.','Click Sign in and let’s begin.'],
['Se for esse o perfil, o botão Entrar está esperando.','If this is the one, the Sign in button is waiting.'],
['Leia com calma. Eu espero o seu Entrar.','Take your time. I will wait for your Sign in.'],
['Pronto para o turno? Clique em Entrar.','Ready for the shift? Click Sign in.'],
['Confira o acesso e clique em Entrar.','Check the access, then click Sign in.'],
['Quer esse mesmo? Entrar. Quer outro? Trocar usuário.','Happy with it? Sign in. Want another? Switch user.'],
['A porta está aberta, é só clicar em Entrar.','The door is open, just click Sign in.'],
['No seu tempo: o Entrar faz o resto.','In your own time: Sign in does the rest.'],
['Vamos nessa? Entrar.','Shall we? Sign in.']],
wait:[
['Estou aguardando o seu clique em Entrar.','I am waiting for you to click Sign in.'],
['Sem pressa, o acesso está preparado.','No rush, the access is ready.'],
['Quando quiser, é só entrar.','Whenever you like, just sign in.'],
['Mudou de ideia? Pode trocar de usuário.','Changed your mind? You can switch user.'],
['Continuo com o seu perfil separado.','Your profile is still set aside.'],
['Ainda lendo? Eu espero.','Still reading? I will wait.'],
['O botão Entrar está logo ali.','The Sign in button is right there.'],
['Posso ficar aqui o dia todo, mas os patches não.','I can stay all day, the patches cannot.'],
['Se quiser ver outro acesso, escolha outro perfil.','To see another access, pick another profile.'],
['Quando der o clique, eu abro o painel.','Once you click, I will open the dashboard.'],
['Tudo guardado. Falta só o Entrar.','Everything is ready. Only Sign in is left.'],
['Estou de prontidão.','Standing by.']],
user:[['Quem vem lá?','Who goes there?'],['Digite seu usuário.','Type your username.'],['Pode se identificar.','Please identify yourself.'],['Qual é o seu login?','What is your login?'],['Estou anotando o nome.','Noting the name.'],['Nome, por favor.','Name, please.'],['Vamos ver quem é.','Let’s see who it is.'],['Pode escrever.','Go ahead and type.'],['Usuário primeiro.','Username first.'],['Quem assume agora?','Who is taking over?']],
pw:[['Não vou olhar!','I won’t look!'],['Olhos fechados.','Eyes closed.'],['Sua senha é só sua.','Your password is yours alone.'],['Pode digitar, não estou vendo.','Type away, I can’t see.'],['Fechei os olhos.','My eyes are shut.'],['Privacidade em primeiro lugar.','Privacy first.'],['Nem um pio sobre a senha.','Not a word about the password.'],['Virei sentinela cega.','Blind sentinel mode.'],['Confie, não estou espiando.','Trust me, no peeking.'],['Conto até três de olhos fechados.','Counting to three, eyes shut.']],
peek:[['Só uma espiadinha…','Just a little peek…'],['Senha à mostra, cuidado!','Password showing, careful!'],['Tem alguém atrás de você?','Anyone behind you?'],['Estou vendo, hein.','I can see it, you know.'],['Melhor esconder depois.','Better hide it afterwards.'],['Com a senha visível eu espio.','Visible password, I peek.'],['Olhinho aberto.','One eye open.'],['Confira e esconda.','Check it and hide it.'],['Isso aparece na tela, viu?','That is on screen, you know.'],['Rápido, antes que alguém veja.','Quick, before someone sees.']],
err:[['Acesso negado!','Access denied!'],['Esse eu não conheço.','I don’t know that one.'],['Não foi dessa vez.','Not this time.'],['Confira e tente de novo.','Check it and try again.'],['Aqui não passa.','No entry here.'],['Alguma coisa não bateu.','Something didn’t match.'],['Tente um dos perfis ao lado.','Try one of the profiles.'],['Ops, porta fechada.','Oops, door closed.'],['Vamos de novo?','Once more?'],['Não reconheci esse acesso.','I didn’t recognise that access.']]
};
const JKEY='atalaia.julie.v1';
let jdeck=(()=>{try{return JSON.parse(localStorage.getItem(JKEY))||{};}catch(e){return {};}})();
function jdraw(g){
 const all=JULIE[g]; let d=jdeck[g];
 if(!d||!Array.isArray(d.left)) d={left:[],last:-1};
 if(!d.left.length){d.left=all.map((_,i)=>i).sort(()=>Math.random()-.5); if(d.left[d.left.length-1]===d.last) d.left.unshift(d.left.pop());}
 let i=d.left.pop(); if(!all[i]) i=0; d.last=i; jdeck[g]=d;
 try{localStorage.setItem(JKEY,JSON.stringify(jdeck));}catch(e){}
 return all[i];
}
function jl(p,n){return (S.lang==='en'?p[1]:p[0]).replace('{n}',n||'');}
