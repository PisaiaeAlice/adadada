const STORAGE_APORTES = "pc_tracker_aportes_2027";
const STORAGE_PECAS = "pc_tracker_pecas_2027";
const API_URL = "http://127.0.0.1:8000/api/precos";

const MESES_PADRAO = [
  { mes: "Janeiro", aporte: 800, obs: "Mês cheio" },
  { mes: "Fevereiro", aporte: 800, obs: "Mês cheio" },
  { mes: "Março", aporte: 800, obs: "Mês cheio" },
  { mes: "Abril", aporte: 600, obs: "R$ 200 Páscoa" },
  { mes: "Maio", aporte: 800, obs: "Mês cheio" },
  { mes: "Junho", aporte: 600, obs: "R$ 200 Dia dos Namorados" },
  { mes: "Julho", aporte: 800, obs: "Mês cheio" },
  { mes: "Agosto", aporte: 800, obs: "Mês cheio" },
  { mes: "Setembro", aporte: 800, obs: "Mês cheio" },
  { mes: "Outubro", aporte: 600, obs: "R$ 200 Aniv. Namoro" },
  { mes: "Novembro", aporte: 800, obs: "Mês cheio" },
  { mes: "Dezembro", aporte: 600, obs: "R$ 200 Natal" },
];

const PECAS_PADRAO = [
  {
    id: "monitor",
    nome: 'Monitor Gamer 24" IPS 180Hz',
    mes_alvo: "Janeiro",
    loja: "Pichau / KaBuM",
    preco_pix: 800.0,
    url: "",
  },
  {
    id: "gpu",
    nome: "Placa de Vídeo RX 7600 8GB",
    mes_alvo: "Abril",
    loja: "Pichau / Terabyte",
    preco_pix: 2150.0,
    url: "",
  },
  {
    id: "gabinete_fonte",
    nome: "Gabinete SuperFrame Vhagar + Fonte MSI MAG A650BN",
    mes_alvo: "Maio",
    loja: "Terabyte / KaBuM",
    preco_pix: 750.0,
    url: "",
  },
  {
    id: "ssd",
    nome: "SSD Kingston NV3 1TB NVMe",
    mes_alvo: "Julho",
    loja: "KaBuM / Terabyte",
    preco_pix: 790.0,
    url: "",
  },
  {
    id: "kit_am4",
    nome: "Kit AM4 (Ryzen 5 5600 + B550M + 2x8GB DDR4) + Fans",
    mes_alvo: "Setembro",
    loja: "Pichau / Terabyte",
    preco_pix: 2310.0,
    url: "",
  },
];

let aportes = carregarJSON(STORAGE_APORTES, MESES_PADRAO);
let pecas = carregarJSON(STORAGE_PECAS, PECAS_PADRAO);

function carregarJSON(key, fallback) {
  const salvo = localStorage.getItem(key);
  if (salvo) {
    try {
      return JSON.parse(salvo);
    } catch {}
  }
  return fallback.map((item) => ({ ...item }));
}

function salvarJSON(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function brl(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function renderTabelaMeses() {
  const tbody = document.getElementById("tabela-meses");
  tbody.innerHTML = "";

  let caixa = 0;
  let totalAportado = 0;
  let totalGasto = 0;

  aportes.forEach((item, idx) => {
    const pecaDoMes = pecas.find((p) => p.mes_alvo === item.mes);
    const preco = pecaDoMes ? Number(pecaDoMes.preco_pix) : 0;

    totalAportado += Number(item.aporte) || 0;
    caixa += Number(item.aporte) || 0;

    let statusHtml = `<span class="badge neutral">Guardar (CDI)</span>`;

    if (pecaDoMes) {
      totalGasto += preco;
      if (caixa >= preco) {
        caixa -= preco;
        statusHtml = `<span class="badge ok">Compra garantida</span>`;
      } else {
        const falta = preco - caixa;
        statusHtml = `<span class="badge fail">Faltam ${brl(falta)}</span>`;
      }
    }

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${item.mes}</strong></td>
      <td>
        <input type="number" step="10" min="0" value="${item.aporte}" data-idx="${idx}" />
      </td>
      <td style="color: var(--muted)">${item.obs}</td>
      <td>${pecaDoMes ? pecaDoMes.nome : "Guardar (Caixinha 100% CDI)"}</td>
      <td>${pecaDoMes ? brl(preco) : "—"}</td>
      <td><strong>${brl(caixa)}</strong></td>
      <td>${statusHtml}</td>
    `;

    tr.querySelector("input").addEventListener("input", (e) => {
      aportes[idx].aporte = Number(e.target.value) || 0;
      salvarJSON(STORAGE_APORTES, aportes);
      renderTabelaMeses();
    });

    tbody.appendChild(tr);
  });

  document.getElementById("sum-aporte").textContent = brl(totalAportado);
  document.getElementById("sum-gasto").textContent = brl(totalGasto);
  const saldoEl = document.getElementById("sum-saldo");
  saldoEl.textContent = brl(caixa);
  saldoEl.style.color = caixa >= 0 ? "var(--accent)" : "var(--danger)";
}

function renderPecas() {
  const tbody = document.getElementById("tabela-pecas");
  tbody.innerHTML = "";

  pecas.forEach((p, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.nome}</td>
      <td>${p.mes_alvo}</td>
      <td><input type="text" value="${p.loja || ""}" class="in-loja" /></td>
      <td><input type="number" step="0.01" value="${p.preco_pix}" class="in-preco" /></td>
      <td><input type="url" placeholder="https://..." value="${p.url || ""}" class="in-url" /></td>
      <td><button class="secondary btn-save">Salvar</button></td>
    `;

    tr.querySelector(".btn-save").addEventListener("click", () => {
      pecas[idx].loja = tr.querySelector(".in-loja").value;
      pecas[idx].preco_pix = Number(tr.querySelector(".in-preco").value) || 0;
      pecas[idx].url = tr.querySelector(".in-url").value.trim();
      salvarJSON(STORAGE_PECAS, pecas);
      renderTabelaMeses();
      const status = document.getElementById("sum-updated");
      status.textContent = "Salvo localmente " + new Date().toLocaleTimeString("pt-BR");
    });

    tbody.appendChild(tr);
  });
}

async function sincronizarAPI() {
  const statusEl = document.getElementById("sum-updated");
  try {
    const resp = await fetch(API_URL + "?forcar=true");
    if (!resp.ok) throw new Error("API offline");
    const data = await resp.json();
    if (Array.isArray(data.pecas)) {
      pecas = data.pecas;
      salvarJSON(STORAGE_PECAS, pecas);
      renderPecas();
      renderTabelaMeses();
      statusEl.textContent = "API sincronizada " + new Date().toLocaleTimeString("pt-BR");
    }
  } catch {
    statusEl.textContent = "API local offline (modo GitHub Pages)";
  }
}

document.getElementById("btn-sync").addEventListener("click", sincronizarAPI);
document.getElementById("btn-reset").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_APORTES);
  localStorage.removeItem(STORAGE_PECAS);
  aportes = MESES_PADRAO.map((m) => ({ ...m }));
  pecas = PECAS_PADRAO.map((p) => ({ ...p }));
  renderPecas();
  renderTabelaMeses();
  document.getElementById("sum-updated").textContent = "GitHub Pages (Local)";
});

renderPecas();
renderTabelaMeses();
