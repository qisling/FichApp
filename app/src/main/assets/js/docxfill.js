/* Rellena la plantilla .docx ORIGINAL (formato intacto) con los datos de la ficha. */
(function (G) {
  var WNS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  var XMLNS = 'http://www.w3.org/XML/1998/namespace';

  function up(v) { return (v == null ? '' : String(v)).toUpperCase(); }
  function dash(v) { v = up(v).trim(); return v === '' ? '-' : v; }
  function fmtDate(iso) {
    if (!iso) return '';
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    return m ? m[3] + '-' + m[2] + '-' + m[1] : iso;
  }
  function edad(nac, ref) {
    if (!nac) return '';
    var a = new Date(nac + 'T12:00:00'), b = ref ? new Date(ref + 'T12:00:00') : new Date();
    if (isNaN(a) || isNaN(b)) return '';
    var e = b.getFullYear() - a.getFullYear();
    if (b.getMonth() < a.getMonth() || (b.getMonth() === a.getMonth() && b.getDate() < a.getDate())) e--;
    return e >= 0 ? String(e) : '';
  }

  function kids(el, name) {
    var out = [];
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 1 && n.namespaceURI === WNS && n.localName === name) out.push(n);
    return out;
  }
  function kid(el, name) { return kids(el, name)[0] || null; }
  function textOf(el) {
    var ts = el.getElementsByTagNameNS(WNS, 't'), s = '';
    for (var i = 0; i < ts.length; i++) s += ts[i].textContent;
    return s;
  }
  function rows(tbl) { return kids(tbl, 'tr'); }
  function cell(tbl, r, c) {
    var tr = rows(tbl)[r];
    if (!tr) throw new Error('Fila ' + r + ' no existe');
    var tc = kids(tr, 'tc')[c];
    if (!tc) throw new Error('Celda ' + r + ',' + c + ' no existe');
    return tc;
  }

  /* Escribe líneas de texto en una celda conservando el formato de su párrafo y su primer run. */
  function setCell(tc, value, opts) {
    opts = opts || {};
    var doc = tc.ownerDocument;
    var lines = Array.isArray(value) ? value : String(value == null ? '' : value).split('\n');
    var ps = kids(tc, 'p');
    var textPs = ps.filter(function (p) { return textOf(p).trim() !== ''; });
    var slots = textPs.length ? textPs : [ps[0]];
    // modelo de formato
    var baseP = slots[0];
    var runModel = null;
    kids(baseP, 'r').some(function (r) { if (kid(r, 't')) { runModel = r; return true; } return false; });
    var rPr = runModel ? kid(runModel, 'rPr') : null;
    if (!rPr) { var pPr0 = kid(baseP, 'pPr'); var mark = pPr0 ? kid(pPr0, 'rPr') : null; if (mark) rPr = mark; }

    function fillPara(p, text) {
      // quitar runs y elementos de corrección
      for (var n = p.firstChild; n;) {
        var nx = n.nextSibling;
        if (n.nodeType === 1 && n.localName !== 'pPr') p.removeChild(n);
        n = nx;
      }
      if (text === '') return;
      var r = doc.createElementNS(WNS, 'w:r');
      if (rPr) {
        var rp = doc.createElementNS(WNS, 'w:rPr');
        for (var c = rPr.firstChild; c; c = c.nextSibling) if (c.nodeType === 1) rp.appendChild(c.cloneNode(true));
        r.appendChild(rp);
      }
      var t = doc.createElementNS(WNS, 'w:t');
      t.setAttributeNS(XMLNS, 'xml:space', 'preserve');
      t.textContent = text;
      r.appendChild(t);
      p.appendChild(r);
    }
    // ajustar cantidad de párrafos-slot
    var last = slots[slots.length - 1];
    while (slots.length < lines.length) {
      var np = baseP.cloneNode(true);
      last.parentNode.insertBefore(np, last.nextSibling);
      last = np; slots.push(np);
    }
    while (slots.length > lines.length) { var rm = slots.pop(); rm.parentNode.removeChild(rm); }
    lines.forEach(function (ln, i) { fillPara(slots[i], ln); });
  }

  function put(tbl, r, c, v, blankOk) { setCell(cell(tbl, r, c), blankOk ? up(v).trim() : dash(v)); }
  function putLines(tbl, r, c, v) {
    var s = up(v).replace(/\r/g, '').replace(/\s+$/, '');
    setCell(cell(tbl, r, c), s.trim() === '' ? '-' : s.split('\n'));
  }

  /* Persona completa: offsets relativos a la fila ESTADO */
  function person(tbl, o, p, ref, kind) {
    put(tbl, o, 1, p.estado);
    put(tbl, o + 2, 0, p.nombres); put(tbl, o + 2, 1, p.apPat); put(tbl, o + 2, 2, p.apMat); put(tbl, o + 2, 3, p.apodo);
    put(tbl, o + 3, 1, p.sexo); put(tbl, o + 3, 3, p.docTipo); put(tbl, o + 3, 5, p.docNro); put(tbl, o + 3, 7, p.nacionalidad);
    put(tbl, o + 4, 1, p.paisNac); put(tbl, o + 4, 3, p.ciudadNac);
    put(tbl, o + 5, 1, fmtDate(p.fechaNac)); put(tbl, o + 5, 3, p.edad || edad(p.fechaNac, ref)); put(tbl, o + 5, 5, p.estadoCivil);
    put(tbl, o + 6, 1, p.escolaridad); put(tbl, o + 6, 3, p.profesion); put(tbl, o + 6, 5, p.institucion);
    put(tbl, o + 8, 0, p.domLugar); put(tbl, o + 8, 1, p.domVia); put(tbl, o + 8, 2, p.domNombre); put(tbl, o + 8, 3, p.domNum); put(tbl, o + 8, 4, p.domDepto); put(tbl, o + 8, 5, p.domBlock);
    put(tbl, o + 10, 0, p.domInter); put(tbl, o + 10, 1, p.domVilla); put(tbl, o + 10, 2, p.domComuna); put(tbl, o + 10, 3, p.domRegion);
    put(tbl, o + 11, 1, p.etnia); put(tbl, o + 11, 3, p.equidad);
    put(tbl, o + 12, 1, up(p.nombreSocial).trim() || '(SOLO EQUIDAD DE GENERO)'); put(tbl, o + 12, 3, p.sitCalle);
    put(tbl, o + 13, 1, p.discap); put(tbl, o + 13, 3, p.discapTipo);
    put(tbl, o + 14, 1, p.consumo); put(tbl, o + 14, 3, p.consumoTipo);
    put(tbl, o + 15, 1, p.antec); put(tbl, o + 15, 3, p.antecTipo);
    var k = o + 16;
    if (kind === 'imputado') { put(tbl, k, 1, p.actaSalud); put(tbl, k, 3, p.constatacion); k++; }
    put(tbl, k, 1, p.gepol);
    put(tbl, k + 1, 1, p.arraigo); put(tbl, k + 1, 3, p.predes);
    if (kind === 'victimaC') {
      put(tbl, k + 3, 1, p.nnTipo); put(tbl, k + 3, 3, p.nnSexo); put(tbl, k + 3, 5, p.nnEdad);
      put(tbl, k + 4, 1, p.nnOtros);
      put(tbl, k + 5, 2, p.madreDoc); put(tbl, k + 5, 4, p.madreNombre);
      put(tbl, k + 6, 2, p.padreDoc); put(tbl, k + 6, 4, p.padreNombre);
    }
  }

  function lugar(tbl, x, v0, v1, extra) {
    put(tbl, 0, 1, v0); put(tbl, 0, 3, x.gps); put(tbl, 1, 1, v1);
    put(tbl, 3, 0, x.lugar); put(tbl, 3, 1, x.via); put(tbl, 3, 2, x.nombre); put(tbl, 3, 3, x.num); put(tbl, 3, 4, x.depto); put(tbl, 3, 5, x.block);
    put(tbl, 5, 0, x.inter); put(tbl, 5, 1, x.villa); put(tbl, 5, 2, x.comuna); put(tbl, 5, 3, x.region);
    if (extra) { put(tbl, 6, 1, x.medico); put(tbl, 6, 3, x.lacrim); }
  }

  function firma(tbl, d) {
    setCell(cell(tbl, 0, 1), [up(d.jefeNombre).trim() || '-', up(d.jefeGrado).trim()].filter(function (s, i) { return i === 0 || s; }));
    setCell(cell(tbl, 1, 1), [up(d.redNombre).trim() || '-', up(d.redGrado).trim()].filter(function (s, i) { return i === 0 || s; }));
  }

  function distrib(tbl, list) {
    list = (list || []).filter(function (x) { return (x.dest || '').trim(); });
    var rs = rows(tbl);
    if (!list.length) list = [{ dest: '-', cant: '' }];
    var model = rs[0];
    var parent = model.parentNode;
    rs.forEach(function (r) { parent.removeChild(r); });
    list.forEach(function (x) {
      var r = model.cloneNode(true);
      parent.appendChild(r);
      var tcs = kids(r, 'tc');
      setCell(tcs[0], up(x.dest)); setCell(tcs[1], up(x.cant));
    });
  }

  /* Repite un bloque [tabla + separadores] n veces, en lugar del bloque original */
  function repeatTable(tbl, items, fill, spacerSource) {
    var parent = tbl.parentNode;
    var spacer = spacerSource ? spacerSource.cloneNode(true) : null;
    if (!items.length) items = [{}];
    var anchor = tbl;
    items.forEach(function (it, i) {
      var t = i === 0 ? tbl : tbl.__model.cloneNode(true);
      if (i > 0) {
        if (spacer) { var sp = spacer.cloneNode(true); parent.insertBefore(sp, anchor.nextSibling); anchor = sp; }
        parent.insertBefore(t, anchor.nextSibling); anchor = t;
      }
      fill(t, it, i);
    });
  }
  function prepModel(tbl) { tbl.__model = tbl.cloneNode(true); return tbl; }
  function emptyParaAfter(el) {
    for (var n = el.nextSibling; n; n = n.nextSibling) {
      if (n.nodeType !== 1) continue;
      if (n.localName === 'p' && textOf(n).trim() === '') return n;
      return null;
    }
    return null;
  }

  function addFolio(body, afterEl, d) {
    var parts = [];
    if ((d.folio || '').trim()) parts.push('FOLIO INTERNO ' + up(d.folio).trim());
    if ((d.wb || '').trim()) parts.push('WB ' + up(d.wb).trim());
    var txt = parts.join(', ');
    if ((d.ruc || '').trim()) txt += (txt ? ' ' : '') + 'RUC ' + up(d.ruc).trim();
    if (!txt) return;
    var doc = body.ownerDocument;
    var x = new DOMParser().parseFromString('<w:p xmlns:w="' + WNS + '"><w:pPr><w:jc w:val="right"/><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:b/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:b/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr><w:t xml:space="preserve"></w:t></w:r></w:p>', 'application/xml');
    var np = doc.importNode(x.documentElement, true);
    np.getElementsByTagNameNS(WNS, 't')[0].textContent = txt;
    body.insertBefore(np, afterEl.nextSibling);
  }

  function fillConcurrencia(body, d) {
    var T = kids(body, 'tbl');
    var ref = d.fecha;
    put(T[0], 0, 3, d.nro, true); setCell(cell(T[0], 1, 0), up(d.unidad).split('\n')); put(T[0], 1, 3, fmtDate(d.fecha));
    put(T[0], 2, 4, fmtDate(d.comFecha)); put(T[0], 3, 4, d.comHora);
    put(T[1], 0, 1, d.fiscalia); put(T[1], 1, 1, d.hecho); put(T[1], 1, 3, d.modalidad); put(T[1], 1, 5, d.armaEsp);
    put(T[1], 2, 1, d.marca); put(T[1], 2, 3, d.calibre); put(T[1], 2, 5, d.serie);
    // víctimas: filas 1..23 se repiten
    var vs = d.victimas && d.victimas.length ? d.victimas : [{}];
    var t2 = T[2], rs = rows(t2);
    put(t2, 0, 1, String(vs.length).padStart(2, '0'));
    var block = rs.slice(1, 24).map(function (r) { return r.cloneNode(true); });
    for (var i = 1; i < vs.length; i++) block.forEach(function (r) { t2.appendChild(r.cloneNode(true)); });
    vs.forEach(function (p, i) { person(t2, 1 + i * 23, p, ref, 'victimaC'); });
    var s = d.sitio || {}, pe = d.principio || {};
    lugar(T[3], s, fmtDate(s.fecha), s.hora, true);
    lugar(T[4], pe, fmtDate(pe.fecha), pe.bloque, false);
    addFolio(body, T[4], d);
    var t5 = T[5];
    putLines(t5, 1, 0, d.modus); put(t5, 3, 0, d.hallazgo);
    put(t5, 5, 0, d.movil); put(t5, 5, 1, d.movilDet);
    put(t5, 6, 1, d.dauNro); put(t5, 6, 3, fmtDate(d.dauFecha)); put(t5, 6, 5, d.dauHora);
    put(t5, 7, 1, d.diagnostico); put(t5, 8, 1, d.examen); put(t5, 8, 4, d.data);
    put(t5, 10, 0, d.causa); put(t5, 12, 0, d.protocolo);
    put(t5, 13, 1, d.relacion); put(t5, 14, 0, d.relacionDet); put(t5, 15, 1, d.connotacion); put(t5, 16, 1, d.otro);
    firma(T[6], d);
    distrib(T[7], d.distrib);
  }

  function fillDiligencias(body, d) {
    var T = kids(body, 'tbl');
    var ref = d.fecha;
    put(T[0], 0, 3, d.nro, true); setCell(cell(T[0], 1, 0), up(d.unidad).split('\n')); put(T[0], 1, 3, fmtDate(d.fecha));
    put(T[1], 0, 1, d.fiscalia); put(T[1], 1, 1, d.fiNro); put(T[1], 1, 3, fmtDate(d.fiFecha));
    put(T[1], 2, 1, d.hecho); put(T[1], 2, 3, d.modalidad); put(T[1], 3, 1, d.fechaHecho ? fmtDate(d.fechaHecho) : '');
    put(T[1], 3, 3, d.lugarHecho); put(T[1], 4, 1, d.direccion);
    var vs = d.victimas && d.victimas.length ? d.victimas : [{}];
    put(T[2], 0, 1, String(vs.length));
    // T3 = modelo víctima; T4 = 2a víctima del ejemplo -> se elimina
    var t3 = prepModel(T[3]), t4 = T[4];
    var spacer = emptyParaAfter(t3);
    // eliminar t4 y separadores entre t3 y t4
    for (var n = t3.nextSibling; n && n !== t4;) { var nx = n.nextSibling; n.parentNode.removeChild(n); n = nx; }
    t4.parentNode.removeChild(t4);
    repeatTable(t3, vs, function (t, p) {
      put(t, 1, 0, p.nombres); put(t, 1, 1, p.apPat); put(t, 1, 2, p.apMat); put(t, 1, 3, p.apodo); put(t, 1, 4, p.sexo);
      put(t, 2, 1, p.docTipo); put(t, 2, 3, p.docNro);
    }, spacer);
    var im = d.imputados && d.imputados.length ? d.imputados : [{}];
    put(T[5], 0, 1, String(d.imputados ? d.imputados.length : 0));
    var t6 = prepModel(T[6]);
    var sp6 = emptyParaAfter(t6);
    repeatTable(t6, im, function (t, p) { person(t, 0, p, ref, 'imputado'); }, sp6);
    var dets = im.filter(function (p) { var x = p.det || {}; return x.fecha || x.lugar || x.unidad || x.disposicion || x.infopol; });
    if (!dets.length) dets = [{ det: {} }];
    var t7 = prepModel(T[7]);
    repeatTable(t7, dets, function (t, p) {
      var x = p.det || {};
      put(t, 0, 1, fmtDate(x.fecha)); put(t, 0, 3, x.lugar);
      put(t, 1, 1, x.institucion); put(t, 1, 3, x.otro);
      put(t, 2, 1, x.unidad); put(t, 2, 3, x.infopol); put(t, 2, 5, fmtDate(x.infopolFecha));
      put(t, 3, 1, x.disposicion);
    }, emptyParaAfter(t7) || spacer);
    var t8 = T[8];
    putLines(t8, 1, 0, d.modus);
    put(t8, 3, 0, d.movil); put(t8, 3, 1, d.movilDet);
    put(t8, 4, 1, d.relacion); put(t8, 5, 0, d.relacionDet); put(t8, 6, 1, d.connotacion); put(t8, 7, 1, d.otro, true);
    put(T[9], 0, 1, d.incautacion); putLines(T[9], 2, 0, d.especies);
    // personal
    var t10 = T[10], r10 = rows(t10);
    var model = r10[2], tail = r10[r10.length - 1], par = model.parentNode;
    r10.slice(2, r10.length - 1).forEach(function (r) { par.removeChild(r); });
    var g = (d.gestores || []).filter(function (x) { return (x.nombre || '').trim(); });
    var c = (d.colaboradores || []).filter(function (x) { return (x.nombre || x.unidad || '').trim(); });
    var nrow = Math.max(g.length, c.length, 1);
    for (var i = 0; i < nrow; i++) {
      var r = model.cloneNode(true); par.insertBefore(r, tail);
      var tcs = kids(r, 'tc'), a = g[i] || {}, k = c[i] || {};
      setCell(tcs[0], up(a.grado).trim()); setCell(tcs[1], up(a.nombre).trim());
      setCell(tcs[2], up(k.grado).trim()); setCell(tcs[3], up(k.nombre).trim()); setCell(tcs[4], up(k.unidad).trim());
    }
    firma(T[11], d);
    distrib(T[12], d.distrib);
  }

  /* zipB64: plantilla en base64. Devuelve {zip, xmlDoc} rellenado */
  async function fill(tipo, zipB64, d) {
    var zip = await JSZip.loadAsync(zipB64, { base64: true });
    var xml = await zip.file('word/document.xml').async('string');
    var doc = new DOMParser().parseFromString(xml, 'application/xml');
    var body = doc.getElementsByTagNameNS(WNS, 'body')[0];
    if (tipo === 'diligencias') fillDiligencias(body, d); else fillConcurrencia(body, d);
    var out = new XMLSerializer().serializeToString(doc);
    zip.file('word/document.xml', out);
    return { zip: zip, doc: doc };
  }

  G.DocxFill = { fill: fill, fmtDate: fmtDate, edad: edad, WNS: WNS };
})(window);
