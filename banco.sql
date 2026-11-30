CREATE DATABASE IF NOT EXISTS albergue_db DEFAULT CHARACTER SET utf8mb4;
USE albergue_db;

-- Tabela de Administradores
CREATE TABLE administradores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL
);

-- Insere um admin padrão (Senha: 123456)
INSERT INTO administradores (email, senha) VALUES ('admin@albergue.com', '123456');

-- Tabela de Quartos (e suas informações/CA)
CREATE TABLE quartos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    identificacao VARCHAR(50) NOT NULL,
    tem_banheiro TINYINT(1) NOT NULL DEFAULT 0,
    qtd_banheiros INT NOT NULL DEFAULT 0
);

-- Tabela de Camas (Foco principal do sistema)
CREATE TABLE camas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quarto_id INT NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    posicao VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'disponivel',
    FOREIGN KEY (quarto_id) REFERENCES quartos(id) ON DELETE CASCADE
);

-- Tabela de Clientes
CREATE TABLE clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL
);

-- Tabela de Agendamentos
CREATE TABLE agendamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    data_entrada DATE NOT NULL,
    data_saida DATE NOT NULL,
    status VARCHAR(20) NOT NULL,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);

-- Tabela de Vínculo: Agendamento <-> Camas
CREATE TABLE agendamento_camas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    agendamento_id INT NOT NULL,
    cama_id INT NOT NULL,
    FOREIGN KEY (agendamento_id) REFERENCES agendamentos(id) ON DELETE CASCADE,
    FOREIGN KEY (cama_id) REFERENCES camas(id) ON DELETE CASCADE
);

-- Tabela de Pagamentos
CREATE TABLE pagamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    agendamento_id INT NOT NULL,
    cama_id INT NOT NULL,
    cliente_id INT NOT NULL,
    metodo VARCHAR(50) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pago',
    FOREIGN KEY (agendamento_id) REFERENCES agendamentos(id) ON DELETE CASCADE,
    FOREIGN KEY (cama_id) REFERENCES camas(id) ON DELETE CASCADE,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);
