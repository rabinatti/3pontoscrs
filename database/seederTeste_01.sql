-- 1. Usuários
    -- Senha Hash: $2b$10$yUpxX.YbqmyUs70Uvj6yrOP/y4omCePp9yhzJ08nzUoCvDk8AIpEC

INSERT INTO usuario (
    nomeUsuario, senhaUsuario, cpfUsuario, nascimentoUsuario,
    emailUsuario, celularUsuario, cepUsuario, logradouroUsuario,
    numeroCasaUsuario, bairroUsuario, cidadeUsuario, ativoUsuario
) VALUES
('Ana Souza', '$2b$10$yUpxX.YbqmyUs70Uvj6yrOP/y4omCePp9yhzJ08nzUoCvDk8AIpEC', '123.456.789-01', '1992-04-15',
 'ana.souza@email.com', '(13) 99111-2233', '11010-001', 'Av. Ana Costa',
 '250', 'Gonzaga', 'Santos', TRUE),

('Carlos Mendes', '$2b$10$yUpxX.YbqmyUs70Uvj6yrOP/y4omCePp9yhzJ08nzUoCvDk8AIpEC', '234.567.890-12', '1985-09-22',
 'carlos.mendes@email.com', '(13) 99222-3344', '11310-010', 'Rua XV de Novembro',
 '80', 'Centro', 'São Vicente', TRUE),

('Marcos Silva', '$2b$10$yUpxX.YbqmyUs70Uvj6yrOP/y4omCePp9yhzJ08nzUoCvDk8AIpEC', '345.678.901-23', '1980-11-03',
 'marcos.eletrica@email.com', '(13) 99333-4455', '11055-000', 'Rua Washington Luís',
 '410', 'Boqueirão', 'Santos', TRUE),

('Rafael Costa', '$2b$10$yUpxX.YbqmyUs70Uvj6yrOP/y4omCePp9yhzJ08nzUoCvDk8AIpEC', '456.789.012-34', '1988-02-18',
 'rafael.hidro@email.com', '(13) 99444-5566', '11700-100', 'Av. Presidente Costa e Silva',
 '1200', 'Boqueirão', 'Praia Grande', TRUE),

('Fernanda Lima', '$2b$10$yUpxX.YbqmyUs70Uvj6yrOP/y4omCePp9yhzJ08nzUoCvDk8AIpEC', '567.890.123-45', '1995-07-30',
 'fernanda.lima@email.com', '(13) 99555-6677', '11410-000', 'Av. Puglisi',
 '95', 'Centro', 'Guarujá', TRUE);

-- 2. Prestadores
INSERT INTO prestador (
    idUsuario, nomeFantasiaPrestador, descricaoPrestador, logotipoUrlPrestador,
    contatoPrestador, disponivelPrestador
) VALUES
(21, 'Elétrica Prime Predial',
 'Instalações elétricas, quadros de distribuição, laudos e manutenção preventiva residencial e comercial.',
 'https://exemplo.com/logos/eletrica-prime.png', '(13) 99333-4455', TRUE),

(24, 'HidroFlux Manutenção',
 'Detecção de vazamentos, troca de tubulações, bombas d’água e manutenção hidráulica predial.',
 'https://exemplo.com/logos/hidroflux.png', '(13) 99444-5566', TRUE);

-- 3. Serviços
INSERT INTO servico (nomeServico) VALUES
('Administrador de Condomínio'),
('Aquecimento Solar / Gás'),
('Arquiteto'),
('Ar-condicionado'),
('Automação Predial'),
('Caça-Vazamentos'),
('Calhas e Rufos'),
('Carpintaria'),
('Chaveiro'),
('Dedetização e Controle de Pragas'),
('Desentupimento'),
('Drywall / Gesso'),
('Eletricista'),
('Elevadores'),
('Encanadores'),
('Engenheiro Civil / Estrutural'),
('Fachadas e Revestimentos'),
('Faxina'),
('Impermeabilização'),
('Jardinagem e Paisagismo'),
('Limpeza Predial Especializada'),
('Limpeza de Caixa d''Água'),
('Limpeza Pós-Obra'),
('Manutenção de Piscinas'),
('Marcenaria'),
('Pedreiro'),
('Pintor'),
('Portões Automáticos'),
('Segurança Eletrônica'),
('Serralheria'),
('Técnico de Antenas / TV / Internet'),
('Técnico de Gás'),
('Telhados'),
('Vidraçaria'),
('Zeladoria / Manutenção Geral');

-- 4. Vinculo entrre prestadores e serviçõs
INSERT INTO prestador_servico (idPrestador, idServico) VALUES
(21, 13), -- Eletricista
(21, 5),  -- Automação Predial
(24, 15), -- Encanadores
(24, 6);  -- Caça-Vazamentos

-- 5. Pedidos
INSERT INTO pedido (
    idUsuario, idPrestador, idServico,
    dataInicioPedido, dataFinalizacaoPedido, statusPedido
) VALUES
(20, 21, 13, '2026-11-10', '2026-11-12', 'CONCLUIDA'),
(21, 24, 15, '2026-12-01', NULL, 'EM_ANDAMENTO'),
(24, 21, 5,  '2026-12-05', '2026-12-06', 'CONCLUIDA'),
(20, 24, 6,  '2026-12-10', NULL, 'PENDENTE');

-- 6. PACOTES (valores alinhados aos planos do projeto)

INSERT INTO pacote (
    nomePacote, valorMensalPacote, limiteFotos, destaqueBusca
) VALUES
('Básico', 49.90, 10, FALSE),
('Plus', 99.90, 25, TRUE),
('Premium', 179.90, 60, TRUE);

-- 7. ASSINATURAS (usando idPrestadorAssinatura e idPacoteAssinatura)
INSERT INTO assinatura (
    idPrestadorAssinatura, idPacoteAssinatura,
    dataInicioAssinatura, dataVencimentoAssinatura, statusAssinatura
) VALUES
(21, 3, '2026-12-01', '2026-12-31', 'ATIVA'),
(24, 2, '2026-11-20', '2026-12-20', 'ATIVA');

-- . PAGAMENTOS (idTransacaoGateway é UNIQUE)

INSERT INTO pagamento (
    idAssinatura, valorPagamento, metodoPagamento,
    statusPagamento, dataPagamento, idTransacaoGateway
) VALUES
(9, 99.90, 'PIX', 'APROVADO', '2026-12-01', 'GW-TXN-20261201-0001'),
(10, 49.90, 'CARTAO_CREDITO', 'APROVADO', '2026-11-20', 'GW-TXN-20261120-0002');