const fs = require('fs/promises');
const path = require('path');
const { PDFDocument } = require('pdf-lib');

async function mergePdfs(basePath, overlayPath, outputPath) {
  const [baseBytes, overlayBytes] = await Promise.all([
    fs.readFile(basePath),
    fs.readFile(overlayPath),
  ]);
  const base = await PDFDocument.load(baseBytes);
  const overlay = await PDFDocument.load(overlayBytes);
  if (base.getPageCount() !== overlay.getPageCount()) {
    throw new Error(`Los PDF tienen distinta cantidad de páginas: ${base.getPageCount()} y ${overlay.getPageCount()}.`);
  }

  const warnings = [];
  for (let index = 0; index < base.getPageCount(); index += 1) {
    const target = base.getPage(index);
    const source = overlay.getPage(index);
    const annotations = source.node.Annots();
    if (annotations && annotations.size() > 0) {
      throw new Error(`La capa de la página ${index + 1} contiene anotaciones o campos interactivos; debe aplanarse antes de superponerla.`);
    }
    const targetBox = target.getMediaBox();
    const sourceBox = source.getMediaBox();
    const targetCrop = target.getCropBox();
    const sourceCrop = source.getCropBox();
    if (targetBox.width !== sourceBox.width || targetBox.height !== sourceBox.height ||
        targetBox.x !== sourceBox.x || targetBox.y !== sourceBox.y ||
        targetCrop.width !== sourceCrop.width || targetCrop.height !== sourceCrop.height ||
        targetCrop.x !== sourceCrop.x || targetCrop.y !== sourceCrop.y ||
        target.getRotation().angle !== source.getRotation().angle) {
      warnings.push(`Página ${index + 1}: tamaños, orígenes o rotaciones diferentes; la superposición puede no coincidir.`);
    }
    if (source.node.Contents()) {
      const embedded = await base.embedPage(source, {
        left: sourceBox.x,
        bottom: sourceBox.y,
        right: sourceBox.x + sourceBox.width,
        top: sourceBox.y + sourceBox.height,
      });
      target.drawPage(embedded, { x: targetBox.x, y: targetBox.y });
    }
  }
  await fs.writeFile(outputPath, await base.save(), { flag: 'wx' });
  return warnings;
}

async function main(args) {
  if (args.length < 2 || args.length > 3) {
    throw new Error('Uso: node backend/tools/merge_pdfs.js <base.pdf> <capa.pdf> [salida.pdf]');
  }
  const basePath = path.resolve(args[0]);
  const overlayPath = path.resolve(args[1]);
  const outputPath = args[2] ? path.resolve(args[2]) :
    path.join(path.dirname(basePath), `${path.parse(basePath).name}_merge.pdf`);
  const warnings = await mergePdfs(basePath, overlayPath, outputPath);
  warnings.forEach((warning) => console.warn(`Advertencia: ${warning}`));
  console.log(`PDF generado: ${outputPath}`);
}

if (require.main === module) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { mergePdfs };
