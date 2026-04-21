// FIREBASE
var firebaseConfig = {
  databaseURL: "https://la-climatizacao-e-eletrica-default-rtdb.firebaseio.com/"
};

firebase.initializeApp(firebaseConfig);
var db = firebase.database();

let pedidos = {};
let gastos = {};

db.ref("pedidos").on("value", snapshot => {
  pedidos = snapshot.val() || {};
  atualizar();
});

db.ref("gastos").on("value", snapshot => {
  gastos = snapshot.val() || {};
  atualizar();
});

function formatarData(data) {
  if (!data) return "";
  return new Date(data).toLocaleDateString("pt-BR");
}

function addPedido() {
  let cliente = document.getElementById("cliente").value;
  let servico = document.getElementById("servico").value;
  let valor = parseFloat(document.getElementById("valorPedido").value);
  let responsavel = document.getElementById("responsavel").value;
  let status = document.getElementById("status").value;
  let data = document.getElementById("dataPedido").value;

  if (!cliente || !valor) return;

  db.ref("pedidos").push({
    cliente, servico, valor, responsavel, status, data
  });
}

function addGasto() {
  let desc = document.getElementById("descGasto").value;
  let valor = parseFloat(document.getElementById("valorGasto").value);
  let quem = document.getElementById("quemPagou").value;
  let data = document.getElementById("dataGasto").value;

  if (!desc || !valor) return;

  db.ref("gastos").push({
    desc, valor, quem, data
  });
}

// EDITAR GASTO (ÚNICO BOTÃO)
function editarGasto(id) {
  let g = gastos[id];

  let novaDesc = prompt("Descrição:", g.desc);
  let novoValor = prompt("Valor (coloque 0 para apagar):", g.valor);

  if (parseFloat(novoValor) === 0) {
    db.ref("gastos/" + id).remove();
  } else {
    db.ref("gastos/" + id).update({
      desc: novaDesc,
      valor: parseFloat(novoValor)
    });
  }
}

function deletarPedido(id) {
  db.ref("pedidos/" + id).remove();
}

function editarPedido(id) {
  let p = pedidos[id];

  let novoCliente = prompt("Cliente:", p.cliente);
  let novoValor = prompt("Valor:", p.valor);

  db.ref("pedidos/" + id).update({
    cliente: novoCliente,
    valor: parseFloat(novoValor)
  });
}

function atualizar() {

  let listaPedidos = document.getElementById("listaPedidos");
  let listaGastos = document.getElementById("listaGastos");

  listaPedidos.innerHTML = "";
  listaGastos.innerHTML = "";

  let totalFat = 0;
  let totalGasto = 0;
  let antonio = 0;
  let lucas = 0;

  for (let id in pedidos) {
    let p = pedidos[id];

    if (p.status === "Pago") {
      totalFat += p.valor;

      if (p.responsavel === "Antônio") antonio += p.valor;
      else lucas += p.valor;
    }

    listaPedidos.innerHTML += `
      <li>
      <b>${p.cliente}</b> | ${p.servico}<br>
      R$${p.valor} | ${p.responsavel} | ${p.status}<br>
      📅 ${formatarData(p.data)}<br>

      <button onclick="editarPedido('${id}')">Editar</button>
      <button onclick="deletarPedido('${id}')">Apagar</button>
      </li>
    `;
  }

  for (let id in gastos) {
    let g = gastos[id];

    totalGasto += g.valor;

    if (g.quem === "Antônio") antonio -= g.valor;
    else lucas -= g.valor;

    listaGastos.innerHTML += `
      <li>
      ${g.desc} - R$${g.valor}<br>
      ${g.quem} | 📅 ${formatarData(g.data)}<br>

      <button onclick="editarGasto('${id}')">Editar</button>
      </li>
    `;
  }

  document.getElementById("fat").innerText = totalFat.toFixed(2);
  document.getElementById("gasto").innerText = totalGasto.toFixed(2);
  document.getElementById("liq").innerText = (totalFat - totalGasto).toFixed(2);
  document.getElementById("antonio").innerText = antonio.toFixed(2);
  document.getElementById("lucas").innerText = lucas.toFixed(2);
}

function pesquisar() {
  let nome = document.getElementById("buscaCliente").value.toLowerCase();
  let data = document.getElementById("buscaData").value;

  let resultado = document.getElementById("resultadoBusca");
  resultado.innerHTML = "";

  for (let id in pedidos) {
    let p = pedidos[id];

    if (
      p.status === "Pago" &&
      (p.cliente.toLowerCase().includes(nome) || !nome) &&
      (p.data === data || !data)
    ) {
      resultado.innerHTML += `
        <li>
        <b>${p.cliente}</b> | ${p.servico}<br>
        R$${p.valor} | ${p.responsavel}<br>
        📅 ${formatarData(p.data)}
        </li>
      `;
    }
  }
}