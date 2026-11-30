// Verifica se o administrador está logado
if (!localStorage.getItem('admin_logado')) {
    window.location.href = 'index.html';
}

function sair() {
    localStorage.removeItem('admin_logado');
    window.location.href = 'index.html';
}

// Controle de navegação entre abas
function abrirAba(idAba) {
    document.querySelectorAll('.aba').forEach(aba => aba.classList.remove('ativa'));
    document.getElementById(idAba).classList.add('ativa');
    carregarTodosDados();
}

// Carrega todos os dados do banco para manter as abas sincronizadas
function carregarTodosDados() {
    listarQuartos();
    listarCamas();
    listarClientes();
    listarAgendamentos();
    listarPagamentos();
}

// --- 1. FUNÇÕES DE QUARTOS E CA ---
async function listarQuartos() {
    const res = await fetch('api.php?acao=listar_quartos');
    const quartos = await res.json();
    const tbody = document.getElementById('tabela-quartos');
    tbody.innerHTML = '';

    quartos.forEach(q => {
        tbody.innerHTML += `
            <tr>
                <td>${q.id}</td>
                <td>${q.identificacao}</td>
                <td>${q.tem_banheiro == 1 ? 'Sim' : 'Não'}</td>
                <td>${q.qtd_banheiros}</td>
                <td>${q.total_camas}</td>
                <td><button onclick="excluirQuarto(${q.id})">Excluir</button></td>
            </tr>
        `;
    });
}

async function adicionarQuarto() {
    const dados = {
        identificacao: document.getElementById('quarto-nome').value,
        tem_banheiro: document.getElementById('quarto-banheiro').value,
        qtd_banheiros: document.getElementById('quarto-qtd-banheiro').value
    };
    await fetch('api.php?acao=salvar_quarto', { method: 'POST', body: JSON.stringify(dados) });
    listarQuartos();
}

async function atualizarInfoQuarto() {
    const dados = {
        id: document.getElementById('ca-quarto-id').value,
        identificacao: document.getElementById('ca-quarto-nome').value,
        tem_banheiro: document.getElementById('ca-banheiro').value,
        qtd_banheiros: document.getElementById('ca-qtd-banheiro').value
    };
    await fetch('api.php?acao=salvar_quarto', { method: 'POST', body: JSON.stringify(dados) });
    alert('Informações do quarto atualizadas!');
    listarQuartos();
}

async function excluirQuarto(id) {
    await fetch('api.php?acao=excluir_quarto', { method: 'POST', body: JSON.stringify({ id }) });
    listarQuartos();
}

// --- 2. FUNÇÕES DE CAMAS ---
async function listarCamas() {
    const res = await fetch('api.php?acao=listar_camas');
    const camas = await res.json();
    const tbody = document.getElementById('tabela-camas');
    tbody.innerHTML = '';

    camas.forEach(c => {
        tbody.innerHTML += `
            <tr>
                <td><strong>${c.id}</strong></td>
                <td>${c.quarto_id} (${c.quarto_nome})</td>
                <td>${c.tipo}</td>
                <td>${c.posicao}</td>
                <td>${c.status.toUpperCase()}</td>
                <td>
                    <button onclick="editarCama(${c.id}, ${c.quarto_id}, '${c.tipo}', '${c.posicao}', '${c.status}')">Editar</button>
                    <button onclick="excluirCama(${c.id})">Excluir</button>
                </td>
            </tr>
        `;
    });
}

function editarCama(id, quarto_id, tipo, posicao, status) {
    document.getElementById('cama-id').value = id;
    document.getElementById('cama-quarto-id').value = quarto_id;
    document.getElementById('cama-tipo').value = tipo;
    document.getElementById('cama-posicao').value = posicao;
    document.getElementById('cama-status').value = status;
}

async function salvarCama() {
    const dados = {
        id: document.getElementById('cama-id').value,
        quarto_id: document.getElementById('cama-quarto-id').value,
        tipo: document.getElementById('cama-tipo').value,
        posicao: document.getElementById('cama-posicao').value,
        status: document.getElementById('cama-status').value
    };
    await fetch('api.php?acao=salvar_cama', { method: 'POST', body: JSON.stringify(dados) });
    document.getElementById('cama-id').value = '';
    listarCamas();
}

async function excluirCama(id) {
    await fetch('api.php?acao=excluir_cama', { method: 'POST', body: JSON.stringify({ id }) });
    listarCamas();
}

// --- 3. FUNÇÕES DE CLIENTES ---
async function listarClientes() {
    const res = await fetch('api.php?acao=listar_clientes');
    const lista = await res.json();
    
    const tbodyAtivos = document.getElementById('tabela-clientes-ativos');
    const tbodyFuturos = document.getElementById('tabela-clientes-futuros');
    tbodyAtivos.innerHTML = '';
    tbodyFuturos.innerHTML = '';

    lista.forEach(item => {
        if (item.status_agendamento === 'ativo') {
            tbodyAtivos.innerHTML += `
                <tr>
                    <td>${item.cliente_id}</td>
                    <td>${item.nome}</td>
                    <td>${item.email}</td>
                    <td>${item.quarto_id || '-'}</td>
                    <td>${item.cama_id || '-'}</td>
                    <td>${item.agendamento_id || '-'}</td>
                </tr>
            `;
        } else if (item.status_agendamento === 'futuro') {
            tbodyFuturos.innerHTML += `
                <tr>
                    <td>${item.cliente_id}</td>
                    <td>${item.nome}</td>
                    <td>${item.email}</td>
                    <td>${item.quarto_id || '-'}</td>
                    <td>${item.cama_id || '-'}</td>
                    <td>${item.data_entrada}</td>
                </tr>
            `;
        } else {
            tbodyFuturos.innerHTML += `
                <tr>
                    <td>${item.cliente_id}</td>
                    <td>${item.nome}</td>
                    <td>${item.email}</td>
                    <td>Sem quarto</td>
                    <td>Sem cama</td>
                    <td>Sem data</td>
                </tr>
            `;
        }
    });
}

async function adicionarCliente() {
    const dados = {
        nome: document.getElementById('cliente-nome').value,
        email: document.getElementById('cliente-email').value
    };
    await fetch('api.php?acao=salvar_cliente', { method: 'POST', body: JSON.stringify(dados) });
    listarClientes();
}

// --- 4. FUNÇÕES DE AGENDAMENTOS ---
async function listarAgendamentos() {
    const res = await fetch('api.php?acao=listar_agendamentos');
    const agendamentos = await res.json();
    const tbody = document.getElementById('tabela-agendamentos');
    tbody.innerHTML = '';

    agendamentos.forEach(a => {
        tbody.innerHTML += `
            <tr>
                <td><strong>${a.id}</strong></td>
                <td>${a.cliente_id}</td>
                <td>${a.cliente_nome}</td>
                <td>${a.camas_ids}</td>
                <td><input type="date" id="ent-${a.id}" value="${a.data_entrada}"></td>
                <td><input type="date" id="sai-${a.id}" value="${a.data_saida}"></td>
                <td>
                    <select id="st-${a.id}">
                        <option value="ativo" ${a.status === 'ativo' ? 'selected' : ''}>Ativo</option>
                        <option value="futuro" ${a.status === 'futuro' ? 'selected' : ''}>Futuro</option>
                    </select>
                </td>
                <td><button onclick="atualizarAgendamento(${a.id})">Salvar Alteração</button></td>
            </tr>
        `;
    });
}

async function criarAgendamento() {
    const camasTexto = document.getElementById('ag-camas-ids').value;
    const camasArray = camasTexto.split(',').map(id => id.trim()).filter(id => id !== '');

    const dados = {
        cliente_id: document.getElementById('ag-cliente-id').value,
        camas_ids: camasArray,
        data_entrada: document.getElementById('ag-entrada').value,
        data_saida: document.getElementById('ag-saida').value,
        status: document.getElementById('ag-status').value
    };

    await fetch('api.php?acao=salvar_agendamento', { method: 'POST', body: JSON.stringify(dados) });
    carregarTodosDados();
}

async function atualizarAgendamento(id) {
    const dados = {
        id: id,
        data_entrada: document.getElementById(`ent-${id}`).value,
        data_saida: document.getElementById(`sai-${id}`).value,
        status: document.getElementById(`st-${id}`).value
    };
    await fetch('api.php?acao=atualizar_agendamento', { method: 'POST', body: JSON.stringify(dados) });
    alert('Agendamento atualizado!');
    carregarTodosDados();
}

// --- 5. FUNÇÕES DE PAGAMENTOS ---
async function listarPagamentos() {
    const res = await fetch('api.php?acao=listar_pagamentos');
    const pagamentos = await res.json();
    const tbody = document.getElementById('tabela-pagamentos');
    tbody.innerHTML = '';

    pagamentos.forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td>${p.id}</td>
                <td>${p.agendamento_id}</td>
                <td>${p.quarto_id}</td>
                <td>${p.cama_id}</td>
                <td>${p.cliente_id} (${p.cliente_nome})</td>
                <td>${p.metodo}</td>
                <td>R$ ${p.valor}</td>
            </tr>
        `;
    });
}

async function registrarPagamento() {
    const dados = {
        agendamento_id: document.getElementById('pag-agendamento-id').value,
        cliente_id: document.getElementById('pag-cliente-id').value,
        cama_id: document.getElementById('pag-cama-id').value,
        metodo: document.getElementById('pag-metodo').value,
        valor: document.getElementById('pag-valor').value
    };
    await fetch('api.php?acao=salvar_pagamento', { method: 'POST', body: JSON.stringify(dados) });
    listarPagamentos();
}

// Inicializa os dados ao abrir o painel
carregarTodosDados();
