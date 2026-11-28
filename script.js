// ==========================================================
// Planejador de coreografias - Semana 3 (Passo 1)
// JavaScript puro, sem bibliotecas.
// ==========================================================

// ----------------------------------------------------------
// 1. DADOS (a "fonte da verdade")
//
// Cada cena é um objeto com um nome e as posições (x, y) de
// cada bailarino, em % do palco. A chave de cada posição é o
// id do bailarino (o mesmo valor do atributo data-id da bolinha).
//
// A tela só mostra o que está aqui. Quando algo muda, atualizamos
// primeiro os dados e depois a tela.
// ----------------------------------------------------------
const cenas = [
  {
    nome: "Entrada",
    posicoes: {
      b1: { x: 30, y: 35 },
      b2: { x: 70, y: 35 },
      b3: { x: 40, y: 70 },
      b4: { x: 60, y: 70 }
    }
  },
  {
    nome: "Formação em V",
    posicoes: {
      b1: { x: 15, y: 20 },
      b2: { x: 85, y: 20 },
      b3: { x: 33, y: 52 },
      b4: { x: 67, y: 52 }
    }
  },
  {
    nome: "Final",
    posicoes: {
      b1: { x: 20, y: 50 },
      b2: { x: 40, y: 50 },
      b3: { x: 60, y: 50 },
      b4: { x: 80, y: 50 }
    }
  }
];

let indiceCenaAtiva = 0;       // posição da cena ativa dentro do array "cenas"
let contadorBailarinos = 4;    // já existem b1 a b4; os novos serão b5, b6...
let animando = false;          // true enquanto a transição está rodando
const DURACAO_TRANSICAO = 1000; // em milissegundos


// ----------------------------------------------------------
// 2. PEGANDO OS ELEMENTOS DA PÁGINA
// ----------------------------------------------------------
const formulario = document.querySelector(".form-bailarino");
const campoNome = document.querySelector("#nome");
const campoCor = document.querySelector("#cor");
const listaBailarinos = document.querySelector(".lista-bailarinos");
const palco = document.querySelector(".palco");
const listaCenas = document.querySelector(".lista-cenas");
const botaoNovaCena = document.querySelector(".nova-cena");
const botaoPlay = document.querySelector(".botao-play");


// ----------------------------------------------------------
// 3. FUNÇÕES AUXILIARES
// ----------------------------------------------------------

// "Ana Paula Souza" -> "AS" (primeira letra do primeiro e do último nome)
function pegarIniciais(nome) {
  const palavras = nome.trim().split(/\s+/);
  let iniciais = palavras[0][0];

  if (palavras.length > 1) {
    iniciais += palavras[palavras.length - 1][0];
  }

  return iniciais.toUpperCase();
}

// Escolhe letra escura ou clara conforme o brilho da cor de fundo
function corDoTexto(corHex) {
  const r = parseInt(corHex.slice(1, 3), 16);
  const g = parseInt(corHex.slice(3, 5), 16);
  const b = parseInt(corHex.slice(5, 7), 16);
  const brilho = (r * 299 + g * 587 + b * 114) / 1000; // 0 (escuro) a 255 (claro)

  return brilho > 140 ? "#1a1424" : "#ffffff";
}


// ----------------------------------------------------------
// 4. MOSTRAR UMA CENA NA TELA
// ----------------------------------------------------------

// Lê as posições da cena ativa e move cada bolinha para lá
function mostrarPosicoesDaCenaAtiva() {
  const posicoes = cenas[indiceCenaAtiva].posicoes;

  palco.querySelectorAll(".marca").forEach(function (marca) {
    const posicao = posicoes[marca.dataset.id]; // ex.: posicoes["b1"] -> { x: 30, y: 35 }
    if (!posicao) return;

    marca.style.left = posicao.x + "%";
    marca.style.top = posicao.y + "%";
  });
}

// Deixa a classe "ativa" só no botão da cena ativa
function marcarBotaoAtivo() {
  const botoes = listaCenas.querySelectorAll(".cena");

  botoes.forEach(function (botao, indice) {
    // toggle(classe, condição): liga a classe se for true, desliga se for false
    botao.classList.toggle("ativa", indice === indiceCenaAtiva);
  });
}

// O Play só funciona se existir uma próxima cena e nada estiver animando
function atualizarBotaoPlay() {
  const ehUltimaCena = indiceCenaAtiva >= cenas.length - 1;
  botaoPlay.disabled = animando || ehUltimaCena;
}

// Muda a cena ativa: atualiza botões, bolinhas e botão Play
function irParaCena(indice) {
  indiceCenaAtiva = indice;
  marcarBotaoAtivo();
  mostrarPosicoesDaCenaAtiva();
  atualizarBotaoPlay();
}


// ----------------------------------------------------------
// 5. BOTÕES DE CENA
// ----------------------------------------------------------

// Cria o botão de uma cena e coloca na barra inferior
function criarBotaoDeCena(indice) {
  const item = document.createElement("li");
  const botao = document.createElement("button");

  botao.type = "button";
  botao.className = "cena";
  botao.textContent = cenas[indice].nome;

  botao.addEventListener("click", function () {
    if (animando) return; // não troca de cena no meio da animação
    irParaCena(indice);
  });

  item.append(botao);
  listaCenas.append(item);
}

// Cria um botão para cada cena que já existe nos dados
cenas.forEach(function (cena, indice) {
  criarBotaoDeCena(indice);
});

// "+ Nova cena": começa como cópia da cena ativa
botaoNovaCena.addEventListener("click", function () {
  if (animando) return;

  const cenaAtual = cenas[indiceCenaAtiva];

  const novaCena = {
    nome: "Cena " + (cenas.length + 1),
    // JSON.parse(JSON.stringify(...)) cria uma cópia independente.
    // Sem isso, as duas cenas dividiriam os mesmos objetos
    // e mexer em uma mudaria a outra.
    posicoes: JSON.parse(JSON.stringify(cenaAtual.posicoes))
  };

  cenas.push(novaCena);
  criarBotaoDeCena(cenas.length - 1);
  irParaCena(cenas.length - 1);

  // Se a barra tiver muitas cenas, rola até o novo botão
  listaCenas.lastElementChild.scrollIntoView({ block: "nearest", inline: "nearest" });
});


// ----------------------------------------------------------
// 6. CADASTRO DE BAILARINOS
// ----------------------------------------------------------
formulario.addEventListener("submit", function (evento) {
  evento.preventDefault(); // não recarrega a página

  const nome = campoNome.value.trim();
  const cor = campoCor.value; // ex.: "#f0728f"

  if (nome === "") {
    campoNome.focus();
    return;
  }

  // 6.1 Id único para este bailarino: "b5", "b6"...
  contadorBailarinos++;
  const id = "b" + contadorBailarinos;

  // 6.2 Posição inicial (a mesma em todas as cenas)
  const quantidade = palco.querySelectorAll(".marca").length;
  const posicaoInicial = { x: 20 + ((quantidade * 10) % 60), y: 50 };

  // Todas as cenas passam a conhecer o novo bailarino
  cenas.forEach(function (cena) {
    cena.posicoes[id] = { x: posicaoInicial.x, y: posicaoInicial.y };
  });

  // 6.3 Item da lista lateral
  const item = document.createElement("li");
  item.style.setProperty("--cor", cor);

  const bolinhaLista = document.createElement("span");
  bolinhaLista.className = "bolinha";

  item.append(bolinhaLista, nome);
  listaBailarinos.append(item);

  // 6.4 Bolinha no palco
  const marca = document.createElement("div");
  marca.className = "marca";
  marca.dataset.id = id; // liga a bolinha aos dados das cenas
  marca.textContent = pegarIniciais(nome);
  marca.style.setProperty("--cor", cor);
  marca.style.color = corDoTexto(cor);
  palco.append(marca);

  // Coloca a bolinha na posição da cena ativa
  mostrarPosicoesDaCenaAtiva();

  campoNome.value = "";
  campoNome.focus();
});


// ----------------------------------------------------------
// 7. ARRASTAR E SOLTAR (eventos de mouse)
//   mousedown -> pega a bolinha
//   mousemove -> a bolinha acompanha o mouse
//   mouseup   -> solta
// A novidade: a cada movimento, a nova posição também é
// salva nos dados da cena ativa.
// ----------------------------------------------------------
let marcaArrastada = null; // null = ninguém sendo arrastado
let deslocX = 0;           // distância do clique até o centro da bolinha
let deslocY = 0;

palco.addEventListener("mousedown", function (evento) {
  if (evento.button !== 0) return; // só o botão esquerdo
  if (animando) return;            // não arrasta durante a transição

  const marca = evento.target.closest(".marca");
  if (!marca) return;

  evento.preventDefault(); // evita selecionar texto

  marcaArrastada = marca;
  marca.classList.add("arrastando");

  const caixa = marca.getBoundingClientRect();
  deslocX = evento.clientX - (caixa.left + caixa.width / 2);
  deslocY = evento.clientY - (caixa.top + caixa.height / 2);
});

document.addEventListener("mousemove", function (evento) {
  if (!marcaArrastada) return;

  const limites = palco.getBoundingClientRect();
  const raio = marcaArrastada.offsetWidth / 2;

  // Posição do mouse dentro do palco, em pixels
  let x = evento.clientX - deslocX - limites.left;
  let y = evento.clientY - deslocY - limites.top;

  // Mantém a bolinha inteira dentro do palco
  x = Math.max(raio, Math.min(x, limites.width - raio));
  y = Math.max(raio, Math.min(y, limites.height - raio));

  // Converte pixels em porcentagem
  const porcentagemX = (x / limites.width) * 100;
  const porcentagemY = (y / limites.height) * 100;

  // Atualiza a tela...
  marcaArrastada.style.left = porcentagemX + "%";
  marcaArrastada.style.top = porcentagemY + "%";

  // ...e salva nos dados da cena ativa
  cenas[indiceCenaAtiva].posicoes[marcaArrastada.dataset.id] = {
    x: porcentagemX,
    y: porcentagemY
  };
});

document.addEventListener("mouseup", function () {
  if (!marcaArrastada) return;

  marcaArrastada.classList.remove("arrastando");
  marcaArrastada = null;
});


// ----------------------------------------------------------
// 8. TRANSIÇÃO / PLAY
// Anima os bailarinos da cena atual até a próxima cena.
//
// A animação é feita pelo CSS (transition em left e top).
// O JavaScript só: liga a classe "animando", troca para a
// próxima cena (o que muda left/top) e, quando o tempo acaba,
// desliga a classe.
// ----------------------------------------------------------
botaoPlay.addEventListener("click", function () {
  const proximaCena = indiceCenaAtiva + 1;

  if (animando || proximaCena >= cenas.length) return;

  animando = true;
  palco.style.setProperty("--duracao", DURACAO_TRANSICAO + "ms"); // o CSS usa este valor
  palco.classList.add("animando");

  irParaCena(proximaCena); // as bolinhas deslizam para as novas posições

  // Quando o tempo da animação termina, volta ao modo normal
  setTimeout(function () {
    palco.classList.remove("animando");
    animando = false;
    atualizarBotaoPlay();
  }, DURACAO_TRANSICAO);
});


// ----------------------------------------------------------
// 9. INÍCIO
// Mostra a primeira cena assim que a página abre.
// ----------------------------------------------------------
irParaCena(0);