<?php
header('Content-Type: application/json');
require 'conexao.php';

$acao = $_GET['acao'] ?? '';
$dados = json_decode(file_get_contents('php://input'), true);

// 1. LOGIN DO ADMINISTRADOR
if ($acao === 'login') {
    $stmt = $pdo->prepare("SELECT * FROM administradores WHERE email = ? AND senha = ?");
    $stmt->execute([$dados['email'], $dados['senha']]);
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($admin) {
        echo json_encode(['sucesso' => true, 'admin_id' => $admin['id']]);
    } else {
        echo json_encode(['sucesso' => false, 'mensagem' => 'E-mail ou senha inválidos.']);
    }
    exit;
}

// 2. CRUD DE QUARTOS (E INFORMAÇÕES DO QUARTO / CA)
if ($acao === 'listar_quartos') {
    $sql = "SELECT q.*, (SELECT COUNT(*) FROM camas c WHERE c.quarto_id = q.id) as total_camas FROM quartos q";
    echo json_encode($pdo->query($sql)->fetchAll(PDO::FETCH_ASSOC));
}

if ($acao === 'salvar_quarto') {
    if (!empty($dados['id'])) {
        $stmt = $pdo->prepare("UPDATE quartos SET identificacao = ?, tem_banheiro = ?, qtd_banheiros = ? WHERE id = ?");
        $stmt->execute([$dados['identificacao'], $dados['tem_banheiro'], $dados['qtd_banheiros'], $dados['id']]);
    } else {
        $stmt = $pdo->prepare("INSERT INTO quartos (identificacao, tem_banheiro, qtd_banheiros) VALUES (?, ?, ?)");
        $stmt->execute([$dados['identificacao'], $dados['tem_banheiro'], $dados['qtd_banheiros']]);
    }
    echo json_encode(['sucesso' => true]);
}

if ($acao === 'excluir_quarto') {
    $stmt = $pdo->prepare("DELETE FROM quartos WHERE id = ?");
    $stmt->execute([$dados['id']]);
    echo json_encode(['sucesso' => true]);
}

// 3. CRUD DE CAMAS
if ($acao === 'listar_camas') {
    $sql = "SELECT c.*, q.identificacao as quarto_nome FROM camas c JOIN quartos q ON c.quarto_id = q.id ORDER BY c.id ASC";
    echo json_encode($pdo->query($sql)->fetchAll(PDO::FETCH_ASSOC));
}

if ($acao === 'salvar_cama') {
    if (!empty($dados['id'])) {
        $stmt = $pdo->prepare("UPDATE camas SET quarto_id = ?, tipo = ?, posicao = ?, status = ? WHERE id = ?");
        $stmt->execute([$dados['quarto_id'], $dados['tipo'], $dados['posicao'], $dados['status'], $dados['id']]);
    } else {
        $stmt = $pdo->prepare("INSERT INTO camas (quarto_id, tipo, posicao, status) VALUES (?, ?, ?, ?)");
        $stmt->execute([$dados['quarto_id'], $dados['tipo'], $dados['posicao'], $dados['status']]);
    }
    echo json_encode(['sucesso' => true]);
}

if ($acao === 'excluir_cama') {
    $stmt = $pdo->prepare("DELETE FROM camas WHERE id = ?");
    $stmt->execute([$dados['id']]);
    echo json_encode(['sucesso' => true]);
}

// 4. CRUD DE CLIENTES
if ($acao === 'listar_clientes') {
    $sql = "SELECT c.id as cliente_id, c.nome, c.email, 
                   a.id as agendamento_id, a.status as status_agendamento, a.data_entrada, a.data_saida,
                   cm.id as cama_id, q.id as quarto_id, q.identificacao as quarto_nome
            FROM clientes c
            LEFT JOIN agendamentos a ON a.cliente_id = c.id
            LEFT JOIN agendamento_camas ac ON ac.agendamento_id = a.id
            LEFT JOIN camas cm ON cm.id = ac.cama_id
            LEFT JOIN quartos q ON q.id = cm.quarto_id
            ORDER BY c.id DESC";
    echo json_encode($pdo->query($sql)->fetchAll(PDO::FETCH_ASSOC));
}

if ($acao === 'salvar_cliente') {
    $stmt = $pdo->prepare("INSERT INTO clientes (nome, email) VALUES (?, ?)");
    $stmt->execute([$dados['nome'], $dados['email']]);
    echo json_encode(['sucesso' => true]);
}

// 5. CRUD DE AGENDAMENTOS
if ($acao === 'listar_agendamentos') {
    $sql = "SELECT a.*, c.nome as cliente_nome, 
                   GROUP_CONCAT(ac.cama_id SEPARATOR ', ') as camas_ids
            FROM agendamentos a
            JOIN clientes c ON a.cliente_id = c.id
            LEFT JOIN agendamento_camas ac ON ac.agendamento_id = a.id
            GROUP BY a.id ORDER BY a.id DESC";
    echo json_encode($pdo->query($sql)->fetchAll(PDO::FETCH_ASSOC));
}

if ($acao === 'salvar_agendamento') {
    $stmt = $pdo->prepare("INSERT INTO agendamentos (cliente_id, data_entrada, data_saida, status) VALUES (?, ?, ?, ?)");
    $stmt->execute([$dados['cliente_id'], $dados['data_entrada'], $dados['data_saida'], $dados['status']]);
    $agendamento_id = $pdo->lastInsertId();

    foreach ($dados['camas_ids'] as $cama_id) {
        $stmtCama = $pdo->prepare("INSERT INTO agendamento_camas (agendamento_id, cama_id) VALUES (?, ?)");
        $stmtCama->execute([$agendamento_id, $cama_id]);

        if ($dados['status'] === 'ativo') {
            $pdo->prepare("UPDATE camas SET status = 'ocupada' WHERE id = ?")->execute([$cama_id]);
        }
    }
    echo json_encode(['sucesso' => true, 'agendamento_id' => $agendamento_id]);
}

if ($acao === 'atualizar_agendamento') {
    $stmt = $pdo->prepare("UPDATE agendamentos SET data_entrada = ?, data_saida = ?, status = ? WHERE id = ?");
    $stmt->execute([$dados['data_entrada'], $dados['data_saida'], $dados['status'], $dados['id']]);
    echo json_encode(['sucesso' => true]);
}

// 6. CRUD DE PAGAMENTOS
if ($acao === 'listar_pagamentos') {
    $sql = "SELECT p.*, c.nome as cliente_nome, cm.quarto_id 
            FROM pagamentos p
            JOIN clientes c ON p.cliente_id = c.id
            JOIN camas cm ON p.cama_id = cm.id
            ORDER BY p.id DESC";
    echo json_encode($pdo->query($sql)->fetchAll(PDO::FETCH_ASSOC));
}

if ($acao === 'salvar_pagamento') {
    $stmt = $pdo->prepare("INSERT INTO pagamentos (agendamento_id, cama_id, cliente_id, metodo, valor) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$dados['agendamento_id'], $dados['cama_id'], $dados['cliente_id'], $dados['metodo'], $dados['valor']]);
    echo json_encode(['sucesso' => true]);
}
?>
