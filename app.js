const suspects = ["Alfredo Moreau","Bianca Vale","Caio Montenegro","Diana Hart","Eduardo Rusk","Felipe Nero","Gisele Shaw","Hugo Black","Íris Crane","Jade Mercer","Lucas Voss","Marina Cross","Nicolau Flint","Olívia Reed","Paulo Sable","Rafael Knox","Sofia D'Arcy","Theo Mason","Úrsula Grey","Vicente Crow"];
const weapons = ["Adaga","Arco","Bastão","Corda","Cimitarra","Cutelo","Dardo","Espingarda","Estilete","Faca cerimonial","Martelo","Peça de xadrez","Picareta","Pistola","Porrete","Punhal","Rifle","Tesoura","Veneno","Veneno de seringa"];
const rooms = [
  {name:"Iate Oceânico", icon:"◆", x:0, y:5},
  {name:"Fazenda Santa Cruz", icon:"⌂", x:2, y:1},
  {name:"Estação Ferroviária", icon:"▰", x:7, y:1},
  {name:"Prisão Estadual", icon:"▥", x:12, y:1},
  {name:"Mansão Blackwood", icon:"♜", x:17, y:1},
  {name:"Hotel Imperial", icon:"♨", x:3, y:5},
  {name:"Praça Central", icon:"✦", x:10, y:6},
  {name:"Biblioteca Municipal", icon:"⌑", x:17, y:5},
  {name:"Igreja São Miguel", icon:"†", x:3, y:9},
  {name:"Escritório Executivo", icon:"✎", x:17, y:9},
  {name:"Laboratório Forense", icon:"⚗", x:20, y:9},
  {name:"Cassino Royale", icon:"◇", x:2, y:12},
  {name:"Clube Eclipse", icon:"●", x:7, y:12},
  {name:"Estacionamento Subterrâneo", icon:"▤", x:12, y:12},
  {name:"Museu Nacional", icon:"▧", x:17, y:12}
];
const events = [
  "Testemunha anônima","Câmera desligada","Impressão digital","Álibi confirmado","Ligação misteriosa",
  "Documento perdido","Interrogatório","Perícia concluída","Chave encontrada","Blecaute",
  "Denúncia anônima","Contradição","Testemunha desaparecida","Arquivo confidencial","Pegadas",
  "Objeto esquecido","Mensagem criptografada","Falso testemunho","Perícia complementar","Mandado de busca"
];
const eventDescriptions = {
  "Testemunha anônima":"Recebe uma pista não secreta.","Câmera desligada":"Bloqueia a próxima refutação.",
  "Impressão digital":"Revela uma evidência não secreta.","Álibi confirmado":"Elimina uma possibilidade no caderno.",
  "Ligação misteriosa":"Recebe informação secreta do baralho.","Documento perdido":"Permite investigar outro local.",
  "Interrogatório":"Solicita uma carta de refutação.","Perícia concluída":"Revela uma arma não pertencente à solução.",
  "Chave encontrada":"Libera uma passagem removendo um bloqueio.","Blecaute":"Reduz em 3 o próximo lançamento.",
  "Denúncia anônima":"Revela um suspeito não secreto.","Contradição":"Revisa um álibi e limpa um descarte.",
  "Testemunha desaparecida":"Bloqueia a próxima investigação.","Arquivo confidencial":"Revela uma carta confidencial.",
  "Pegadas":"Identifica uma passagem secreta.","Objeto esquecido":"Revela uma pista do baralho.",
  "Mensagem criptografada":"Desbloqueia uma evidência aleatória.","Falso testemunho":"Introduz uma pista enganosa no diário.",
  "Perícia complementar":"Revela uma segunda pista não secreta.","Mandado de busca":"Permite investigar uma sala."
};
const eventStations = [
  [1,4],[6,4],[11,4],[16,4],[21,4],[23,6],[23,9],[23,12],
  [1,7],[6,7],[16,7],[21,7],[1,11],[6,11],[11,11],[16,11],
  [21,11],[5,13],[10,13],[15,13]
];

const colors = ["#d8b94b","#a8444c","#67a2a4","#c47838","#8b72ad","#72a06b","#dbd0ad","#777"];
const walls = new Set(["2,2","2,5","5,2","5,5","8,2","8,5"]);
let solution, players, currentPlayer, movementLeft, rolled, turn, gameOver;
let notebookCategory = "suspect";
let excludedNotes = { suspect:new Set(), weapon:new Set(), location:new Set() };
let canGuess=false, nextRollModifier=0, suppressNextRefutation=false, blockNextInvestigation=false;
let eventDeck=[], eventDiscard=[];

const $ = id => document.getElementById(id);

function fillSelect(id, values) {
  $(id).innerHTML = values.map(v => `<option>${v}</option>`).join("");
}

function shuffle(values) {
  return [...values].sort(() => Math.random() - .5);
}

function init() {
  fillSelect("suspect", suspects);
  fillSelect("weapon", weapons);
  fillSelect("location", rooms.map(r => r.name));
  solution = {
    suspect: suspects[Math.floor(Math.random()*suspects.length)],
    weapon: weapons[Math.floor(Math.random()*weapons.length)],
    location: rooms[Math.floor(Math.random()*rooms.length)].name
  };
  players = [
    {name:"Jogador 1", x:5, y:2, color:colors[0], eliminated:false, hand:[]},
    {name:"Jogador 2", x:7, y:2, color:colors[1], eliminated:false, hand:[]}
  ];
  turn=1;
  eventDeck=shuffle([...events]);
  eventDiscard=[];
  if($("event-pile-count")) $("event-pile-count").textContent=eventDeck.length;
  dealDeck();
  currentPlayer = 0;
  movementLeft = 0;
  rolled = false;
  gameOver = false;
  canGuess=false; nextRollModifier=0; suppressNextRefutation=false; blockNextInvestigation=false;
  excludedNotes = { suspect:new Set(), weapon:new Set(), location:new Set() };
  $("log").innerHTML = "";
  addLog("Caso iniciado. O envelope secreto foi lacrado.");
  setStatus("Lance os dados para começar a movimentação.");
  $("roll").disabled = false;
  $("end-turn").disabled = true;
  renderNotebook();
  renderHand();
  render();
}

function dealDeck() {
  const clueCards=[
    ...suspects.filter(v=>v!==solution.suspect).map(v=>`Suspeito: ${v}`),
    ...weapons.filter(v=>v!==solution.weapon).map(v=>`Arma: ${v}`),
    ...rooms.map(r=>r.name).filter(v=>v!==solution.location).map(v=>`Cenário: ${v}`)
  ];
  const deck=shuffle(clueCards);
  players.forEach(p=>p.hand=[]);
  deck.forEach((card,i)=>players[i%players.length].hand.push(card));
  addLog(`Baralho distribuído: ${deck.length} cartas entre ${players.length} jogadores.`);
}

function drawEventCard() {
  if(!eventDeck.length) {
    if(!eventDiscard.length) return null;
    eventDeck=shuffle(eventDiscard);
    eventDiscard=[];
  }
  const card=eventDeck.shift();
  if($("event-pile-count")) $("event-pile-count").textContent=eventDeck.length;
  return card;
}

function renderHand() {
  const p=players[currentPlayer];
  $("hand-list").innerHTML=p.hand.map(card=>{
    const isEvent=card.startsWith("Evento:");
    const name=isEvent?card.slice(8):card;
    return `<div class="hand-card ${isEvent?"event":""}">${card}${isEvent?` <button type="button" data-use-event="${name}" title="${eventDescriptions[name]}">Usar</button>`:""}</div>`;
  }).join("") || "<div class=\"hand-card\">Nenhuma carta</div>";
  document.querySelectorAll("[data-use-event]").forEach(button=>button.addEventListener("click",()=>useEvent(button.dataset.useEvent)));
}

function renderNotebook() {
  const lists = { suspect:suspects, weapon:weapons, location:rooms.map(r=>r.name) };
  $("notebook-list").innerHTML = lists[notebookCategory].map(name => {
    const excluded = excludedNotes[notebookCategory].has(name);
    return `<div class="notebook-item ${excluded?"excluded":""}">
      <span>${name}</span>
      <button type="button" data-note="${name}" aria-label="Marcar ${name}">${excluded?"✓":"×"}</button>
    </div>`;
  }).join("");
  document.querySelectorAll("[data-note]").forEach(button => button.addEventListener("click", () => {
    const name = button.dataset.note;
    excludedNotes[notebookCategory].has(name)
      ? excludedNotes[notebookCategory].delete(name)
      : excludedNotes[notebookCategory].add(name);
    renderNotebook();
  }));
}

function render() {
  const board = $("board");
  board.innerHTML = "";
  const art=document.createElement("img");
  art.className="board-art";
  art.src="agents/conceito/Tabuleiro de Investigação_ Praça Central.png";
  art.alt="Mapa de investigação da Praça Central";
  board.appendChild(art);
  const grid=document.createElement("div");
  grid.className="movement-grid";
  for(let y=0;y<14;y++) for(let x=0;x<24;x++) {
    const el=document.createElement("div");
    el.className="cell";
    el.dataset.x=x; el.dataset.y=y;
    const stationIndex=eventStations.findIndex(([sx,sy])=>sx===x&&sy===y);
    if(stationIndex>=0) {
      el.className="cell event-space";
      el.textContent="★";
      el.title="Casa do monte de eventos";
    }
    if(walls.has(`${x},${y}`)) el.classList.add("wall");
    el.addEventListener("click",()=>moveTo(x,y));
    grid.appendChild(el);
  }
  board.appendChild(grid);
  rooms.forEach(room=>{
    const el=document.createElement("button");
    el.type="button";
    el.className="room";
    el.dataset.room=room.name;
    el.dataset.icon=room.icon;
    el.textContent=room.name;
    el.style.left=`${room.x/24*100}%`;
    el.style.top=`${room.y/14*100}%`;
    if(players[currentPlayer]?.x>=room.x&&players[currentPlayer]?.x<room.x+4&&players[currentPlayer]?.y>=room.y&&players[currentPlayer]?.y<room.y+2) el.classList.add("current");
    el.addEventListener("click",()=>moveTo(room.x,room.y));
    board.appendChild(el);
  });
  if (movementLeft > 0) markReachable();
  players.forEach((p,i) => {
    if (p.eliminated) return;
    const room = roomAt(p.x,p.y);
    const anchor = room
      ? [...board.querySelectorAll(".room")].find(el=>el.dataset.room===room.name)
      : board.querySelector(`.movement-grid .cell[data-x="${p.x}"][data-y="${p.y}"]`);
    if (anchor) {
      const pawn = document.createElement("div");
      pawn.className = "pawn";
      pawn.style.setProperty("--pawn", p.color);
      pawn.style.left = `${i*8+4}px`;
      pawn.textContent = "";
      anchor.appendChild(pawn);
    }
  });
  const p = players[currentPlayer];
  $("player-name").textContent = p.name;
  $("turn-badge").textContent = `TURNO ${turn}`;
  $("movement-left").textContent = movementLeft || "—";
  $("turn-location").textContent = roomAt(p.x,p.y)?.name || "Corredor";
  $("hypothesis").disabled=!canGuess;
}

function roomAt(x,y) { return rooms.find(r => r.x <= x && x < r.x+4 && r.y <= y && y < r.y+2); }

function rollDice() {
  if (rolled || gameOver) return;
  const a = 1 + Math.floor(Math.random()*6);
  const b = 1 + Math.floor(Math.random()*6);
  $("dice-a").textContent = a;
  $("dice-b").textContent = b;
  movementLeft=Math.max(0,a+b+nextRollModifier);
  nextRollModifier=0;
  rolled = true;
  $("roll").disabled = true;
  $("end-turn").disabled = false;
  setStatus(`Você pode percorrer até ${movementLeft} casas.`);
  addLog(`Dados: ${a} + ${b} = ${movementLeft}.`);
  render();
}

function markReachable() {
  const p = players[currentPlayer];
  const board = $("board");
  const visited = new Map([[`${p.x},${p.y}`,0]]);
  const queue = [[p.x,p.y,0]];
  while (queue.length) {
    const [x,y,d] = queue.shift();
    if (d >= movementLeft) continue;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy]) => {
      const nx=x+dx, ny=y+dy, key=`${nx},${ny}`;
      if (nx<0 || ny<0 || nx>=24 || ny>=14 || walls.has(key) || visited.has(key)) return;
      visited.set(key,d+1);
      queue.push([nx,ny,d+1]);
    });
  }
  visited.forEach((d,key) => {
    if (!d) return;
    const [x,y] = key.split(",").map(Number);
    const room = roomAt(x,y);
    if (room) {
      const roomElement = [...board.querySelectorAll(".room")].find(el => el.dataset.room === room.name);
      if (roomElement) roomElement.classList.add("reachable");
      return;
    }
    const cell = board.querySelector(`.movement-grid .cell[data-x="${x}"][data-y="${y}"]`);
    if (cell) cell.classList.add("reachable");
  });
}

function moveTo(x,y) {
  if (!rolled || movementLeft <= 0 || gameOver) return;
  const p = players[currentPlayer];
  const board = $("board");
  const cell = board.querySelector(`.movement-grid .cell[data-x="${x}"][data-y="${y}"]`);
  const room = roomAt(x,y);
  const roomElement = room ? [...board.querySelectorAll(".room")].find(el => el.dataset.room === room.name) : null;
  if (!cell?.classList.contains("reachable") && !roomElement?.classList.contains("reachable")) return;
  const ax=p.x, ay=p.y;
  p.x=x; p.y=y;
  const distance = bfsDistance(ax,ay,x,y);
  if (distance < 0) return;
  movementLeft -= distance;
  if (movementLeft < 0) movementLeft = 0;
  const path=bfsPath(ax,ay,x,y);
  const passedStation=path.slice(1).find(([px,py])=>eventStations.some(([sx,sy])=>sx===px&&sy===py));
  const stationIndex=eventStations.findIndex(([sx,sy])=>sx===x&&sy===y);
  canGuess=Boolean(room);
  p.eventLocationAvailable=stationIndex>=0 || Boolean(passedStation);
  if(p.eventLocationAvailable) {
    const eventName=drawEventCard();
    if(eventName) {
      p.hand.push(`Evento: ${eventName}`);
      setStatus(`Carta de evento comprada aleatoriamente: ${eventName}.`);
      addLog(`${p.name} comprou do monte de eventos: ${eventName}.`);
    } else {
      setStatus("O monte de eventos está vazio.");
    }
  } else {
    p.eventLocationAvailable=false;
  }
  if(!stationIndex && stationIndex!==0) setStatus(room ? `Você entrou em ${room.name}. Palpite permitido neste cenário.` : "Movimento realizado.");
  renderHand();
  addLog(`${p.name} moveu-se para ${room?.name || "o corredor"}.`);
  render();
  if (room) {
    $("location").value = room.name;
  }
}

function bfsDistance(sx,sy,tx,ty) {
  const q=[[sx,sy,0]], seen=new Set([`${sx},${sy}`]);
  while(q.length) {
    const [x,y,d]=q.shift();
    if(x===tx && y===ty) return d;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=> {
      const nx=x+dx, ny=y+dy, k=`${nx},${ny}`;
      if(nx<0||ny<0||nx>=24||ny>=14||walls.has(k)||seen.has(k)) return;
      seen.add(k); q.push([nx,ny,d+1]);
    });
  }
  return -1;
}

function bfsPath(sx,sy,tx,ty) {
  const q=[[sx,sy,[[sx,sy]]]], seen=new Set([`${sx},${sy}`]);
  while(q.length) {
    const [x,y,path]=q.shift();
    if(x===tx&&y===ty) return path;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{
      const nx=x+dx, ny=y+dy, k=`${nx},${ny}`;
      if(nx<0||ny<0||nx>=24||ny>=14||walls.has(k)||seen.has(k)) return;
      seen.add(k); q.push([nx,ny,[...path,[nx,ny]]]);
    });
  }
  return [[sx,sy]];
}

function proposeHypothesis() {
  if (gameOver || !canGuess || !roomAt(players[currentPlayer].x,players[currentPlayer].y)) {
    setStatus("Só é possível dar um palpite ao entrar em um cenário.");
    return;
  }
  const hypothesis = {suspect:$("suspect").value, weapon:$("weapon").value, location:$("location").value};
  if(hypothesis.location!==roomAt(players[currentPlayer].x,players[currentPlayer].y).name) {
    setStatus("O local do palpite deve ser o cenário onde o personagem entrou.");
    return;
  }
  addLog(`Hipótese: ${hypothesis.suspect} · ${hypothesis.weapon} · ${hypothesis.location}.`);
  const matching = ["suspect","weapon","location"].filter(k => solution[k] !== hypothesis[k]);
  if (suppressNextRefutation) {
    suppressNextRefutation=false;
    setStatus("Uma câmera desligada bloqueou a próxima refutação.");
  } else if (matching.length) {
    const key = matching[Math.floor(Math.random()*matching.length)];
    const shown = key === "suspect" ? solution.suspect : key === "weapon" ? solution.weapon : solution.location;
    setStatus(`Um oponente mostrou secretamente uma carta contraditória: ${shown}.`);
    addLog(`Refutação secreta recebida (${key}).`);
  } else {
    setStatus("A hipótese não foi refutada por nenhuma carta visível.");
  }
  canGuess=false;
  $("hypothesis").disabled=true;
}

function revealNonSolutionCard(category) {
  let cards=[];
  if(category==="suspect") cards=suspects.filter(v=>v!==solution.suspect);
  if(category==="weapon") cards=weapons.filter(v=>v!==solution.weapon);
  if(category==="location") cards=rooms.map(r=>r.name).filter(v=>v!==solution.location);
  if(!cards.length) cards=[
    ...suspects.filter(v=>v!==solution.suspect),
    ...weapons.filter(v=>v!==solution.weapon),
    ...rooms.map(r=>r.name).filter(v=>v!==solution.location)
  ];
  return cards[Math.floor(Math.random()*cards.length)];
}

function useEvent(eventName) {
  if(gameOver) return;
  const p=players[currentPlayer];
  if(!p.eventLocationAvailable) {
    setStatus("Cartas de evento só podem ser usadas ao passar por uma casa de evento.");
    return;
  }
  if(!p.hand.includes(`Evento: ${eventName}`)) return;
  p.hand.splice(p.hand.indexOf(`Evento: ${eventName}`),1);
  eventDiscard.push(eventName);
  p.eventLocationAvailable=false;
  let result="";
  switch(eventName) {
    case "Câmera desligada": suppressNextRefutation=true; result="A próxima refutação será bloqueada."; break;
    case "Blecaute": nextRollModifier-=3; result="O próximo lançamento perde 3 pontos."; break;
    case "Chave encontrada":
      if(walls.size) walls.delete([...walls][0]);
      result="Um bloqueio foi removido e uma passagem foi liberada."; break;
    case "Álibi confirmado":
      excludedNotes.suspect.add(suspects.find(v=>v!==solution.suspect)); result="Um álibi foi confirmado no caderno."; break;
    case "Contradição":
      if(excludedNotes.suspect.size) excludedNotes.suspect.delete([...excludedNotes.suspect][0]);
      result="Um álibi foi revisto; um descarte foi removido."; break;
    case "Testemunha desaparecida": blockNextInvestigation=true; result="A próxima investigação de um oponente será bloqueada."; break;
    case "Pegadas": result="Passagem secreta identificada: um bloqueio adjacente foi marcado."; break;
    case "Falso testemunho": result="Pista enganosa registrada: confirme-a por uma segunda fonte."; break;
    case "Perícia concluída": result=`Perícia: ${revealNonSolutionCard("weapon")} não é a arma da solução.`; break;
    case "Denúncia anônima": result=`Suspeito descartado: ${revealNonSolutionCard("suspect")}.`; break;
    case "Mandado de busca":
    case "Documento perdido": result=`Local de investigação liberado: ${revealNonSolutionCard("location")}.`; break;
    default:
      result=`Pista revelada: ${revealNonSolutionCard(["Perícia complementar","Objeto esquecido","Arquivo confidencial","Mensagem criptografada","Interrogatório","Ligação misteriosa","Impressão digital","Testemunha anônima"].includes(eventName)?undefined:"suspect")}.`;
  }
  setStatus(`${eventName}: ${result}`);
  $("event-status").textContent=`${eventName}: ${eventDescriptions[eventName]}`;
  addLog(`Evento usado — ${eventName}: ${result}`);
  renderHand();
  renderNotebook();
  render();
}

function accuse() {
  if (gameOver) return;
  $("accusation-summary").textContent = `${$("suspect").value} · ${$("weapon").value} · ${$("location").value}`;
  $("confirm-dialog").showModal();
}

function confirmAccusation() {
  const correct = $("suspect").value === solution.suspect && $("weapon").value === solution.weapon && $("location").value === solution.location;
  if (correct) {
    setStatus("Caso resolvido. A acusação está correta!");
    addLog("VITÓRIA: acusação correta.");
    gameOver=true;
  } else {
    setStatus("Acusação incorreta. Este investigador não poderá acusar novamente.");
    players[currentPlayer].eliminated=true;
    addLog("Acusação incorreta. Investigador eliminado da acusação.");
  }
  endTurn();
}

function endTurn() {
  if (gameOver) return;
  if (players.every(p => p.eliminated)) {
    setStatus("Não há investigadores ativos.");
    $("roll").disabled=true;
    return;
  }
  do {
    currentPlayer=(currentPlayer+1)%players.length;
  } while (players[currentPlayer].eliminated);
  if (currentPlayer === 0) turn++;
  movementLeft=0; rolled=false;
  canGuess=false;
  players[currentPlayer].eventLocationAvailable=false;
  $("dice-a").textContent="—"; $("dice-b").textContent="—";
  $("roll").disabled=false; $("end-turn").disabled=true;
  setStatus("Novo turno. Lance os dados.");
  renderHand();
  render();
}

function setStatus(text) { $("status").textContent=text; }
function addLog(text) { const p=document.createElement("p"); p.textContent=`[${turn.toString().padStart(2,"0")}] ${text}`; $("log").prepend(p); }

$("new-game").addEventListener("click", init);
$("roll").addEventListener("click", rollDice);
$("end-turn").addEventListener("click", endTurn);
$("hypothesis").addEventListener("click", proposeHypothesis);
$("accuse").addEventListener("click", accuse);
$("confirm-accusation").addEventListener("click", confirmAccusation);
document.querySelectorAll(".notebook-tab").forEach(tab => tab.addEventListener("click", () => {
  notebookCategory = tab.dataset.notebook;
  document.querySelectorAll(".notebook-tab").forEach(t => t.classList.remove("active"));
  tab.classList.add("active");
  renderNotebook();
}));
init();
