---------------------------------------------------------------------------
-- Esse script SQL (para MySQL) cria as tabelas iniciais não criadas 
-- anteriomente 

CREATE TABLE usuario_prestador (
    idUsuario INT NOT NULL,
    idPrestador INT NOT NULL,
    PRIMARY KEY (idUsuario, idPrestador),
    CONSTRAINT fk_up_usuario
        FOREIGN KEY (idUsuario) REFERENCES usuario(idUsuario)
        ON DELETE CASCADE,
    CONSTRAINT fk_up_prestador
        FOREIGN KEY (idPrestador) REFERENCES prestador(idUsuario)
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
        FOREIGN KEY (idPrestador) REFERENCES prestador(idUsuario)
        ON DELETE CASCADE,
    CONSTRAINT fk_ps_servico
        FOREIGN KEY (idServico) REFERENCES servico(idServico)
        ON DELETE CASCADE
);