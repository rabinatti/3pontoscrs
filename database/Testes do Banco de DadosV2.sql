-- 1. USUÁRIOS (inclui contratantes e usuários que também atuam como prestadores)

INSERT INTO usuario (
    nomeUsuario, senhaUsuario, cpfUsuario, nascimentoUsuario,
    emailUsuario, celularUsuario, cepUsuario, logradouroUsuario,
    numeroCasaUsuario, bairroUsuario, cidadeUsuario, ativoUsuario
) VALUES
('Ana Souza', '$2b$10$exemploHashSenhaAna1234567890abcdef', '123.456.789-01', '1992-04-15',
 'ana.souza@email.com', '(13) 99111-2233', '11010-001', 'Av. Ana Costa',
 '250', 'Gonzaga', 'Santos', TRUE),

('Carlos Mendes', '$2b$10$exemploHashSenhaCarlos1234567890ab', '234.567.890-12', '1985-09-22',
 'carlos.mendes@email.com', '(13) 99222-3344', '11310-010', 'Rua XV de Novembro',
 '80', 'Centro', 'São Vicente', TRUE),

('Marcos Silva', '$2b$10$exemploHashSenhaMarcos1234567890ab', '345.678.901-23', '1980-11-03',
 'marcos.eletrica@email.com', '(13) 99333-4455', '11055-000', 'Rua Washington Luís',
 '410', 'Boqueirão', 'Santos', TRUE),

('Rafael Costa', '$2b$10$exemploHashSenhaRafael1234567890ab', '456.789.012-34', '1988-02-18',
 'rafael.hidro@email.com', '(13) 99444-5566', '11700-100', 'Av. Presidente Costa e Silva',
 '1200', 'Boqueirão', 'Praia Grande', TRUE),

('Fernanda Lima', '$2b$10$exemploHashSenhaFernanda123456789', '567.890.123-45', '1995-07-30',
 'fernanda.lima@email.com', '(13) 99555-6677', '11410-000', 'Av. Puglisi',
 '95', 'Centro', 'Guarujá', TRUE);

-- 2. PRESTADORES (idUsuario único por prestador)

INSERT INTO prestador (
    idUsuario, nomeFantasiaPrestador, descricaoPrestador, logotipoUrlPrestador,
    contatoPrestador, categoriaServico, disponivelPrestador
) VALUES
(3, 'Elétrica Prime Predial',
 'Instalações elétricas, quadros de distribuição, laudos e manutenção preventiva residencial e comercial.',
 'https://exemplo.com/logos/eletrica-prime.png', '(13) 99333-4455', 'Elétrica', TRUE),

(4, 'HidroFlux Manutenção',
 'Detecção de vazamentos, troca de tubulações, bombas d’água e manutenção hidráulica predial.',
 'https://exemplo.com/logos/hidroflux.png', '(13) 99444-5566', 'Hidráulica', TRUE);

-- 3. VÍNCULO USUÁRIO <-> PRESTADOR (ex.: favoritos / interações na tabela associativa)

INSERT INTO usuario_prestador (idUsuario, idPrestador) VALUES
(1, 1),
(1, 2),
(2, 1),
(5, 2);

-- 4. SERVIÇOS

INSERT INTO servico (nomeServico) VALUES
('Revisão de quadro elétrico'),
('Instalação de tomadas e disjuntores'),
('Caça-vazamento e troca de registros'),
('Manutenção de bomba d’água e caixa'),
('Pintura de fachada e áreas comuns');

-- 5. PRESTADOR <-> SERVIÇO

INSERT INTO prestador_servico (idPrestador, idServico) VALUES
(1, 1),
(1, 2),
(2, 3),
(2, 4);

-- 6. PEDIDOS (solicitações em andamento e concluídas)

INSERT INTO pedido (
    idUsuario, idPrestador, idServico,
    dataInicioPedido, dataFinalizacaoPedido, statusPedido
) VALUES
(1, 1, 1, '2026-11-10', '2026-11-12', 'CONCLUIDA'),
(2, 2, 3, '2026-12-01', NULL, 'EM_ANDAMENTO'),
(5, 1, 2, '2026-12-05', '2026-12-06', 'CONCLUIDA'),
(1, 2, 4, '2026-12-10', NULL, 'PENDENTE');

-- 7. PACOTES (valores alinhados aos planos do projeto)

INSERT INTO pacote (
    nomePacote, valorMensalPacote, limiteFotos, destaqueBusca
) VALUES
('Básico', 49.90, 10, FALSE),
('Plus', 99.90, 25, TRUE),
('Premium', 179.90, 60, TRUE);

-- 8. ASSINATURAS (idPrestador é UNIQUE na tabela assinatura)

INSERT INTO assinatura (
    idPrestador, idPacote, dataInicioAssinatura, dataVencimentoAssinatura, statusAssinatura
) VALUES
(1, 2, '2026-12-01', '2026-12-31', 'ATIVA'),
(2, 1, '2026-11-20', '2026-12-20', 'ATIVA');

-- 9. PAGAMENTOS (idTransacaoGateway é UNIQUE)

INSERT INTO pagamento (
    idAssinatura, valorPagamento, metodoPagamento,
    statusPagamento, dataPagamento, idTransacaoGateway
) VALUES
(1, 99.90, 'PIX', 'APROVADO', '2026-12-01', 'GW-TXN-20261201-0001'),
(2, 49.90, 'CARTAO_CREDITO', 'APROVADO', '2026-11-20', 'GW-TXN-20261120-0002');







-- Lista pedidos com nomes de usuário, prestador e serviço

SELECT
    p.idPedido,
    u.nomeUsuario AS contratante,
    pr.nomeFantasiaPrestador AS prestador,
    s.nomeServico AS servico,
    p.statusPedido,
    p.dataInicioPedido,
    p.dataFinalizacaoPedido
FROM pedido p
JOIN usuario u ON u.idUsuario = p.idUsuario
JOIN prestador pr ON pr.idPrestador = p.idPrestador
JOIN servico s ON s.idServico = p.idServico;

-- Lista assinaturas ativas e último pagamento

SELECT
    pr.nomeFantasiaPrestador,
    pc.nomePacote,
    pc.valorMensalPacote,
    a.statusAssinatura,
    a.dataVencimentoAssinatura,
    pg.statusPagamento,
    pg.idTransacaoGateway
FROM assinatura a
JOIN prestador pr ON pr.idPrestador = a.idPrestador
JOIN pacote pc ON pc.idPacote = a.idPacote
LEFT JOIN pagamento pg ON pg.idAssinatura = a.idAssinatura;