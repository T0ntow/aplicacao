const { stringify } = require('csv-stringify/sync');
const PDFDocument = require('pdfkit');

/**
 * Gera um buffer CSV a partir de colunas { header, key } e uma lista de objetos.
 */
function gerarCsv(colunas, linhas) {
  const registros = linhas.map((linha) => colunas.map((coluna) => formatarValor(linha[coluna.key])));
  const csv = stringify(registros, {
    header: true,
    columns: colunas.map((c) => c.header),
    bom: true,
  });
  return Buffer.from(csv, 'utf-8');
}

function formatarValor(valor) {
  if (valor === null || valor === undefined) return '';
  if (valor instanceof Date) return valor.toISOString();
  return String(valor);
}

/**
 * Gera um buffer PDF simples (titulo + tabela) a partir de colunas e linhas.
 * Retorna uma Promise que resolve com o Buffer completo do documento.
 */
function gerarPdf(titulo, colunas, linhas) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: 'A4', layout: 'landscape' });
      const chunks = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(16).text(titulo, { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(9).fillColor('#555555').text(`Gerado em ${new Date().toLocaleString('pt-BR')}`, { align: 'center' });
      doc.moveDown(1);

      const larguraDisponivel = doc.page.width - doc.page.margins.left - doc.page.margins.right;
      const larguraColuna = larguraDisponivel / colunas.length;
      const inicioX = doc.page.margins.left;
      let y = doc.y;

      const desenharLinha = (valores, { negrito = false } = {}) => {
        doc.font(negrito ? 'Helvetica-Bold' : 'Helvetica').fontSize(9).fillColor('#000000');
        valores.forEach((valor, i) => {
          doc.text(String(valor), inicioX + i * larguraColuna, y, {
            width: larguraColuna - 5,
            ellipsis: true,
          });
        });
        y += 18;
      };

      const verificarQuebraPagina = () => {
        if (y > doc.page.height - doc.page.margins.bottom - 20) {
          doc.addPage();
          y = doc.page.margins.top;
        }
      };

      desenharLinha(colunas.map((c) => c.header), { negrito: true });
      doc
        .moveTo(inicioX, y - 4)
        .lineTo(inicioX + larguraDisponivel, y - 4)
        .strokeColor('#999999')
        .stroke();

      linhas.forEach((linha) => {
        verificarQuebraPagina();
        desenharLinha(colunas.map((c) => formatarValor(linha[c.key])));
      });

      if (linhas.length === 0) {
        doc.moveDown(1);
        doc.fontSize(10).fillColor('#777777').text('Nenhum registro encontrado.', inicioX, y);
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { gerarCsv, gerarPdf };
