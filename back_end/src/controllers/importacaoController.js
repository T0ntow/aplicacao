const multer = require('multer');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const importService = require('../services/importService');

const uploadPlanilha = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const extensoesPermitidas = ['.xlsx', '.xls'];
    const nomeMinusculo = file.originalname.toLowerCase();
    if (!extensoesPermitidas.some((ext) => nomeMinusculo.endsWith(ext))) {
      return cb(ApiError.badRequest('Envie um arquivo de planilha (.xlsx ou .xls)'));
    }
    cb(null, true);
  },
}).single('planilha');

const previewAlunos = [
  uploadPlanilha,
  asyncHandler(async (req, res) => {
    if (!req.file) throw ApiError.badRequest('Arquivo de planilha nao enviado (campo "planilha")');

    const linhasCruas = await importService.lerPlanilhaAlunos(req.file.buffer);
    const { linhas, resumo } = await importService.validarLinhasAlunos(linhasCruas);

    res.json({ linhas, resumo });
  }),
];

const confirmarAlunos = asyncHandler(async (req, res) => {
  const { linhas } = req.body;
  if (!Array.isArray(linhas) || linhas.length === 0) {
    throw ApiError.badRequest('Informe "linhas" (o resultado validado retornado pela previa)');
  }

  const resultado = await importService.confirmarImportacaoAlunos(linhas);
  res.status(201).json(resultado);
});

module.exports = { previewAlunos, confirmarAlunos };
