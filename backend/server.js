require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==========================================
// CONFIGURAÇÃO DE UPLOAD (MULTER)
// ==========================================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    const idAlvo = req.params.idUsuario || req.params.id || '0';
    cb(null, `logo_${idAlvo}_${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// ==========================================
// 1. AUTENTICAÇÃO (CADASTRO E LOGIN)
// ==========================================
async function handleCadastroUsuario(req, res) {
  const {
    nomeUsuario,
    senhaUsuario,
    cpfUsuario,
    nascimentoUsuario,
    emailUsuario,
    celularUsuario,
    cepUsuario,
    logradouroUsuario,
    numeroCasaUsuario,
    bairroUsuario,
    cidadeUsuario,
    ativoUsuario,
  } = req.body;

  if (!nomeUsuario || !emailUsuario || !senhaUsuario) {
    return res.status(400).json({ message: 'Nome, e-mail e senha são obrigatórios.' });
  }

  try {
    const [existente] = await pool.execute(
      'SELECT idUsuario FROM usuario WHERE emailUsuario = ?',
      [emailUsuario]
    );

    if (existente.length > 0) {
      return res.status(409).json({ message: 'E-mail já cadastrado.' });
    }

    const senhaHash = await bcrypt.hash(senhaUsuario, 10);

    const [resultado] = await pool.execute(
      `INSERT INTO usuario (
        nomeUsuario,
        senhaUsuario,
        cpfUsuario,
        nascimentoUsuario,
        emailUsuario,
        celularUsuario,
        cepUsuario,
        logradouroUsuario,
        numeroCasaUsuario,
        bairroUsuario,
        cidadeUsuario,
        ativoUsuario
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nomeUsuario,
        senhaHash,
        cpfUsuario || null,
        nascimentoUsuario || null,
        emailUsuario,
        celularUsuario || null,
        cepUsuario || null,
        logradouroUsuario || null,
        numeroCasaUsuario || null,
        bairroUsuario || null,
        cidadeUsuario || null,
        ativoUsuario !== undefined ? (ativoUsuario ? 1 : 0) : 1,
      ]
    );

    res.status(201).json({
      message: 'Usuário cadastrado com sucesso!',
      usuario: {
        idUsuario: resultado.insertId,
        nomeUsuario,
        emailUsuario,
        celularUsuario: celularUsuario || null,
      },
    });
  } catch (erro) {
    console.error('Erro no cadastro:', erro);
    res.status(500).json({ message: erro.sqlMessage || 'Erro ao cadastrar usuário.' });
  }
}

app.post('/usuarios/cadastrar', handleCadastroUsuario);
app.post('/auth/cadastrar', handleCadastroUsuario);

app.post('/auth/login', async (req, res) => {
  const { emailUsuario, senhaUsuario } = req.body;

  if (!emailUsuario || !senhaUsuario) {
    return res.status(400).json({ message: 'Informe e-mail e senha.' });
  }

  try {
    const [rows] = await pool.execute(
      'SELECT * FROM usuario WHERE emailUsuario = ?',
      [emailUsuario]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'E-mail ou senha inválidos.' });
    }

    const usuario = rows[0];
    const senhaValida = await bcrypt.compare(senhaUsuario, usuario.senhaUsuario);

    if (!senhaValida) {
      return res.status(401).json({ message: 'E-mail ou senha inválidos.' });
    }

    delete usuario.senhaUsuario;
    res.json({ usuario });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ message: 'Erro ao realizar login.' });
  }
});

app.put('/usuarios/:id', async (req, res) => {
  const { id } = req.params;
  const {
    emailUsuario,
    celularUsuario,
    cepUsuario,
    logradouroUsuario,
    numeroCasaUsuario,
    bairroUsuario,
    cidadeUsuario,
  } = req.body;

  if (!emailUsuario || !celularUsuario) {
    return res.status(400).json({ message: 'E-mail e celular são obrigatórios.' });
  }

  try {
    const [result] = await pool.execute(
      `UPDATE usuario
      SET
        emailUsuario = ?,
        celularUsuario = ?,
        cepUsuario = ?,
        logradouroUsuario = ?,
        numeroCasaUsuario = ?,
        bairroUsuario = ?,
        cidadeUsuario = ?
      WHERE idUsuario = ?`,
      [
        String(emailUsuario).trim(),
        String(celularUsuario).trim(),
        String(cepUsuario || '').trim(),
        String(logradouroUsuario || '').trim(),
        String(numeroCasaUsuario || '').trim(),
        String(bairroUsuario || '').trim(),
        String(cidadeUsuario || '').trim(),
        Number(id),
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }

    const [rows] = await pool.execute(
      `SELECT
        idUsuario,
        nomeUsuario,
        cpfUsuario,
        nascimentoUsuario,
        emailUsuario,
        celularUsuario,
        cepUsuario,
        logradouroUsuario,
        numeroCasaUsuario,
        bairroUsuario,
        cidadeUsuario,
        ativoUsuario
      FROM usuario
      WHERE idUsuario = ?`,
      [Number(id)]
    );

    return res.json(rows[0]);
  } catch (erro) {
    if (erro && erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Este e-mail já está em uso por outra conta.' });
    }
    console.error('Erro detalhado PUT /usuarios/:id:', erro);
    return res.status(500).json({ message: 'Erro ao atualizar perfil do usuário.' });
  }
});

// ==========================================
// 2. PRESTADORES E EDIÇÃO DE PERFIL
// ==========================================
app.get('/prestadores', async (req, res) => {
  const { categoria, busca } = req.query;

  try {
    let sql = `
      SELECT
        p.idUsuario,
        p.nomeFantasiaPrestador,
        p.descricaoPrestador,
        p.logotipoUrlPrestador,
        p.contatoPrestador,
        p.disponivelPrestador,
        u.celularUsuario,
        u.emailUsuario,
        GROUP_CONCAT(DISTINCT s.nomeServico ORDER BY s.nomeServico SEPARATOR ', ') AS servicos,
        GROUP_CONCAT(DISTINCT s.idServico) AS idsServico,
        GROUP_CONCAT(DISTINCT pf.urlFoto) AS fotos
      FROM prestador p
      LEFT JOIN usuario u ON u.idUsuario = p.idUsuario
      LEFT JOIN prestador_servico ps ON ps.idPrestador = p.idUsuario
      LEFT JOIN servico s ON s.idServico = ps.idServico
      LEFT JOIN prestador_foto pf ON pf.idPrestador = p.idUsuario
      WHERE 1=1
    `;
    const params = [];

    if (categoria && categoria !== 'Todas') {
      sql += `
        AND EXISTS (
          SELECT 1
          FROM prestador_servico ps_f
          JOIN servico s_f ON s_f.idServico = ps_f.idServico
          WHERE ps_f.idPrestador = p.idUsuario
            AND s_f.nomeServico = ?
        )
      `;
      params.push(categoria);
    }

    if (busca && busca.trim()) {
      const termo = `%${busca.trim()}%`;
      sql += `
        AND (
          p.nomeFantasiaPrestador LIKE ?
          OR p.descricaoPrestador LIKE ?
          OR EXISTS (
            SELECT 1
            FROM prestador_servico ps_b
            JOIN servico s_b ON s_b.idServico = ps_b.idServico
            WHERE ps_b.idPrestador = p.idUsuario
              AND s_b.nomeServico LIKE ?
          )
        )
      `;
      params.push(termo, termo, termo);
    }

    sql += `
      GROUP BY
        p.idUsuario,
        p.nomeFantasiaPrestador,
        p.descricaoPrestador,
        p.logotipoUrlPrestador,
        p.contatoPrestador,
        p.disponivelPrestador,
        u.celularUsuario,
        u.emailUsuario
    `;

    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (erro) {
    console.error('Erro detalhado GET /prestadores:', erro);
    res.status(500).json({ message: 'Erro ao listar prestadores.' });
  }
});

app.get('/servicos', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT idServico, nomeServico FROM servico ORDER BY nomeServico'
    );
    res.json(rows);
  } catch (erro) {
    console.error('Erro GET /servicos:', erro);
    res.status(500).json({ message: 'Erro ao buscar serviços.' });
  }
});

app.put('/prestadores/:idUsuario', async (req, res) => {
  const idUsuario = Number(req.params.idUsuario);
  const {
    nomeFantasiaPrestador,
    descricaoPrestador,
    logotipoUrlPrestador,
    contatoPrestador,
    disponivelPrestador,
    idsServico,
    servicosIds,
    fotos,
  } = req.body;

  if (!idUsuario) {
    return res.status(400).json({ message: 'idUsuario inválido.' });
  }

  const listaServicos = Array.isArray(idsServico) ? idsServico : servicosIds;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [atualRows] = await conn.execute(
      `SELECT
        idUsuario,
        nomeFantasiaPrestador,
        descricaoPrestador,
        logotipoUrlPrestador,
        contatoPrestador,
        disponivelPrestador
       FROM prestador
       WHERE idUsuario = ?`,
      [idUsuario]
    );

    if (atualRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Prestador não encontrado.' });
    }

    const atual = atualRows[0];

    const novoNomeFantasia =
      nomeFantasiaPrestador !== undefined
        ? String(nomeFantasiaPrestador).trim()
        : atual.nomeFantasiaPrestador;

    if (!novoNomeFantasia) {
      await conn.rollback();
      return res.status(400).json({ message: 'Nome fantasia é obrigatório.' });
    }

    const novaDescricao =
      descricaoPrestador !== undefined
        ? String(descricaoPrestador).trim()
        : atual.descricaoPrestador;

    const novoLogo =
      logotipoUrlPrestador !== undefined
        ? String(logotipoUrlPrestador || '').trim() || null
        : atual.logotipoUrlPrestador;

    const novoContato =
      contatoPrestador !== undefined
        ? String(contatoPrestador || '').trim() || null
        : atual.contatoPrestador;

    const novaDisponibilidade =
      disponivelPrestador !== undefined
        ? disponivelPrestador
          ? 1
          : 0
        : atual.disponivelPrestador;

    if (Array.isArray(listaServicos)) {
      let limiteServicos = 3;
      try {
        const [planoRows] = await conn.execute(
          `SELECT pac.limiteServicos
           FROM assinatura a
           JOIN pacote pac ON pac.idPacote = a.idPacote
           WHERE a.idPrestador = ?
           ORDER BY a.idAssinatura DESC
           LIMIT 1`,
          [idUsuario]
        );
        if (planoRows.length > 0 && planoRows[0].limiteServicos) {
          limiteServicos = Number(planoRows[0].limiteServicos);
        }
      } catch {
        // Mantém limite padrão caso a coluna/tabela varie
      }

      const servicosLimpos = [...new Set(listaServicos.map(Number).filter(Boolean))];
      if (servicosLimpos.length > limiteServicos) {
        await conn.rollback();
        return res.status(400).json({
          message: `Seu plano permite até ${limiteServicos} serviço(s).`,
        });
      }

      await conn.execute('DELETE FROM prestador_servico WHERE idPrestador = ?', [idUsuario]);
      for (const idServico of servicosLimpos) {
        await conn.execute(
          'INSERT INTO prestador_servico (idPrestador, idServico) VALUES (?, ?)',
          [idUsuario, idServico]
        );
      }
    }

    if (Array.isArray(fotos)) {
      const fotosLimpa = [
        ...new Set(fotos.map((f) => String(f || '').trim()).filter(Boolean)),
      ];

      await conn.execute('DELETE FROM prestador_foto WHERE idPrestador = ?', [idUsuario]);
      for (const urlFoto of fotosLimpa) {
        await conn.execute(
          'INSERT INTO prestador_foto (idPrestador, urlFoto) VALUES (?, ?)',
          [idUsuario, urlFoto]
        );
      }
    }

    await conn.execute(
      `UPDATE prestador
       SET
         nomeFantasiaPrestador = ?,
         descricaoPrestador = ?,
         logotipoUrlPrestador = ?,
         contatoPrestador = ?,
         disponivelPrestador = ?
       WHERE idUsuario = ?`,
      [
        novoNomeFantasia,
        novaDescricao,
        novoLogo,
        novoContato,
        novaDisponibilidade,
        idUsuario,
      ]
    );

    await conn.commit();

    const [atualizado] = await pool.execute(
      `SELECT
        idUsuario,
        nomeFantasiaPrestador,
        descricaoPrestador,
        logotipoUrlPrestador,
        contatoPrestador,
        disponivelPrestador
       FROM prestador
       WHERE idUsuario = ?`,
      [idUsuario]
    );

    return res.json(atualizado[0]);
  } catch (erro) {
    await conn.rollback();
    console.error('Erro detalhado PUT /prestadores/:idUsuario:', erro);
    return res.status(500).json({ message: 'Erro ao salvar configuração do prestador.' });
  } finally {
    conn.release();
  }
});

app.post('/prestadores/:idUsuario/logo', async (req, res) => {
  const idUsuario = Number(req.params.idUsuario);
  if (!idUsuario) {
    return res.status(400).json({ message: 'idUsuario inválido.' });
  }

  try {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const rawBuffer = Buffer.concat(chunks);
    const contentType = req.headers['content-type'] || '';
    const boundaryMatch = contentType.match(/boundary=(.+)$/);

    if (!boundaryMatch) {
      return res.status(400).json({ message: 'Envio multipart inválido.' });
    }

    const boundary = Buffer.from(`--${boundaryMatch[1].trim()}`);
    const bodyStr = rawBuffer.toString('latin1');
    const mimeMatch = bodyStr.match(/Content-Type:\s*(image\/[a-zA-Z0-9.+-]+)/i);
    const mime = mimeMatch ? mimeMatch[1].toLowerCase() : 'image/jpeg';
    const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';

    const headerEndIdx = rawBuffer.indexOf(Buffer.from('\r\n\r\n'));
    if (headerEndIdx === -1) {
      return res.status(400).json({ message: 'Arquivo de imagem não encontrado.' });
    }

    const fileStart = headerEndIdx + 4;
    const afterStart = rawBuffer.subarray(fileStart);
    const boundaryIdx = afterStart.indexOf(boundary);
    const fileEnd = boundaryIdx !== -1 ? fileStart + boundaryIdx - 2 : rawBuffer.length;
    const fileBuffer = rawBuffer.subarray(fileStart, fileEnd);

    if (!fileBuffer.length) {
      return res.status(400).json({ message: 'Imagem vazia.' });
    }

    const dir = path.join(__dirname, 'uploads', 'logos');
    fs.mkdirSync(dir, { recursive: true });

    const filename = `logo_${idUsuario}_${Date.now()}.${ext}`;
    const fullPath = path.join(dir, filename);
    fs.writeFileSync(fullPath, fileBuffer);

    const logoUrl = `/uploads/logos/${filename}`;
    await pool.execute(
      'UPDATE prestador SET logotipoUrlPrestador = ? WHERE idUsuario = ?',
      [logoUrl, idUsuario]
    );

    return res.json({ logotipoUrlPrestador: logoUrl });
  } catch (erro) {
    console.error('Erro POST /prestadores/:idUsuario/logo:', erro);
    return res.status(500).json({ message: 'Erro ao salvar logotipo.' });
  }
});

// ==========================================
// 3. PEDIDOS
// ==========================================
async function buscarPedidos({ idUsuario }) {
  let sql = `
    SELECT
      p.idPedido,
      p.idUsuario,
      p.idPrestador,
      p.idServico,
      p.dataInicioPedido,
      p.dataFinalizacaoPedido,
      p.statusPedido,
      pr.nomeFantasiaPrestador,
      s.nomeServico
    FROM pedido p
    LEFT JOIN prestador pr ON pr.idUsuario = p.idPrestador
    LEFT JOIN servico s ON s.idServico = p.idServico
    WHERE 1=1
  `;
  const params = [];

  if (idUsuario) {
    sql += ' AND p.idUsuario = ?';
    params.push(idUsuario);
  }

  sql += ' ORDER BY p.idPedido DESC';

  const [rows] = await pool.execute(sql, params);
  return rows;
}

app.get('/pedidos', async (req, res) => {
  try {
    const rows = await buscarPedidos({ idUsuario: req.query.idUsuario });
    res.json(rows);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ message: 'Erro ao listar pedidos.' });
  }
});

app.get('/usuarios/:idUsuario/pedidos', async (req, res) => {
  try {
    const rows = await buscarPedidos({ idUsuario: req.params.idUsuario });
    res.json(rows);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ message: 'Erro ao listar pedidos do usuário.' });
  }
});

app.post('/pedidos', async (req, res) => {
  const { idUsuario, idPrestador, idServico, dataInicioPedido, statusPedido } = req.body;

  if (!idUsuario || !idPrestador || !idServico) {
    return res.status(400).json({
      message: 'Informe idUsuario, idPrestador e idServico.',
    });
  }

  if (Number(idUsuario) === Number(idPrestador)) {
    return res.status(400).json({
      message: 'O usuário não pode criar um pedido para si mesmo.',
    });
  }

  const dataInicio = dataInicioPedido || new Date().toISOString().split('T')[0];
  const statusFinal = statusPedido || 'PENDENTE';

  try {
    const [resultado] = await pool.execute(
      `INSERT INTO pedido (
        idUsuario, idPrestador, idServico,
        dataInicioPedido, dataFinalizacaoPedido, statusPedido
      ) VALUES (?, ?, ?, ?, NULL, ?)`,
      [idUsuario, idPrestador, idServico, dataInicio, statusFinal]
    );
    res.status(201).json({ idPedido: resultado.insertId });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ message: 'Erro ao criar pedido.' });
  }
});

// ==========================================
// 4. PACOTES E ASSINATURAS
// ==========================================
app.get('/pacotes', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM pacote');
    res.json(rows);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ message: 'Erro ao listar pacotes.' });
  }
});

app.post('/assinaturas/simular', async (req, res) => {
  const {
    idUsuario,
    idPacote,
    nomeFantasiaPrestador,
    categoriaServico,
    descricaoPrestador,
  } = req.body;

  if (!idUsuario || !idPacote) {
    return res.status(400).json({ message: 'Usuário e pacote são obrigatórios.' });
  }

  try {
    const [prestadoresExistentes] = await pool.execute(
      'SELECT idUsuario FROM prestador WHERE idUsuario = ?',
      [idUsuario]
    );

    if (prestadoresExistentes.length > 0) {
      await pool.execute(
        `UPDATE prestador
         SET nomeFantasiaPrestador = COALESCE(?, nomeFantasiaPrestador),
             categoriaServico = COALESCE(?, categoriaServico),
             descricaoPrestador = COALESCE(?, descricaoPrestador)
         WHERE idUsuario = ?`,
        [nomeFantasiaPrestador || null, categoriaServico || null, descricaoPrestador || null, idUsuario]
      );
    } else {
      const [usuarioRows] = await pool.execute(
        'SELECT nomeUsuario FROM usuario WHERE idUsuario = ?',
        [idUsuario]
      );
      const nomePadrao = usuarioRows[0]?.nomeUsuario || 'Prestador';

      await pool.execute(
        `INSERT INTO prestador (idUsuario, nomeFantasiaPrestador, categoriaServico, descricaoPrestador)
         VALUES (?, ?, ?, ?)`,
        [
          idUsuario,
          nomeFantasiaPrestador || nomePadrao,
          categoriaServico || 'Serviços Gerais',
          descricaoPrestador || '',
        ]
      );
    }

    await pool.execute(
      `INSERT INTO assinatura (idUsuario, idPacote, dataInicioAssinatura, statusAssinatura)
       VALUES (?, ?, CURDATE(), 'ativa')`,
      [idUsuario, idPacote]
    );

    res.status(201).json({
      message: 'Assinatura ativada com sucesso!',
      idUsuario,
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ message: 'Erro ao processar assinatura.' });
  }
});

// ==========================================
// INICIALIZAÇÃO DO SERVIDOR
// ==========================================
app.listen(PORT, () => {
  console.log(`Servidor PredialLink rodando na porta ${PORT}`);
});
