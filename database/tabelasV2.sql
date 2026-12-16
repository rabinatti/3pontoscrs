CREATE TABLE usuario (
    idUsuario INT AUTO_INCREMENT PRIMARY KEY,
    nomeUsuario VARCHAR(150) NOT NULL,
    senhaUsuario VARCHAR(255) NOT NULL,
    cpfUsuario VARCHAR(14) NOT NULL UNIQUE,
    nascimentoUsuario DATE NOT NULL,
    emailUsuario VARCHAR(150) NOT NULL UNIQUE,
    celularUsuario VARCHAR(20) NOT NULL,
    cepUsuario VARCHAR(9) NOT NULL,
    logradouroUsuario VARCHAR(150) NOT NULL,
    numeroCasaUsuario VARCHAR(20) NOT NULL,
    bairroUsuario VARCHAR(100) NOT NULL,
    cidadeUsuario VARCHAR(100) NOT NULL,
    ativoUsuario BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE prestador (
    idPrestador INT AUTO_INCREMENT PRIMARY KEY,
    idUsuario INT NOT NULL UNIQUE,
    nomeFantasiaPrestador VARCHAR(150) NOT NULL,
    descricaoPrestador TEXT,
    logotipoUrlPrestador VARCHAR(255),
    contatoPrestador VARCHAR(100) NOT NULL,
    categoriaServico VARCHAR(100) NOT NULL,
    disponivelPrestador BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_prestador_usuario
        FOREIGN KEY (idUsuario) REFERENCES usuario(idUsuario)
        ON DELETE CASCADE
);

CREATE TABLE usuario_prestador (
    idUsuario INT NOT NULL,
    idPrestador INT NOT NULL,
    PRIMARY KEY (idUsuario, idPrestador),
    CONSTRAINT fk_up_usuario
        FOREIGN KEY (idUsuario) REFERENCES usuario(idUsuario)
        ON DELETE CASCADE,
    CONSTRAINT fk_up_prestador
        FOREIGN KEY (idPrestador) REFERENCES prestador(idPrestador)
        ON DELETE CASCADE
);

CREATE TABLE servico (
    idServico INT AUTO_INCREMENT PRIMARY KEY,
    nomeServico VARCHAR(150) NOT NULL
);

CREATE TABLE prestador_servico (
    idPrestador INT NOT NULL,
    idServico INT NOT NULL,
    PRIMARY KEY (idPrestador, idServico),
    CONSTRAINT fk_ps_prestador
        FOREIGN KEY (idPrestador) REFERENCES prestador(idPrestador)
        ON DELETE CASCADE,
    CONSTRAINT fk_ps_servico
        FOREIGN KEY (idServico) REFERENCES servico(idServico)
        ON DELETE CASCADE
);

CREATE TABLE pedido (
    idPedido INT AUTO_INCREMENT PRIMARY KEY,
    idUsuario INT NOT NULL,
    idPrestador INT NOT NULL,
    idServico INT NOT NULL,
    dataInicioPedido DATE NOT NULL,
    dataFinalizacaoPedido DATE,
    statusPedido VARCHAR(50) NOT NULL,
    CONSTRAINT fk_pedido_usuario
        FOREIGN KEY (idUsuario) REFERENCES usuario(idUsuario),
    CONSTRAINT fk_pedido_prestador
        FOREIGN KEY (idPrestador) REFERENCES prestador(idPrestador),
    CONSTRAINT fk_pedido_servico
        FOREIGN KEY (idServico) REFERENCES servico(idServico)
);

CREATE TABLE pacote (
    idPacote INT AUTO_INCREMENT PRIMARY KEY,
    nomePacote VARCHAR(100) NOT NULL,
    valorMensalPacote DECIMAL(10, 2) NOT NULL,
    limiteFotos INT NOT NULL,
    destaqueBusca BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE assinatura (
    idAssinatura INT AUTO_INCREMENT PRIMARY KEY,
    idPrestador INT NOT NULL UNIQUE,
    idPacote INT NOT NULL,
    dataInicioAssinatura DATE NOT NULL,
    dataVencimentoAssinatura DATE NOT NULL,
    statusAssinatura VARCHAR(50) NOT NULL,
    CONSTRAINT fk_assinatura_prestador
        FOREIGN KEY (idPrestador) REFERENCES prestador(idPrestador),
    CONSTRAINT fk_assinatura_pacote
        FOREIGN KEY (idPacote) REFERENCES pacote(idPacote)
);

CREATE TABLE pagamento (
    idPagamento BIGINT AUTO_INCREMENT PRIMARY KEY,
    idAssinatura INT NOT NULL,
    valorPagamento DECIMAL(10, 2) NOT NULL,
    metodoPagamento VARCHAR(50) NOT NULL,
    statusPagamento VARCHAR(50) NOT NULL,
    dataPagamento DATE NOT NULL,
    idTransacaoGateway VARCHAR(150) UNIQUE,
    CONSTRAINT fk_pagamento_assinatura
        FOREIGN KEY (idAssinatura) REFERENCES assinatura(idAssinatura)
);