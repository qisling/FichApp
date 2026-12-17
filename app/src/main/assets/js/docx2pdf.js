/* Convierte el document.xml (ya rellenado) a PDF con pdfmake, respetando
   anchos de columna, combinaciones, sombreados, bordes, tamaños y alineaciones del Word. */
(function (G) {
  var W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  function kids(el, name) {
    var o = [];
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 1 && n.namespaceURI === W && (!name || n.localName === name)) o.push(n);
    return o;
  }
  function kid(el, name) { return el ? kids(el, name)[0] || null : null; }
  function att(el, a) { return el ? el.getAttributeNS(W, a) || el.getAttribute('w:' + a) : null; }
  function tw(v) { return (parseFloat(v) || 0) / 20; } // twips -> pt

  function onOff(el) { if (!el) return null; var v = att(el, 'val'); return !(v === '0' || v === 'false' || v === 'off' || v === 'none'); }

  function readRPr(rPr, base) {
    var o = Object.assign({}, base);
    if (!rPr) return o;
    var b = kid(rPr, 'b'); if (b) o.bold = onOff(b);
    var i = kid(rPr, 'i'); if (i) o.italics = onOff(i);
    var u = kid(rPr, 'u'); if (u) o.underline = att(u, 'val') !== 'none';
    var caps = kid(rPr, 'caps'); if (caps) o.caps = onOff(caps);
    var sz = kid(rPr, 'sz'); if (sz) o.size = parseInt(att(sz, 'val'), 10) / 2;
    var col = kid(rPr, 'color'); if (col) { var c = att(col, 'val'); o.color = (c && c !== 'auto') ? '#' + c : null; }
    return o;
  }
  function readPPr(pPr, base) {
    var o = Object.assign({}, base);
    if (!pPr) return o;
    var sp = kid(pPr, 'spacing');
    if (sp) {
      if (att(sp, 'before') != null && att(sp, 'before') !== '') o.before = tw(att(sp, 'before'));
      if (att(sp, 'after') != null && att(sp, 'after') !== '') o.after = tw(att(sp, 'after'));
      if (att(sp, 'line')) { o.line = parseInt(att(sp, 'line'), 10); o.lineRule = att(sp, 'lineRule') || 'auto'; }
    }
    var jc = kid(pPr, 'jc'); if (jc) o.jc = att(jc, 'val');
    var ind = kid(pPr, 'ind');
    if (ind) {
      var l = att(ind, 'left') || att(ind, 'start'); if (l) o.left = tw(l);
      var r = att(ind, 'right') || att(ind, 'end'); if (r) o.right = tw(r);
      var h = att(ind, 'hanging'); if (h) { o.hanging = tw(h); o.firstLine = 0; }
      var f = att(ind, 'firstLine'); if (f) { o.firstLine = tw(f); o.hanging = 0; }
    }
    if (kid(pPr, 'contextualSpacing')) o.contextual = true;
    return o;
  }

  function Converter(stylesDoc, labels) {
    this.labels = (labels || []).slice();
    var sd = stylesDoc;
    this.defR = { size: 11, bold: false };
    this.defP = { before: 0, after: 0, line: 240, lineRule: 'auto', jc: 'left', left: 0, right: 0, hanging: 0, firstLine: 0 };
    this.pStyles = {}; this.tStyles = {};
    if (!sd) return;
    var dd = sd.getElementsByTagNameNS(W, 'docDefaults')[0];
    if (dd) {
      var rd = dd.getElementsByTagNameNS(W, 'rPrDefault')[0], pd = dd.getElementsByTagNameNS(W, 'pPrDefault')[0];
      if (rd) this.defR = readRPr(kid(rd, 'rPr'), this.defR);
      if (pd) this.defP = readPPr(kid(pd, 'pPr'), this.defP);
    }
    var st = sd.getElementsByTagNameNS(W, 'style'), self = this, raw = {};
    for (var i = 0; i < st.length; i++) raw[att(st[i], 'styleId')] = st[i];
    function resolve(id, seen) {
      var s = raw[id]; if (!s || seen[id]) return { p: {}, r: {}, tbl: null };
      seen[id] = 1;
      var bo = kid(s, 'basedOn'), base = bo ? resolve(att(bo, 'val'), seen) : { p: {}, r: {}, tbl: null };
      var tblPr = kid(s, 'tblPr');
      return { p: readPPr(kid(s, 'pPr'), base.p), r: readRPr(kid(s, 'rPr'), base.r), tbl: tblPr || base.tbl, type: att(s, 'type'), isDefault: att(s, 'default') === '1' };
    }
    Object.keys(raw).forEach(function (id) {
      var r = resolve(id, {});
      if (r.type === 'table') self.tStyles[id] = r; else self.pStyles[id] = r;
      if (r.isDefault && r.type === 'paragraph') self.defaultPStyle = id;
    });
  }

  Converter.prototype.para = function (p, ctx) {
    var pPr = kid(p, 'pPr');
    var ps = kid(pPr, 'pStyle'), sid = ps ? att(ps, 'val') : this.defaultPStyle;
    var sty = this.pStyles[sid] || { p: {}, r: {} };
    var base = Object.assign({}, this.defP, ctx.tblP || {}, sty.p);
    var pp = readPPr(pPr, base);
    var rbase = Object.assign({}, this.defR, ctx.tblR || {}, sty.r);
    var markR = readRPr(kid(pPr, 'rPr'), rbase);
    var runs = [];
    var self = this;
    (function walk(el) {
      kids(el).forEach(function (n) {
        var ln = n.localName;
        if (ln === 'r') {
          var rp = readRPr(kid(n, 'rPr'), rbase);
          kids(n).forEach(function (c) {
            var t = null;
            if (c.localName === 't') t = c.textContent;
            else if (c.localName === 'tab') t = '    ';
            else if (c.localName === 'br') t = '\n';
            if (t == null) return;
            if (rp.caps) t = t.toUpperCase();
            var o = { text: t, fontSize: rp.size, bold: !!rp.bold, italics: !!rp.italics };
            if (rp.color) o.color = rp.color;
            if (rp.underline) o.decoration = 'underline';
            runs.push(o);
          });
        } else if (ln === 'hyperlink' || ln === 'smartTag' || ln === 'ins' || ln === 'sdt' || ln === 'sdtContent' || ln === 'fldSimple') walk(n);
      });
    })(p);
    var size = runs.length ? Math.max.apply(null, runs.map(function (r) { return r.fontSize; })) : markR.size;
    var lh = pp.lineRule === 'auto' ? (pp.line || 240) / 240 : 1;
    var align = { center: 'center', right: 'right', end: 'right', both: 'justify', distribute: 'justify' }[pp.jc] || 'left';
    var isList = !!kid(pPr, 'numPr');
    var node;
    if (!runs.length || runs.every(function (r) { return r.text === ''; })) {
      // párrafo vacío: ocupa una línea
      node = { text: ' ', fontSize: markR.size, lineHeight: lh };
    } else {
      node = { text: runs, alignment: align, lineHeight: lh };
    }
    var left = pp.left || 0, first = pp.firstLine ? pp.firstLine : -(pp.hanging || 0);
    if (isList && runs.length) {
      var lbl = this.labels.shift() || '';
      var lr = { text: lbl, fontSize: size, bold: !!(runs[0] && runs[0].bold) };
      node = { columns: [{ width: Math.max(pp.hanging || 0, 18), text: lr.text, fontSize: lr.fontSize, bold: lr.bold, lineHeight: lh }, Object.assign({ width: '*' }, node)], columnGap: 0, margin: [left - (pp.hanging || 0), 0, pp.right || 0, 0] };
    } else {
      node.margin = [left, 0, pp.right || 0, 0];
      if (first > 0 && node.text && typeof node.text !== 'string') node.leadingIndent = first;
    }
    var before = pp.before || 0, after = pp.after || 0;
    if (pp.contextual && ctx.prevStyle === sid) before = 0;
    if (pp.contextual && ctx.nextStyle === sid) after = 0;
    node.margin[1] = before; node.margin[3] = after;
    ctx.lastStyle = sid;
    return node;
  };

  function borderOf(el) { if (!el) return null; var v = att(el, 'val'); return !(v === 'nil' || v === 'none'); }

  Converter.prototype.table = function (tbl) {
    var self = this;
    var tblPr = kid(tbl, 'tblPr');
    var ts = kid(tblPr, 'tblStyle'), tsty = ts ? this.tStyles[att(ts, 'val')] : null;
    var tblP = tsty ? tsty.p : {}, tblR = tsty ? tsty.r : {};
    // bordes de tabla: estilo -> directos
    var tb = { top: false, left: false, bottom: false, right: false, insideH: false, insideV: false };
    [tsty && tsty.tbl, tblPr].forEach(function (pr) {
      var b = kid(pr, 'tblBorders'); if (!b) return;
      Object.keys(tb).forEach(function (k) { var e = kid(b, k) || (k === 'left' ? kid(b, 'start') : k === 'right' ? kid(b, 'end') : null); if (e) tb[k] = borderOf(e); });
    });
    var mar = { left: 5.4, right: 5.4, top: 0, bottom: 0 };
    [tsty && tsty.tbl, tblPr].forEach(function (pr) {
      var m = kid(pr, 'tblCellMar'); if (!m) return;
      Object.keys(mar).forEach(function (k) { var e = kid(m, k) || (k === 'left' ? kid(m, 'start') : k === 'right' ? kid(m, 'end') : null); if (e) mar[k] = tw(att(e, 'w')); });
    });
    var grid = kids(kid(tbl, 'tblGrid'), 'gridCol').map(function (g) { return tw(att(g, 'w')); });
    var ncol = grid.length;
    var ind = kid(tblPr, 'tblInd'); var indent = ind && att(ind, 'type') !== 'pct' ? tw(att(ind, 'w')) : 0;
    var trs = kids(tbl, 'tr');
    // matriz de ocupación
    var M = trs.map(function () { return new Array(ncol).fill(null); });
    var heights = [];
    trs.forEach(function (tr, ri) {
      var trPr = kid(tr, 'trPr');
      var h = kid(trPr, 'trHeight'); heights[ri] = h ? tw(att(h, 'val')) : 0;
      var col = 0;
      var gb = kid(trPr, 'gridBefore'); if (gb) { var n = parseInt(att(gb, 'val'), 10) || 0; for (var k = 0; k < n; k++) M[ri][col++] = { empty: true }; }
      kids(tr, 'tc').forEach(function (tc) {
        var tcPr = kid(tc, 'tcPr');
        var gs = kid(tcPr, 'gridSpan'), span = gs ? parseInt(att(gs, 'val'), 10) || 1 : 1;
        var vm = kid(tcPr, 'vMerge'), vmv = vm ? (att(vm, 'val') || 'continue') : null;
        if (col >= ncol) return;
        span = Math.min(span, ncol - col);
        M[ri][col] = { tc: tc, span: span, vm: vmv };
        for (var k = 1; k < span; k++) M[ri][col + k] = { covered: true };
        col += span;
      });
      while (col < ncol) M[ri][col++] = { empty: true };
    });
    var body = [];
    trs.forEach(function (tr, ri) {
      var row = [];
      for (var c = 0; c < ncol; c++) {
        var m = M[ri][c];
        if (!m || m.covered || m.vm === 'continue') { row.push({}); continue; }
        if (m.empty) { row.push({ text: '', border: [false, false, false, false] }); continue; }
        var tc = m.tc, tcPr = kid(tc, 'tcPr');
        var rs = 1;
        if (m.vm === 'restart') { for (var k = ri + 1; k < trs.length; k++) { var n = M[k][c]; if (n && n.vm === 'continue') rs++; else break; } }
        var ctx = { tblP: tblP, tblR: tblR };
        var ps = kids(tc).filter(function (e) { return e.localName === 'p' || e.localName === 'tbl'; });
        var stack = ps.map(function (e, i) {
          if (e.localName === 'tbl') return self.table(e);
          var pst = kid(kid(e, 'pPr'), 'pStyle');
          return self.para(e, ctx);
        });
        var cellMar = mar;
        var tm = kid(tcPr, 'tcMar');
        if (tm) { cellMar = Object.assign({}, mar); ['left', 'right', 'top', 'bottom'].forEach(function (k) { var e = kid(tm, k); if (e) cellMar[k] = tw(att(e, 'w')); }); }
        var cellNode = { stack: stack, margin: [cellMar.left, cellMar.top, cellMar.right, cellMar.bottom] };
        var shd = kid(tcPr, 'shd'); if (shd) { var f = att(shd, 'fill'); if (f && f !== 'auto' && f !== 'FFFFFF') cellNode.fillColor = '#' + f; }
        var va = kid(tcPr, 'vAlign'); if (va) { var v = att(va, 'val'); cellNode.verticalAlignment = v === 'center' ? 'middle' : v === 'bottom' ? 'bottom' : 'top'; }
        // bordes
        var lastRow = ri + rs - 1 === trs.length - 1, lastCol = c + m.span === ncol;
        var bd = [c === 0 ? tb.left : tb.insideV, ri === 0 ? tb.top : tb.insideH, lastCol ? tb.right : tb.insideV, lastRow ? tb.bottom : tb.insideH];
        var tcb = kid(tcPr, 'tcBorders');
        if (tcb) {
          [['left', 'start'], ['top'], ['right', 'end'], ['bottom']].forEach(function (names, i) {
            for (var j = 0; j < names.length; j++) { var e = kid(tcb, names[j]); if (e) { bd[i] = borderOf(e); break; } }
          });
        }
        if (rs > 1) { // borde inferior lo define la última celda combinada
          var lastM = M[ri + rs - 1][c], ltb = lastM && lastM.tc ? kid(kid(lastM.tc, 'tcPr'), 'tcBorders') : null;
          var lb = ltb ? kid(ltb, 'bottom') : null;
          bd[3] = lb ? borderOf(lb) : (lastRow ? tb.bottom : tb.insideH);
        }
        cellNode.border = bd;
        if (m.span > 1) cellNode.colSpan = m.span;
        if (rs > 1) cellNode.rowSpan = rs;
        row.push(cellNode);
      }
      body.push(row);
    });
    return {
      table: { widths: grid, body: body, heights: function (i) { return heights[i] || 'auto'; }, dontBreakRows: true },
      layout: {
        hLineWidth: function () { return 0.5; }, vLineWidth: function () { return 0.5; },
        hLineColor: function () { return '#000'; }, vLineColor: function () { return '#000'; },
        paddingLeft: function () { return 0; }, paddingRight: function () { return 0; },
        paddingTop: function () { return 0; }, paddingBottom: function () { return 0; }
      },
      margin: [indent - mar.left, 0, 0, 0]
    };
  };

  Converter.prototype.body = function (bodyEl) {
    var self = this, out = [];
    var els = kids(bodyEl).filter(function (e) { return e.localName === 'p' || e.localName === 'tbl'; });
    var styleOf = function (e) { if (!e || e.localName !== 'p') return null; var ps = kid(kid(e, 'pPr'), 'pStyle'); return ps ? att(ps, 'val') : self.defaultPStyle; };
    els.forEach(function (e, i) {
      if (e.localName === 'tbl') { out.push(self.table(e)); return; }
      var hasBreak = Array.prototype.some.call(e.getElementsByTagNameNS(W, 'br'), function (b) { return att(b, 'type') === 'page'; });
      var node = self.para(e, { prevStyle: styleOf(els[i - 1]), nextStyle: styleOf(els[i + 1]) });
      if (hasBreak) node.pageBreak = 'after';
      out.push(node);
    });
    return out;
  };

  /* doc: XML Document rellenado; stylesXml: string */
  function toDocDefinition(doc, stylesXml, labels) {
    var sd = stylesXml ? new DOMParser().parseFromString(stylesXml, 'application/xml') : null;
    var conv = new Converter(sd, labels);
    var body = doc.getElementsByTagNameNS(W, 'body')[0];
    var sect = kid(body, 'sectPr');
    var pg = kid(sect, 'pgSz'), pm = kid(sect, 'pgMar');
    var size = pg ? { width: tw(att(pg, 'w')), height: tw(att(pg, 'h')) } : 'LETTER';
    var margins = pm ? [tw(att(pm, 'left')), tw(att(pm, 'top')), tw(att(pm, 'right')), tw(att(pm, 'bottom'))] : [72, 72, 72, 72];
    return {
      pageSize: size, pageMargins: margins,
      defaultStyle: { font: 'Arial', fontSize: 11 },
      content: conv.body(body)
    };
  }

  G.Docx2Pdf = { toDocDefinition: toDocDefinition };
})(window);
