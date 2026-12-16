---------------------------------------------------------------------------
-- Esse script SQL (para MySQL) altera algumas tabelas já criadas e  
-- adiciona novas colunas e FKs

-- 2. Adicionar idServico em pedido, criar a FK e bloquear auto-contratação
-- Se já existirem linhas em `pedido`, garanta que `idServico` tenha um ID válido
-- e que não haja linhas com `idUsuario = idPrestador` antes de rodar o ALTER abaixo.

ALTER TABLE pedido
    ADD COLUMN idServico INT NOT NULL AFTER idPrestador,
    ADD CONSTRAINT fk_pedido_servico
        FOREIGN KEY (idServico) REFERENCES servico(idServico),
    ADD CONSTRAINT chk_pedido_nao_autocontratar
        CHECK (idUsuario <> idPrestador);