// aplicacao.js — Agenda do Salão (armazenamento no localStorage)
const STORAGE_KEY = 'clientesSalao_v3';

const $ = sel => document.querySelector(sel);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);

// Referencia
const tabCadastro = $('#tab-cadastro');
const tabConsulta = $('#tab-consulta');
const paneCadastro = $('#pane-cadastro');
const paneConsulta = $('#pane-consulta');

const tituloInput = $('#titulo');
const nomeInput = $('#nome');
const numeroInput = $('#numero');
const dataInput = $('#dataCorte');
const horaInput = $('#horaCorte');
const descricaoInput = $('#descricao');
const valorInput = $('#valor');

const salvarBtn = $('#salvarBtn');
const limparBtn = $('#limparBtn');
const listaEl = $('#lista');
const searchInput = $('#search');
const refreshBtn = $('#refreshBtn');

// Formatação da data
function formatarDataBR(isoDate){
    if(!isoDate) return '';
    const [ano, mes, dia] = isoDate.split("-");
    return `${dia}/${mes}/${ano}`;
}

// Alternar entre abas
tabCadastro.addEventListener('click', () => {
  tabCadastro.classList.add('active');
  tabConsulta.classList.remove('active');
  paneCadastro.classList.remove('hidden');
  paneConsulta.classList.add('hidden');
});

tabConsulta.addEventListener('click', () => {
  tabConsulta.classList.add('active');
  tabCadastro.classList.remove('active');
  paneConsulta.classList.remove('hidden');
  paneCadastro.classList.add('hidden');
  renderList();
});

// Para carregar clientes do localStorage
function loadClients(){
  try{
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  }catch(e){
    return [];
  }
}

function saveClients(list){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// Salvar novo cadastro
salvarBtn.addEventListener('click', () => {
  if(!nomeInput.value.trim() || !dataInput.value){
    alert('Preencha Nome e Data do Corte.');
    return;
  }

  const clients = loadClients();
  const cliente = {
    id: uid(),
    titulo: tituloInput.value.trim(),
    nome: nomeInput.value.trim(),
    numero: numeroInput.value.trim(),
    dataCorte: dataInput.value,
    horaCorte: horaInput.value,
    descricao: descricaoInput.value.trim(),
    valor: (valorInput.value ? Number(valorInput.value).toFixed(2) : '0.00'),
    concluded: false,
    createdAt: new Date().toISOString()
  };

  clients.push(cliente);
  saveClients(clients);
  clearForm();
  alert('Cadastro salvo!');
});

// Limpar o formulário
function clearForm(){
  tituloInput.value = '';
  nomeInput.value = '';
  numeroInput.value = '';
  dataInput.value = '';
  horaInput.value = '';
  descricaoInput.value = '';
  valorInput.value = '';
}

// Renderizar lista de clientes
function renderList(){
  const clients = loadClients();
  const q = (searchInput.value || '').toLowerCase();
  const today = new Date().toISOString().slice(0,10);

  listaEl.innerHTML = '';

  clients
  .filter(c => !q || c.nome.toLowerCase().includes(q) || c.numero.toLowerCase().includes(q))
  .sort((a,b) => a.dataCorte.localeCompare(b.dataCorte))
  .forEach(c => {

    const isConcluded = c.concluded;
    const isLate = (!isConcluded && c.dataCorte < today);
    const isToday = (c.dataCorte === today);

    const item = document.createElement('div');
    item.className = 'client';
    if(isConcluded) item.classList.add('concluded');
    if(isLate) item.classList.add('late');

    const left = document.createElement('div');
    left.className = 'left';

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = c.nome[0].toUpperCase();

    const meta = document.createElement('div');
    meta.className = 'meta';

    const nameEl = document.createElement('div');
    nameEl.className = 'name';
    nameEl.textContent = c.nome + (isLate ? ' • ATRASADO' : '');

    const subEl = document.createElement('div');
    subEl.className = 'sub';
    
    const dataBR = formatarDataBR(c.dataCorte);
    const hojeTXT = isToday ? ' • Hoje' : '';

    subEl.textContent =
      (c.numero ? c.numero + ' • ' : '') +
      dataBR +
      (c.horaCorte ? ' às ' + c.horaCorte : '') +
      hojeTXT +
      (c.titulo ? ' • ' + c.titulo : '');

    meta.appendChild(nameEl);
    meta.appendChild(subEl);
    left.appendChild(avatar);
    left.appendChild(meta);

    const right = document.createElement('div');
    right.className = 'right';

    const price = document.createElement('div');
    price.className = 'price';
    price.textContent = 'R$ ' + c.valor;

    const btnConcl = document.createElement('button');
    btnConcl.className = 'btn-sm btn-complete';
    btnConcl.textContent = c.concluded ? 'Concluído' : 'Concluir';
    btnConcl.addEventListener('click', () => toggleConcluded(c.id));

    const btnDel = document.createElement('button');
    btnDel.className = 'btn-sm btn-delete';
    btnDel.textContent = 'Excluir';
    btnDel.addEventListener('click', () => removeClient(c.id));

    right.appendChild(price);
    right.appendChild(btnConcl);
    right.appendChild(btnDel);

    item.appendChild(left);
    item.appendChild(right);

    listaEl.appendChild(item);
  });
}

// Marcar ou desmarcar como concluído
function toggleConcluded(id){
  const clients = loadClients();
  const idx = clients.findIndex(c => c.id === id);
  if(idx === -1) return;
  clients[idx].concluded = !clients[idx].concluded;
  saveClients(clients);
  renderList();
}

// Deletar cliente
function removeClient(id){
  if(!confirm('Excluir este cadastro?')) return;
  let clients = loadClients();
  clients = clients.filter(c => c.id !== id);
  saveClients(clients);
  renderList();
}

// Pesquisar
searchInput.addEventListener('input', () => renderList());
refreshBtn.addEventListener('click', () => renderList());