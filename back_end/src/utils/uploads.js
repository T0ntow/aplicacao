const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const ApiError = require('./ApiError');

const PASTA_UPLOADS = path.join(__dirname, '..', '..', 'uploads');
const PASTA_FOTOS = path.join(PASTA_UPLOADS, 'alunos');
const PASTA_ASSINATURAS = path.join(PASTA_UPLOADS, 'assinaturas');

[PASTA_UPLOADS, PASTA_FOTOS, PASTA_ASSINATURAS].forEach((pasta) => {
  fs.mkdirSync(pasta, { recursive: true });
});

const EXTENSOES_FOTO_PERMITIDAS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const storageFoto = multer.diskStorage({
  destination: (req, file, cb) => cb(null, PASTA_FOTOS),
  filename: (req, file, cb) => {
    const extensao = path.extname(file.originalname).toLowerCase();
    cb(null, `aluno-${req.params.id}-${Date.now()}${extensao}`);
  },
});

const uploadFoto = multer({
  storage: storageFoto,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const extensao = path.extname(file.originalname).toLowerCase();
    if (!EXTENSOES_FOTO_PERMITIDAS.has(extensao) || !file.mimetype.startsWith('image/')) {
      return cb(ApiError.badRequest('Arquivo de foto invalido. Envie uma imagem JPG, PNG ou WEBP.'));
    }
    cb(null, true);
  },
}).single('foto');

/**
 * Decodifica uma imagem PNG em base64 (formato "data:image/png;base64,...."
 * ou apenas o base64 puro) e salva em disco, retornando o caminho relativo
 * (a partir de /uploads) para ser guardado no banco.
 */
function salvarAssinaturaBase64(base64, emprestimoId) {
  if (!base64 || typeof base64 !== 'string') {
    throw ApiError.badRequest('Assinatura (assinaturaBase64) e obrigatoria');
  }
  const conteudo = base64.replace(/^data:image\/\w+;base64,/, '');
  const buffer = Buffer.from(conteudo, 'base64');
  if (!buffer.length) {
    throw ApiError.badRequest('Assinatura invalida');
  }

  const nomeArquivo = `emprestimo-${emprestimoId}-${crypto.randomBytes(4).toString('hex')}.png`;
  const caminhoAbsoluto = path.join(PASTA_ASSINATURAS, nomeArquivo);
  fs.writeFileSync(caminhoAbsoluto, buffer);

  return `assinaturas/${nomeArquivo}`;
}

function caminhoPublico(caminhoRelativo) {
  if (!caminhoRelativo) return null;
  return `/uploads/${caminhoRelativo}`;
}

module.exports = {
  PASTA_UPLOADS,
  uploadFoto,
  salvarAssinaturaBase64,
  caminhoPublico,
};
