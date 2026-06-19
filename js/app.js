import {
  abrirConfiguracaoInicial,
  salvarConfiguracaoInicial,
  selecionarTipoPagamento,
  proximoStepConfig
} from "./configuracaoInicial.js";

import {
  abrirMenu,
  fecharMenu,
  alternarMenu
} from "./menu.js";

import {
  salvarMovimentacoes,
  carregarMovimentacoes,
  carregarConfiguracaoVales
} from "./database.js";

import {
  criarMovimentacaoInicial,
  atualizarTela
} from "./dashboard.js";

import {
  abrirModalAdicionar,
  abrirModalDescontar,
  fecharModal,
  salvarModal
} from "./modal.js";

import {
  fazerLogin,
  criarConta,
  deslogar,
  observarLogin,
  mostrarLogin,
  mostrarCadastro,
  recuperarSenha
} from "./login.js";

import { mostrarToast } from "./toast.js";

let movimentacoes = JSON.parse(localStorage.getItem("movimentacoesRaposa")) || [];
let usuarioAtual = null;
let configVales = null;

function salvarLocal() {
  localStorage.setItem("movimentacoesRaposa", JSON.stringify(movimentacoes));
}

function salvar() {
  salvarLocal();

  if (usuarioAtual) {
    salvarMovimentacoes(usuarioAtual.uid, movimentacoes);
  }
}

if (movimentacoes.length === 0) {
  movimentacoes = criarMovimentacaoInicial();
  salvarLocal();
}

observarLogin((usuario) => {
  const telaLogin = document.getElementById("telaLogin");
  const app = document.getElementById("app");

  if (usuario) {
    usuarioAtual = usuario;

    const nomeUsuario = usuario.displayName || "Usuário";
    const saudacao = document.getElementById("saudacaoUsuario");

    if (saudacao) {
      saudacao.innerText = `Olá, ${nomeUsuario} 👋`;
    }

    carregarConfiguracaoVales(usuario.uid, (configuracao) => {
      if (!configuracao) {
  abrirConfiguracaoInicial();
  telaLogin.style.display = "none";
  app.style.display = "none";
  return;
}

configVales = configuracao;

      carregarMovimentacoes(usuario.uid, (dados) => {
        if (dados) {
          movimentacoes = Array.isArray(dados) ? dados : Object.values(dados);
        } else {
          movimentacoes = [];
          salvar();
        }

        salvarLocal();
       atualizarTela(movimentacoes, configVales);

        telaLogin.style.display = "none";
        app.style.display = "block";
      });
    });

  } else {
    usuarioAtual = null;
    telaLogin.style.display = "flex";
    app.style.display = "none";
  }
});

function atualizarSubtitulo() {
  const subtitulo = document.getElementById("subtituloDinamico");
  const hora = new Date().getHours();

  if (!subtitulo) return;

  if (hora >= 5 && hora < 12) {
    subtitulo.innerText = "Bom dia! Pronto para organizar seus vales?";
  } else if (hora >= 12 && hora < 18) {
    subtitulo.innerText = "Boa tarde! Vamos acompanhar sua próxima quinzena?";
  } else {
    subtitulo.innerText = "Boa noite! Veja como estão seus vales hoje.";
  }
}

atualizarSubtitulo();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("../service-worker.js")
    .then(() => console.log("Service Worker registrado com sucesso!"))
    .catch((erro) => console.log("Erro ao registrar Service Worker:", erro));
}

let eventoInstalacao;

const areaInstalarApp = document.getElementById("areaInstalarApp");
const btnInstalarApp = document.getElementById("btnInstalarApp");

function appJaInstalado() {
  return window.matchMedia("(display-mode: standalone)").matches 
    || window.navigator.standalone === true;
}

if (areaInstalarApp && btnInstalarApp) {
  if (appJaInstalado()) {
    areaInstalarApp.style.display = "none";
  } else {
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      eventoInstalacao = event;
      areaInstalarApp.style.display = "block";
    });
  }

  btnInstalarApp.addEventListener("click", async () => {
    if (!eventoInstalacao) return;

    eventoInstalacao.prompt();

    const resultado = await eventoInstalacao.userChoice;

    if (resultado.outcome === "accepted") {
      areaInstalarApp.style.display = "none";
    }

    eventoInstalacao = null;
  });

  window.addEventListener("appinstalled", () => {
    areaInstalarApp.style.display = "none";
  });
}

function resetarSistema() {
  const confirmar = confirm("Tem certeza que deseja resetar tudo?");

  if (confirmar) {
    movimentacoes = criarMovimentacaoInicial();
    salvar();
    atualizarTela(movimentacoes, configVales);
    mostrarToast("Sistema resetado com sucesso!");
  }
}

window.abrirMenu = abrirMenu;
window.fecharMenu = fecharMenu;
window.alternarMenu = alternarMenu;

window.salvarModal = () => salvarModal(movimentacoes, salvar, atualizarTela, configVales);
window.fecharModal = fecharModal;
window.abrirModalAdicionar = abrirModalAdicionar;
window.abrirModalDescontar = abrirModalDescontar;

window.fazerLogin = fazerLogin;
window.criarConta = () => criarConta(movimentacoes);
window.deslogar = deslogar;
window.mostrarLogin = mostrarLogin;
window.mostrarCadastro = mostrarCadastro;

window.resetarSistema = resetarSistema;

window.recuperarSenha = recuperarSenha;

window.selecionarTipoPagamento = selecionarTipoPagamento;
window.proximoStepConfig = proximoStepConfig;
window.salvarConfiguracaoInicial = () => {
  if (!usuarioAtual) return;

  salvarConfiguracaoInicial(usuarioAtual.uid, (configuracao) => {
    configVales = configuracao;

    movimentacoes = [
      {
        tipo: "entrada",
        valor: configuracao.totalInicial,
        data: new Date().toISOString().split("T")[0],
        descricao: "Valor inicial dos vales"
      }
    ];

    salvar();
    atualizarTela(movimentacoes, configVales);

    document.getElementById("app").style.display = "block";
    document.getElementById("configInicial").classList.add("escondido");
  });
};