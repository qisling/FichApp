/* Exportación: Word (plantilla original rellenada) y PDF (render del mismo Word) */
(function (G) {
  var LABELS = { concurrencia: ['1-', '2-', '3-', '3.1-', '4-'], diligencias: ['1-', '2-', '3-', '4-', '5-'] };
  var fontsReady = false;
  function initFonts() {
    if (fontsReady) return;
    pdfMake.addVirtualFileSystem(window.FICHA_FONTS);
    pdfMake.addFonts({ Arial: { normal: 'LS-R.ttf', bold: 'LS-B.ttf', italics: 'LS-R.ttf', bolditalics: 'LS-B.ttf' }, Roboto: { normal: 'LS-R.ttf', bold: 'LS-B.ttf', italics: 'LS-R.ttf', bolditalics: 'LS-B.ttf' } });
    fontsReady = true;
  }
  async function build(tipo, data) {
    var r = await DocxFill.fill(tipo, window.FICHA_TEMPLATES[tipo], data);
    return r;
  }
  async function word(tipo, data) {
    var r = await build(tipo, data);
    return r.zip.generateAsync({ type: 'base64', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', compression: 'DEFLATE' });
  }
  async function pdf(tipo, data) {
    initFonts();
    var r = await build(tipo, data);
    var styles = await r.zip.file('word/styles.xml').async('string');
    var dd = Docx2Pdf.toDocDefinition(r.doc, styles, LABELS[tipo]);
    return pdfMake.createPdf(dd).getBase64();
  }
  G.FichaExport = { word: word, pdf: pdf };
})(window);
