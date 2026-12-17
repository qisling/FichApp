/* FichApp — llenado de Fichas de Concurrencia y de Diligencias */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var KEY = 'fichapp.fichas', KEYCFG = 'fichapp.config';

  /* ---------- listas ---------- */
  var LS = {
    sexo: ['M', 'F'],
    doc: ['CEDULA DE IDENTIDAD', 'CEDULA', 'PASAPORTE', 'DNI', 'SIN DOCUMENTO'],
    estadoV: ['FALLECIDO', 'LESIONADO'],
    estadoI: ['DETENIDO', 'PRÓFUGO', 'IDENTIFICADO', 'FORMALIZADO', 'EN LIBERTAD'],
    civil: ['SOLTERO', 'SOLTERA', 'CASADO', 'CASADA', 'CONVIVIENTE CIVIL', 'DIVORCIADO', 'DIVORCIADA', 'VIUDO', 'VIUDA', 'SE IGNORA'],
    escol: ['SIN ESTUDIOS', 'BASICOS', 'MEDIOS', 'TECNICOS', 'UNIVERSITARIOS', 'SE IGNORA'],
    nac: ['CHILENA', 'CHILENO', 'VENEZOLANA', 'VENEZOLANO', 'PERUANA', 'PERUANO', 'COLOMBIANA', 'COLOMBIANO', 'BOLIVIANA', 'BOLIVIANO', 'HAITIANA', 'HAITIANO', 'ARGENTINA', 'ARGENTINO'],
    pais: ['CHILE', 'VENEZUELA', 'PERU', 'COLOMBIA', 'BOLIVIA', 'HAITI', 'ARGENTINA', 'ECUADOR'],
    via: ['CALLE', 'PASAJE', 'AVENIDA', 'CAMINO', 'RUTA', 'SENDERO', 'CALLEJON'],
    domLugar: ['CASA', 'DEPARTAMENTO', 'MEDIAGUA', 'PIEZA', 'SITIO', 'PARCELA'],
    lugarEsp: ['VÍA PUBLICA', 'HOSPITAL', 'DOMICILIO', 'CASA', 'DEPARTAMENTO', 'CESFAM', 'SAPU', 'SAR', 'CLINICA', 'LOCAL COMERCIAL', 'SITIO ERIAZO', 'PLAZA', 'VEHICULO'],
    region: ['BIOBIO', 'BIO BIO', 'DEL BIOBIO', 'ÑUBLE', 'MAULE', 'ARAUCANIA', 'METROPOLITANA', 'VALPARAISO', 'O\'HIGGINS', 'LOS RIOS', 'LOS LAGOS', 'ANTOFAGASTA', 'COQUIMBO', 'ATACAMA', 'TARAPACA', 'ARICA Y PARINACOTA', 'AYSEN', 'MAGALLANES'],
    comuna: ['CONCEPCIÓN', 'TALCAHUANO', 'HUALPÉN', 'SAN PEDRO DE LA PAZ', 'CHIGUAYANTE', 'CORONEL', 'LOTA', 'PENCO', 'TOMÉ', 'HUALQUI', 'FLORIDA', 'SANTA JUANA', 'ARAUCO', 'LEBU', 'CAÑETE', 'CURANILAHUE', 'LOS ÁLAMOS', 'CONTULMO', 'TIRÚA', 'LOS ÁNGELES', 'CABRERO', 'YUMBEL', 'LAJA', 'NACIMIENTO', 'MULCHÉN', 'SANTA BÁRBARA', 'CHILLÁN'],
    fiscalia: ['LOCAL DE CONCEPCIÓN', 'SACFI', 'SAC ECOH BIOBIO', 'LOCAL DE TALCAHUANO', 'LOCAL DE CORONEL', 'LOCAL DE LOTA', 'LOCAL DE TOMÉ', 'LOCAL DE SAN PEDRO DE LA PAZ', 'LOCAL DE CHIGUAYANTE'],
    hecho: ['HOMICIDIO', 'HOMICIDIO FRUSTRADO', 'HOMICIDIO CALIFICADO', 'FEMICIDIO', 'PARRICIDIO', 'INFANTICIDIO', 'HALLAZGO DE CADAVER', 'MUERTE EN INVESTIGACION'],
    modalidad: ['ARMA DE FUEGO', 'ARMA BLANCA', 'ELEMENTO CONTUNDENTE', 'GOLPES', 'ASFIXIA', 'ATROPELLO', 'QUEMADURAS', 'SE IGNORA'],
    arma: ['PISTOLA', 'REVOLVER', 'ESCOPETA', 'FUSIL', 'SUBAMETRALLADORA', 'ARMA HECHIZA', 'CUCHILLO'],
    calibre: ['9MM', '.22', '.38', '.40', '.45', '.380', '12', '5.56', '7.62'],
    bloque: ['MADRUGADA', 'MAÑANA', 'TARDE', 'NOCHE'],
    movil: ['RENCILLAS ANTERIORES', 'ALTERCADO', 'AJUSTE DE CUENTAS', 'ROBO', 'NARCOTRAFICO', 'PASIONAL', 'VIOLENCIA INTRAFAMILIAR', 'SE IGNORA'],
    gradoCorto: ['PFT', 'SPF', 'COM', 'SBC', 'ISP', 'SIP', 'DET'],
    gradoLargo: ['PREFECTO', 'SUBPREFECTO', 'COMISARIO', 'COMISARIA', 'SUBCOMISARIO', 'SUBCOMISARIA', 'INSPECTOR', 'INSPECTORA', 'SUBINSPECTOR', 'DETECTIVE'],
    unidadColab: ['BH COC', 'BICRIM COC', 'BIRO COC', 'BIP CONCEPCION', 'BIP LEBU', 'BICRIM CORONEL', 'BICRIM TOMÉ', 'BICRIM THNO', 'BICRIM CHGTE', 'BRIANCO COC', 'LACRIM COC'],
    distrib: ['SUBDIROP', 'REPOL BIOBIO', 'JENADEP', 'PROCOC', 'PMJENADEP', 'PMANACRIM', 'PMRECOC', 'BRIANCO COC', 'ANALISIS COC', 'ARCHIVO'],
    nnTipo: ['CUERPO NO IDENTIFICADO', 'LACTANTE', 'FETO', 'OSAMENTA'],
    institucion: ['POLICIA DE INVESTIGACIONES', 'CARABINEROS DE CHILE', 'GENDARMERIA', 'CIVIL']
  };

  /* ---------- configuración por defecto (tomada de tus fichas) ---------- */
  var DEF_CFG = {
    unidadC: 'BRIGADA DE HOMICIDIOS CONCEPCION',
    unidadD: 'BRIGADA DE HOMICIDIOS CONCEPCION\nFUERZA DE TAREA HOMICIDIOS CONCEPCIÓN',
    fiscalia: '',
    jefeNombre: '', jefeGrado: '',
    funcionarios: [],
    redNombre: '', redGrado: '',
    distribC: ['REPOL BIOBIO', 'PROCOC', 'PMJENADEP', 'PMRECOC', 'ANALISIS COC', 'ARCHIVO'].map(function (d) { return { dest: d, cant: '01' }; }),
    distribD: ['SUBDIROP', 'REPOL BIOBIO', 'JENADEP', 'PROCOC', 'PMJENADEP', 'PMANACRIM', 'PMRECOC', 'BRIANCO COC', 'BICRIM CHGTE', 'BICRIM THNO', 'BIP CONCEPCION', 'BIP LEBU', 'BICRIM CORONEL', 'BICRIM TOMÉ', 'ANALISIS COC', 'ARCHIVO'].map(function (d) { return { dest: d, cant: '1' }; }),
    gestores: [],
    autoCaps: true
  };

  function load(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast('No se pudo guardar: ' + e.message); } }
  var cfg = Object.assign({}, DEF_CFG, load(KEYCFG, {}));
  if (/GUZM/i.test(cfg.jefeNombre || '')) { cfg.jefeNombre = ''; cfg.jefeGrado = ''; }
  cfg.funcionarios = cfg.funcionarios || [];
  var fichas = load(KEY, []);
  var cur = null;
  function today() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  function nowTime() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- RUT ---------- */
  function rutClean(v) { return String(v || '').toUpperCase().replace(/[^0-9K]/g, ''); }
  function rutFmt(v) { var c = rutClean(v); if (c.length < 2) return String(v || '').toUpperCase(); return c.slice(0, -1) + '-' + c.slice(-1); }
  function rutOk(v) {
    var c = rutClean(v); if (c.length < 2) return false;
    var b = c.slice(0, -1), dv = c.slice(-1), s = 0, m = 2;
    for (var i = b.length - 1; i >= 0; i--) { s += parseInt(b[i], 10) * m; m = m === 7 ? 2 : m + 1; }
    var r = 11 - (s % 11), e = r === 11 ? '0' : r === 10 ? 'K' : String(r);
    return e === dv;
  }

  /* ---------- nueva ficha ---------- */
  function emptyPerson(kind) {
    return kind === 'imp'
      ? { estado: 'DETENIDO', sexo: 'M', docTipo: 'CEDULA DE IDENTIDAD', nacionalidad: 'CHILENO', paisNac: 'CHILE', domLugar: 'CASA', domVia: 'CALLE', domRegion: 'BIOBIO', sitCalle: 'NO', discap: 'NO', arraigo: '', predes: 'NO', det: { institucion: 'POLICIA DE INVESTIGACIONES' } }
      : { estado: 'FALLECIDO', sexo: 'M', docTipo: 'CEDULA', nacionalidad: 'CHILENA', paisNac: 'CHILE', domLugar: 'CASA', domVia: 'CALLE', domRegion: 'BIOBIO', equidad: 'NO', sitCalle: 'NO', discap: 'NO', antec: 'NO', gepol: 'S/A', arraigo: 'NO', predes: 'NO' };
  }
  function newFicha(tipo) {
    var d = {
      fecha: today(), fiscalia: cfg.fiscalia || '',
      jefeNombre: cfg.jefeNombre, jefeGrado: cfg.jefeGrado, redNombre: cfg.redNombre, redGrado: cfg.redGrado
    };
    if (tipo === 'concurrencia') {
      Object.assign(d, {
        unidad: cfg.unidadC, comFecha: today(), comHora: nowTime(), modalidad: 'ARMA DE FUEGO',
        victimas: [emptyPerson('vic')],
        sitio: { fecha: today(), via: 'CALLE', region: 'BIO BIO', medico: 'NO', lacrim: 'SI' },
        principio: { fecha: today(), via: 'CALLE', region: 'BIO BIO' },
        connotacion: 'NO', distrib: clone(cfg.distribC)
      });
    } else {
      Object.assign(d, {
        unidad: cfg.unidadD, modalidad: 'ARMA DE FUEGO',
        victimas: [{ sexo: 'M', docTipo: 'CEDULA DE IDENTIDAD' }],
        imputados: [emptyPerson('imp')],
        connotacion: 'NO', incautacion: 'NO',
        gestores: clone(cfg.gestores || []), colaboradores: [],
        distrib: clone(cfg.distribD)
      });
    }
    return { id: uid(), tipo: tipo, created: Date.now(), updated: Date.now(), data: d };
  }

  function titulo(f) {
    var d = f.data, v = (d.victimas || [])[0] || {};
    var nom = [v.nombres, v.apPat].filter(Boolean).join(' ').trim();
    return (d.hecho || 'SIN HECHO') + (nom ? ' — ' + nom : '');
  }
  function save() {
    if (!cur) return;
    cur.updated = Date.now();
    var i = fichas.findIndex(function (x) { return x.id === cur.id; });
    if (i < 0) fichas.unshift(cur); else fichas[i] = cur;
    store(KEY, fichas);
  }
  var saveT = null;
  function saveSoon() { clearTimeout(saveT); saveT = setTimeout(save, 400); }

  /* ---------- UI helpers ---------- */
  function toast(msg, actions) {
    var t = $('#toast');
    t.innerHTML = '<div>' + esc(msg) + '</div>';
    if (actions) {
      var row = document.createElement('div'); row.className = 'tact';
      actions.forEach(function (a) { var b = document.createElement('button'); b.textContent = a[0]; b.onclick = function () { a[1](); t.classList.remove('on'); }; row.appendChild(b); });
      t.appendChild(row);
    }
    t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, actions ? 9000 : 2600);
  }
  function dl(id, list) { return '<datalist id="' + id + '">' + list.map(function (o) { return '<option value="' + esc(o) + '">'; }).join('') + '</datalist>'; }

  /* ---------- funcionarios ---------- */
  var SIGLA = { PREFECTO: 'PFT', SUBPREFECTO: 'SPF', COMISARIO: 'COM', COMISARIA: 'COM', SUBCOMISARIO: 'SBC', SUBCOMISARIA: 'SBC', INSPECTOR: 'ISP', INSPECTORA: 'ISP', SUBINSPECTOR: 'SIP', SUBINSPECTORA: 'SIP', DETECTIVE: 'DET' };
  function norm(v) { return String(v || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); }
  function findFunc(name) { var n = norm(name); if (!n) return null; return (cfg.funcionarios || []).find(function (f) { return norm(f.nombre) === n; }) || null; }
  function siglaDe(f) { return (f.sigla || SIGLA[norm(f.grado)] || '').toUpperCase(); }
  function refreshFuncList() {
    var dlist = document.getElementById('dl_func'); if (!dlist) return;
    dlist.innerHTML = (cfg.funcionarios || []).filter(function (f) { return (f.nombre || '').trim(); })
      .map(function (f) { return '<option value="' + esc(String(f.nombre).toUpperCase()) + '">' + esc([f.grado, f.unidad].filter(Boolean).join(' · ').toUpperCase()) + '</option>'; }).join('');
  }
  /* Agrega a la lista los nombres usados en la ficha que aún no estén */
  function learnFuncs(d) {
    var add = function (nombre, grado, sigla, unidad) {
      if (!(nombre || '').trim() || findFunc(nombre)) return;
      cfg.funcionarios.push({ nombre: String(nombre).toUpperCase().trim(), grado: (grado || '').toUpperCase(), sigla: (sigla || '').toUpperCase(), unidad: (unidad || '').toUpperCase() });
    };
    add(d.jefeNombre, d.jefeGrado); add(d.redNombre, d.redGrado);
    (d.gestores || []).forEach(function (g) { add(g.nombre, '', g.grado); });
    (d.colaboradores || []).forEach(function (c) { if ((c.grado || '').trim()) add(c.nombre, '', c.grado, c.unidad); });
    store(KEYCFG, cfg); refreshFuncList();
  }

  /* Campo: [clave, etiqueta, tipo, lista/opc, ancho]
     tipos: t texto, a área, d fecha, h hora, yn SI/NO, r rut, g gps, n número */
  function field(obj, f, onChange) {
    var k = f[0], label = f[1], type = f[2] || 't', list = f[3], w = f[4] || '';
    var wrap = document.createElement('label');
    wrap.className = 'fld ' + w + (type === 'a' ? ' full' : '');
    wrap.innerHTML = '<span>' + esc(label) + '</span>';
    var v = obj[k] == null ? '' : obj[k];
    var el;
    if (type === 'yn') {
      el = document.createElement('div'); el.className = 'seg';
      ['SI', 'NO', '-'].forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = o;
        if ((v || '') === (o === '-' ? '' : o)) b.className = 'on';
        b.onclick = function () { obj[k] = o === '-' ? '' : o; Array.prototype.forEach.call(el.children, function (c) { c.className = ''; }); b.className = 'on'; saveSoon(); onChange && onChange(k); };
        el.appendChild(b);
      });
      wrap.appendChild(el);
      return wrap;
    }
    if (type === 'a') { el = document.createElement('textarea'); el.rows = f[5] || 3; }
    else {
      el = document.createElement('input');
      el.type = type === 'd' ? 'date' : type === 'h' ? 'time' : 'text';
      if (type === 'n' || type === 'r') el.inputMode = type === 'n' ? 'numeric' : 'text';
      if (list) { var lid = 'dl_' + (typeof list === 'string' ? list : k); el.setAttribute('list', lid); }
    }
    el.value = v;
    if (type !== 'd' && type !== 'h') el.className = 'caps';
    el.autocomplete = 'off';
    el.dataset.k = k;
    el.addEventListener('input', function () { obj[k] = el.value; saveSoon(); onChange && onChange(k, el); });
    if (type === 'r') {
      el.addEventListener('blur', function () {
        if (!el.value.trim()) { el.classList.remove('bad'); return; }
        el.value = rutFmt(el.value); obj[k] = el.value; saveSoon();
        el.classList.toggle('bad', !rutOk(el.value));
      });
      if (v) el.classList.toggle('bad', !rutOk(v));
    }
    wrap.appendChild(el);
    if (type === 'g') {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'mini'; b.textContent = '📍 GPS';
      b.onclick = function () {
        if (!navigator.geolocation) return toast('GPS no disponible');
        b.textContent = '…';
        navigator.geolocation.getCurrentPosition(function (p) {
          el.value = p.coords.latitude.toFixed(5) + '; ' + p.coords.longitude.toFixed(5);
          obj[k] = el.value; saveSoon(); b.textContent = '📍 GPS'; toast('Coordenadas obtenidas (±' + Math.round(p.coords.accuracy) + ' m)');
        }, function (e) { b.textContent = '📍 GPS'; toast('No se pudo obtener ubicación: ' + e.message); }, { enableHighAccuracy: true, timeout: 20000 });
      };
      wrap.appendChild(b);
    }
    return wrap;
  }
  function autoGrado(obj) {
    return function (k, el) {
      var gk = { jefeNombre: 'jefeGrado', redNombre: 'redGrado' }[k]; if (!gk || !el) return;
      var f = findFunc(el.value); if (!f || !f.grado) return;
      obj[gk] = String(f.grado).toUpperCase();
      var g = el.closest('.grid').querySelector('[data-k="' + gk + '"]'); if (g) g.value = obj[gk];
      saveSoon();
    };
  }
  function grid(obj, fields, onChange) {
    var g = document.createElement('div'); g.className = 'grid';
    fields.forEach(function (f) { g.appendChild(field(obj, f, onChange)); });
    return g;
  }
  function section(title, open, content) {
    var d = document.createElement('details'); d.className = 'sec'; if (open) d.open = true;
    d.innerHTML = '<summary>' + esc(title) + '</summary>';
    var body = document.createElement('div'); body.className = 'secb';
    (Array.isArray(content) ? content : [content]).forEach(function (c) { if (c) body.appendChild(c); });
    d.appendChild(body);
    return d;
  }
  function btn(text, fn, cls) { var b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.className = cls || 'ghost'; b.onclick = fn; return b; }
  function sub(t) { var h = document.createElement('div'); h.className = 'sub'; h.textContent = t; return h; }
  function row() { var r = document.createElement('div'); r.className = 'row'; Array.prototype.slice.call(arguments).forEach(function (c) { r.appendChild(c); }); return r; }

  /* ---------- bloques de persona ---------- */
  function edadRef() { return cur.data.fecha; }
  function personFields(p, kind) {
    var box = document.createElement('div');
    var edadSpan;
    box.appendChild(grid(p, [
      ['estado', 'Estado', 't', kind === 'imp' ? 'estadoI' : 'estadoV', 'half'],
      ['apodo', 'Apodo', 't', null, 'half'],
      ['nombres', 'Nombres', 't', null, 'full'],
      ['apPat', 'Apellido paterno', 't', null, 'half'],
      ['apMat', 'Apellido materno', 't', null, 'half'],
      ['sexo', 'Sexo', 't', 'sexo', 'q'],
      ['docTipo', 'Documento', 't', 'doc', 'tq'],
      ['docNro', 'N° documento (RUT)', 'r', null, 'half'],
      ['nacionalidad', 'Nacionalidad', 't', 'nac', 'half'],
      ['paisNac', 'País de nacimiento', 't', 'pais', 'half'],
      ['ciudadNac', 'Ciudad de nacimiento', 't', 'comuna', 'half'],
      ['fechaNac', 'Fecha de nacimiento', 'd', null, 'half'],
      ['edad', 'Edad (auto si vacío)', 'n', null, 'half'],
      ['estadoCivil', 'Estado civil', 't', 'civil', 'half'],
      ['escolaridad', 'Escolaridad', 't', 'escol', 'half'],
      ['profesion', 'Profesión u oficio', 't', null, 'half'],
      ['institucion', 'Institución', 't', null, 'half']
    ], function (k) {
      if (k === 'fechaNac' && edadSpan) edadSpan.textContent = calcEdadTxt(p);
    }));
    edadSpan = document.createElement('div'); edadSpan.className = 'hint'; edadSpan.textContent = calcEdadTxt(p);
    box.appendChild(edadSpan);
    box.appendChild(sub('Domicilio'));
    box.appendChild(grid(p, [
      ['domLugar', 'Tipo (casa…)', 't', 'domLugar', 'half'], ['domVia', 'Vía', 't', 'via', 'half'],
      ['domNombre', 'Nombre de vía', 't', null, 'full'],
      ['domNum', 'N°', 't', null, 'third'], ['domDepto', 'Depto', 't', null, 'third'], ['domBlock', 'Block', 't', null, 'third'],
      ['domInter', 'Intersecta con', 't', null, 'half'], ['domVilla', 'Villa o población', 't', null, 'half'],
      ['domComuna', 'Comuna', 't', 'comuna', 'half'], ['domRegion', 'Región', 't', 'region', 'half']
    ]));
    box.appendChild(sub('Otros antecedentes'));
    var f2 = [
      ['etnia', 'Refiere etnia', 't', null, 'half'], ['equidad', 'Equidad de género', 'yn', null, 'half'],
      ['nombreSocial', 'Nombre social (solo equidad de género)', 't', null, 'full'],
      ['sitCalle', 'Situación calle', 'yn', null, 'half'],
      ['discap', 'Discapacidad', 'yn', null, 'half'], ['discapTipo', 'Tipo discapacidad', 't', null, 'half'],
      ['consumo', 'Consumo drogas/alcohol al momento del hecho', 'yn', null, 'full'], ['consumoTipo', 'Tipo droga', 't', null, 'full'],
      ['antec', 'Antecedentes drogadicción/alcoholismo', 'yn', null, 'full'], ['antecTipo', 'Tipo droga', 't', null, 'full']
    ];
    if (kind === 'imp') f2.push(['actaSalud', 'Acta de salud', 'yn', null, 'half'], ['constatacion', 'Constatación de lesiones', 'yn', null, 'half']);
    f2.push(['gepol', 'GEPOL', 'a', null, 'full', 2], ['arraigo', 'Arraigo', 'yn', null, 'half'], ['predes', 'PREDES', 'yn', null, 'half']);
    box.appendChild(grid(p, f2));
    if (kind === 'vicC') {
      var nn = document.createElement('details'); nn.className = 'inner';
      nn.innerHTML = '<summary>Cuerpo no identificado / lactante / feto / osamenta</summary>';
      nn.appendChild(grid(p, [
        ['nnTipo', 'Tipo', 't', 'nnTipo', 'half'], ['nnSexo', 'Sexo', 't', 'sexo', 'q'], ['nnEdad', 'Edad aprox.', 't', null, 'q'],
        ['nnOtros', 'Otros datos', 't', null, 'full'],
        ['madreDoc', 'Madre: documento Nº', 'r', null, 'half'], ['madreNombre', 'Madre: nombre', 't', null, 'half'],
        ['padreDoc', 'Padre: documento Nº', 'r', null, 'half'], ['padreNombre', 'Padre: nombre', 't', null, 'half']
      ]));
      box.appendChild(nn);
    }
    if (kind === 'imp') {
      p.det = p.det || {};
      box.appendChild(sub('Detención (va en RESULTADOS)'));
      box.appendChild(grid(p.det, [
        ['fecha', 'Fecha detención', 'd', null, 'half'], ['lugar', 'Lugar', 't', null, 'half'],
        ['institucion', 'Institución', 't', 'institucion', 'half'], ['otro', 'Otro', 't', null, 'half'],
        ['unidad', 'Unidad de detención', 't', null, 'half'], ['infopol', 'N° INFOPOL', 't', null, 'q'], ['infopolFecha', 'Fecha', 'd', null, 'q'],
        ['disposicion', 'A disposición de', 't', null, 'full']
      ]));
    }
    return box;
  }
  function calcEdadTxt(p) { var e = DocxFill.edad(p.fechaNac, edadRef()); return e ? 'Edad calculada a la fecha de la ficha: ' + e + ' años' : ''; }

  /* Lista repetible (víctimas, imputados…) */
  function repeater(arr, label, make, render, opts) {
    opts = opts || {};
    var box = document.createElement('div');
    function draw() {
      box.innerHTML = '';
      arr.forEach(function (it, i) {
        var card = document.createElement('details'); card.className = 'card'; card.open = arr.length === 1 || it.__open;
        var name = [it.nombres, it.apPat, it.apMat].filter(Boolean).join(' ') || it.nombre || '';
        card.innerHTML = '<summary>' + esc(label + ' ' + (i + 1)) + (name ? ' · <b>' + esc(name.toUpperCase()) + '</b>' : '') + '</summary>';
        card.addEventListener('toggle', function () { it.__open = card.open; });
        var inner = document.createElement('div'); inner.className = 'cardb';
        inner.appendChild(render(it, i));
        var acts = row(
          btn('Duplicar', function () { var c = clone(it); arr.splice(i + 1, 0, c); saveSoon(); draw(); }),
          btn('Eliminar', function () { if (confirm('¿Eliminar ' + label.toLowerCase() + ' ' + (i + 1) + '?')) { arr.splice(i, 1); saveSoon(); draw(); opts.onCount && opts.onCount(); } }, 'ghost danger')
        );
        inner.appendChild(acts);
        card.appendChild(inner);
        box.appendChild(card);
      });
      box.appendChild(btn('+ Agregar ' + label.toLowerCase(), function () { var n = make(); n.__open = true; arr.push(n); saveSoon(); draw(); opts.onCount && opts.onCount(); }, 'add'));
    }
    draw();
    return box;
  }

  /* Tabla simple repetible (distribución, personal) */
  function miniTable(arr, cols, addLabel) {
    var box = document.createElement('div');
    function draw() {
      box.innerHTML = '';
      arr.forEach(function (it, i) {
        var r = document.createElement('div'); r.className = 'mrow';
        cols.forEach(function (c) {
          var inp = document.createElement('input'); inp.className = 'caps ' + (c[3] || ''); inp.placeholder = c[1]; inp.value = it[c[0]] || '';
          if (c[2]) inp.setAttribute('list', 'dl_' + c[2]);
          inp.dataset.k = c[0];
          inp.oninput = function () {
            it[c[0]] = inp.value; saveSoon();
            if (c[2] === 'func') {
              var f = findFunc(inp.value); if (!f) return;
              var set = function (k, v) { if (!v) return; it[k] = v; var e = r.querySelector('[data-k="' + k + '"]'); if (e) e.value = v; };
              set('grado', siglaDe(f)); set('unidad', (f.unidad || '').toUpperCase());
            }
          };
          r.appendChild(inp);
        });
        var up = btn('↑', function () { if (i > 0) { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); saveSoon(); draw(); } }, 'ico');
        var x = btn('✕', function () { arr.splice(i, 1); saveSoon(); draw(); }, 'ico');
        r.appendChild(up); r.appendChild(x);
        box.appendChild(r);
      });
      box.appendChild(btn(addLabel, function () { arr.push({}); saveSoon(); draw(); }, 'add'));
    }
    draw();
    return box;
  }

  /* ---------- lugar (sitio / principio) ---------- */
  function lugarGrid(x, l0, k0, t0, l1, k1, t1, list1) {
    return grid(x, [
      [k0, l0, t0, null, 'half'], [k1, l1, t1, list1, 'half'],
      ['gps', 'Coordenadas GPS', 'g', null, 'full'],
      ['lugar', 'Lugar específico', 't', 'lugarEsp', 'half'], ['via', 'Vía', 't', 'via', 'half'],
      ['nombre', 'Nombre de vía', 't', null, 'full'],
      ['num', 'N°', 't', null, 'third'], ['depto', 'Depto', 't', null, 'third'], ['block', 'Block', 't', null, 'third'],
      ['inter', 'Intersecta con', 't', null, 'half'], ['villa', 'Villa o población', 't', null, 'half'],
      ['comuna', 'Comuna', 't', 'comuna', 'half'], ['region', 'Región', 't', 'region', 'half']
    ]);
  }

  /* ---------- editor ---------- */
  function renderEditor() {
    var d = cur.data, tipo = cur.tipo;
    var root = $('#editor'); root.innerHTML = '';
    $('#edTitle').textContent = tipo === 'concurrencia' ? 'Ficha de Concurrencia' : 'Ficha de Diligencias';

    root.appendChild(section('Encabezado', true, [grid(d, [
      ['nro', 'N° (ORD)', 't', null, 'half'], ['fecha', 'Fecha de la ficha', 'd', null, 'half'],
      ['unidad', 'Unidad', 'a', null, 'full', 2]
    ].concat(tipo === 'concurrencia' ? [['comFecha', 'Comunicación fiscalía: fecha', 'd', null, 'half'], ['comHora', 'Hora', 'h', null, 'half']] : []))]));

    if (tipo === 'concurrencia') {
      root.appendChild(section('1- Antecedentes del hecho', true, grid(d, [
        ['fiscalia', 'Fiscalía', 't', 'fiscalia', 'full'],
        ['hecho', 'Hecho', 't', 'hecho', 'half'], ['modalidad', 'Modalidad', 't', 'modalidad', 'half'],
        ['armaEsp', 'Arma específica', 't', 'arma', 'half'], ['marca', 'Marca y modelo', 't', null, 'half'],
        ['calibre', 'Calibre', 't', 'calibre', 'half'], ['serie', 'N° serie', 't', null, 'half']
      ])));
      root.appendChild(section('2- Víctima(s) o fallecido(s)', false, repeater(d.victimas, 'Víctima', function () { return emptyPerson('vic'); }, function (p) { return personFields(p, 'vicC'); })));
      var s = d.sitio = d.sitio || {}, pe = d.principio = d.principio || {};
      var sitioBox = document.createElement('div');
      sitioBox.appendChild(lugarGrid(s, 'Fecha concurrencia', 'fecha', 'd', 'Hora llegada', 'hora', 'h'));
      sitioBox.appendChild(grid(s, [['medico', 'Concurrencia médico criminalista', 'yn', null, 'half'], ['lacrim', 'Concurrencia peritos LACRIM', 'yn', null, 'half']]));
      sitioBox.appendChild(row(btn('⏱ Hora actual', function () { s.hora = nowTime(); s.fecha = s.fecha || today(); saveSoon(); renderEditor(); })));
      root.appendChild(section('3- Sitio del suceso', false, sitioBox));
      var peBox = document.createElement('div');
      peBox.appendChild(lugarGrid(pe, 'Fecha ocurrencia', 'fecha', 'd', 'Bloque horario', 'bloque', 't', 'bloque'));
      peBox.appendChild(row(
        btn('Copiar dirección del sitio', function () { ['gps', 'lugar', 'via', 'nombre', 'num', 'depto', 'block', 'inter', 'villa', 'comuna', 'region'].forEach(function (k) { pe[k] = s[k]; }); saveSoon(); renderEditor(); }),
        btn('Copiar domicilio víctima 1', function () { var v = d.victimas[0] || {}; pe.via = v.domVia; pe.nombre = v.domNombre; pe.num = v.domNum; pe.depto = v.domDepto; pe.block = v.domBlock; pe.inter = v.domInter; pe.villa = v.domVilla; pe.comuna = v.domComuna; pe.region = v.domRegion; saveSoon(); renderEditor(); })
      ));
      root.appendChild(section('3.1- Principio de ejecución', false, peBox));
      root.appendChild(section('4- Resultados', false, [grid(d, [
        ['modus', 'Modus operandi (síntesis: el qué y el cómo)', 'a', null, 'full', 8],
        ['hallazgo', 'Lugar de hallazgo o tipo de habitación', 't', null, 'full'],
        ['movil', 'Móvil (por qué o para qué)', 't', 'movil', 'half'], ['movilDet', 'Detalle móvil', 't', null, 'half'],
        ['dauNro', 'Dato de atención de urgencia Nº', 't', null, 'full'], ['dauFecha', 'Fecha', 'd', null, 'half'], ['dauHora', 'Hora', 'h', null, 'half'],
        ['diagnostico', 'Diagnóstico', 't', null, 'full'],
        ['examen', 'Examen finalizado (hora)', 't', null, 'half'], ['data', 'Data de muerte', 't', null, 'half'],
        ['causa', 'Causa probable de muerte', 't', null, 'full'],
        ['protocolo', 'Protocolo de autopsia SML', 't', null, 'full'],
        ['relacion', 'Existe relación víctima/s con imputado/s', 'yn', null, 'full'],
        ['relacionDet', 'Detalle relación', 't', null, 'full'],
        ['connotacion', 'Hecho de connotación mediático o social', 'yn', null, 'full'],
        ['otro', 'Otro, señale', 't', null, 'full']
      ])]));
      root.appendChild(section('Pie (folio interno, WB, RUC)', false, grid(d, [
        ['folio', 'Folio interno', 't', null, 'third'], ['wb', 'WB', 't', null, 'third'], ['ruc', 'RUC', 't', null, 'third']
      ])));
    } else {
      root.appendChild(section('1- Antecedentes del hecho', true, grid(d, [
        ['fiscalia', 'Fiscalía', 't', 'fiscalia', 'full'],
        ['fiNro', 'Ficha informativa N°', 't', null, 'half'], ['fiFecha', 'Fecha ficha informativa', 'd', null, 'half'],
        ['hecho', 'Hecho', 't', 'hecho', 'half'], ['modalidad', 'Modalidad', 't', 'modalidad', 'half'],
        ['fechaHecho', 'Fecha del hecho', 'd', null, 'half'], ['lugarHecho', 'Lugar', 't', 'lugarEsp', 'half'],
        ['direccion', 'Dirección', 't', null, 'full']
      ])));
      root.appendChild(section('2- Víctima(s)', false, repeater(d.victimas, 'Víctima', function () { return { sexo: 'M', docTipo: 'CEDULA DE IDENTIDAD' }; }, function (p) {
        return grid(p, [
          ['nombres', 'Nombres', 't', null, 'full'], ['apPat', 'Apellido paterno', 't', null, 'half'], ['apMat', 'Apellido materno', 't', null, 'half'],
          ['apodo', 'Apodo', 't', null, 'half'], ['sexo', 'Sexo', 't', 'sexo', 'half'],
          ['docTipo', 'Documento', 't', 'doc', 'half'], ['docNro', 'Nº (RUT)', 'r', null, 'half']
        ]);
      })));
      root.appendChild(section('3- Imputado(s)', false, repeater(d.imputados, 'Imputado', function () { return emptyPerson('imp'); }, function (p) { return personFields(p, 'imp'); })));
      root.appendChild(section('4- Resultados', false, [grid(d, [
        ['modus', 'Modus operandi (síntesis: el qué y el cómo)', 'a', null, 'full', 8],
        ['movil', 'Móvil (por qué o para qué)', 't', 'movil', 'half'], ['movilDet', 'Detalle móvil', 't', null, 'half'],
        ['relacion', 'Existe relación víctima/s con imputado/s', 'yn', null, 'full'],
        ['relacionDet', 'Detalle relación (ej: CONOCIDOS)', 't', null, 'full'],
        ['connotacion', 'Hecho de connotación mediático o social', 'yn', null, 'full'],
        ['otro', 'Otro, señale', 't', null, 'full'],
        ['incautacion', 'Incautación de especies en la detención', 'yn', null, 'full'],
        ['especies', 'Especie o valor recuperado', 'a', null, 'full', 2]
      ])]));
      d.gestores = d.gestores || []; d.colaboradores = d.colaboradores || [];
      root.appendChild(section('5- Personal que participa', false, [
        sub('Gestores'),
        miniTable(d.gestores, [['grado', 'Grado', 'gradoCorto', 'w1'], ['nombre', 'Nombre', 'func', 'w3']], '+ Gestor'),
        row(btn('Cargar equipo guardado', function () { if (!(cfg.gestores || []).length) return toast('Aún no hay equipo guardado (Ajustes)'); d.gestores.splice(0, d.gestores.length); clone(cfg.gestores).forEach(function (g) { d.gestores.push(g); }); saveSoon(); renderEditor(); }),
          btn('Guardar como equipo', function () { cfg.gestores = clone(d.gestores); store(KEYCFG, cfg); toast('Equipo guardado para próximas fichas'); })),
        sub('Colaboradores'),
        miniTable(d.colaboradores, [['grado', 'Grado', 'gradoCorto', 'w1'], ['nombre', 'Nombre', 'func', 'w2'], ['unidad', 'Unidad', 'unidadColab', 'w1']], '+ Colaborador')
      ]));
    }
    root.appendChild(section('Firmas', false, grid(d, [
      ['jefeNombre', 'Jefe de unidad: nombre', 't', 'func', 'half'], ['jefeGrado', 'Grado', 't', 'gradoLargo', 'half'],
      ['redNombre', 'Oficial redactor: nombre', 't', 'func', 'half'], ['redGrado', 'Grado', 't', 'gradoLargo', 'half']
    ], autoGrado(d))));
    d.distrib = d.distrib || [];
    root.appendChild(section('Distribución', false, [miniTable(d.distrib, [['dest', 'Destino', 'distrib', 'w3'], ['cant', 'Cant.', null, 'w1']], '+ Destino')]));
    if (tipo === 'concurrencia') {
      root.appendChild(row(btn('➜ Crear Ficha de Diligencias desde esta', function () { toDiligencias(); }, 'add')));
    }
  }

  function toDiligencias() {
    var c = cur.data, f = newFicha('diligencias'), d = f.data, pe = c.principio || {};
    d.fiscalia = c.fiscalia; d.hecho = c.hecho; d.modalidad = c.modalidad;
    d.fiFecha = c.fecha; d.fechaHecho = pe.fecha; d.lugarHecho = pe.lugar;
    d.direccion = !pe.nombre ? '' : [[pe.via, pe.nombre, pe.num].filter(Boolean).join(' '), pe.villa, pe.comuna].filter(Boolean).join(', ').toUpperCase();
    d.fiNro = c.nro || '';
    d.victimas = (c.victimas || []).map(function (v) { return { nombres: v.nombres, apPat: v.apPat, apMat: v.apMat, apodo: v.apodo, sexo: v.sexo, docTipo: v.docTipo, docNro: v.docNro }; });
    if (!d.victimas.length) d.victimas = [{}];
    d.modus = c.modus; d.movil = c.movil; d.movilDet = c.movilDet;
    cur = f; save(); renderEditor(); window.scrollTo(0, 0);
    toast('Ficha de Diligencias creada con los datos de la Concurrencia');
  }

  /* ---------- exportar ---------- */
  function cap(s) { return String(s || '').toLowerCase().replace(/(^|\s)\S/g, function (m) { return m.toUpperCase(); }); }
  function fileBase() {
    var d = cur.data, v = (d.victimas || [])[0] || {};
    var pre = cur.tipo === 'concurrencia' ? 'FICHA_INFORMATIVA_DE_CONCURRENCIA' : 'FICHA_DE_DILIGENCIAS_Y_RESULTADO';
    var h = String(d.hecho || '').toUpperCase().replace('HOMICIDIO', 'Hom.').split(/\s+/).map(function (w) { return w === 'Hom.' ? w : cap(w); }).join('_');
    var nom = cap([String(v.nombres || '').split(/\s+/)[0], v.apPat].filter(Boolean).join(' ')).replace(/\s+/g, '_');
    var s = [pre, h, nom].filter(Boolean).join('_');
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9._ -]/g, '').replace(/_+/g, '_');
  }
  function deliver(b64, name, mime) {
    var A = window.AndroidBridge;
    if (A && A.saveFile) {
      var res = A.saveFile(b64, name, mime);
      toast(res && res.indexOf('ERROR') === 0 ? res : 'Guardado en Descargas/FichApp: ' + name, [
        ['Abrir', function () { A.openFile(name, mime); }],
        ['Compartir', function () { A.shareFile(name, mime); }]
      ]);
      return;
    }
    var bin = atob(b64), u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    var blob = new Blob([u8], { type: mime });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    toast('Descargado: ' + name);
  }
  async function exportar(kind) {
    save(); learnFuncs(cur.data);
    var busy = $('#busy'); busy.classList.add('on');
    try {
      var data = clone(cur.data);
      if (kind === 'pdf') deliver(await FichaExport.pdf(cur.tipo, data), fileBase() + '.pdf', 'application/pdf');
      else deliver(await FichaExport.word(cur.tipo, data), fileBase() + '.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    } catch (e) { console.error(e); toast('Error al generar: ' + e.message); }
    busy.classList.remove('on');
  }

  /* ---------- lista ---------- */
  function renderList() {
    var box = $('#lista'); box.innerHTML = '';
    if (!fichas.length) { box.innerHTML = '<p class="empty">Aún no hay fichas. Crea una con los botones de arriba.</p>'; return; }
    fichas.sort(function (a, b) { return b.updated - a.updated; }).forEach(function (f) {
      var it = document.createElement('div'); it.className = 'item';
      var dt = new Date(f.updated);
      it.innerHTML = '<div class="tag ' + f.tipo + '">' + (f.tipo === 'concurrencia' ? 'CONCURRENCIA' : 'DILIGENCIAS') + '</div>' +
        '<div class="it">' + esc(titulo(f).toUpperCase()) + '</div>' +
        '<div class="im">' + (f.data.nro ? 'N° ' + esc(f.data.nro) + ' · ' : '') + 'Editada ' + dt.toLocaleDateString('es-CL') + ' ' + dt.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }) + '</div>';
      it.onclick = function () { open(f.id); };
      var more = btn('⋮', function (e) {
        e.stopPropagation();
        var op = prompt('Escribe:\n1 = Duplicar\n2 = Eliminar', '');
        if (op === '1') { var c = clone(f); c.id = uid(); c.updated = Date.now(); fichas.unshift(c); store(KEY, fichas); renderList(); }
        if (op === '2' && confirm('¿Eliminar esta ficha? No se puede deshacer.')) { fichas = fichas.filter(function (x) { return x.id !== f.id; }); store(KEY, fichas); renderList(); }
      }, 'ico more');
      it.appendChild(more);
      box.appendChild(it);
    });
  }
  function open(id) { cur = fichas.find(function (x) { return x.id === id; }); show('ed'); renderEditor(); window.scrollTo(0, 0); }
  function show(v) {
    document.body.dataset.view = v;
    if (v === 'home') { cur = null; renderList(); }
    if (v === 'cfg') renderCfg();
  }

  /* ---------- ajustes ---------- */
  function funcEditor(onSave) {
    var box = document.createElement('div');
    var hint = document.createElement('p'); hint.className = 'note';
    hint.textContent = 'Al escribir un nombre en Firmas o Personal, la app sugiere estos funcionarios y completa su grado y unidad. Los nombres nuevos que uses en una ficha se agregan solos al exportar.';
    function draw() {
      box.innerHTML = ''; box.appendChild(hint);
      cfg.funcionarios.sort(function (a, b) { return norm(a.nombre).localeCompare(norm(b.nombre)); });
      cfg.funcionarios.forEach(function (f, i) {
        var card = document.createElement('div'); card.className = 'card cardb';
        card.appendChild(grid(f, [
          ['nombre', 'Nombre completo', 't', null, 'full'],
          ['grado', 'Grado', 't', 'gradoLargo', 'half'], ['sigla', 'Sigla (' + (SIGLA[norm(f.grado)] || 'ej: SBC') + ')', 't', 'gradoCorto', 'q'], ['unidad', 'Unidad', 't', 'unidadColab', 'q']
        ], function () { onSave(); refreshFuncList(); }));
        card.appendChild(row(btn('Eliminar', function () { if (confirm('¿Eliminar a ' + (f.nombre || 'este funcionario') + '?')) { cfg.funcionarios.splice(i, 1); onSave(); refreshFuncList(); draw(); } }, 'ghost danger')));
        box.appendChild(card);
      });
      box.appendChild(btn('+ Agregar funcionario', function () { cfg.funcionarios.unshift({}); onSave(); draw(); var inp = box.querySelector('input'); if (inp) inp.focus(); }, 'add'));
    }
    draw();
    return box;
  }
  function renderCfg() {
    var r = $('#cfgBody'); r.innerHTML = '';
    var save2 = function () { store(KEYCFG, cfg); };
    var g = grid(cfg, [
      ['unidadC', 'Unidad (Concurrencia)', 'a', null, 'full', 2],
      ['unidadD', 'Unidad (Diligencias)', 'a', null, 'full', 2],
      ['fiscalia', 'Fiscalía por defecto', 't', 'fiscalia', 'full'],
      ['jefeNombre', 'Jefe de unidad', 't', 'func', 'half'], ['jefeGrado', 'Grado', 't', 'gradoLargo', 'half'],
      ['redNombre', 'Oficial redactor (tú)', 't', 'func', 'half'], ['redGrado', 'Grado', 't', 'gradoLargo', 'half']
    ], autoGrado(cfg));
    g.addEventListener('input', save2); g.addEventListener('click', save2);
    r.appendChild(g);
    var wrapT = function (title, el) { var d = section(title, false, el); d.addEventListener('input', save2); d.addEventListener('click', function () { setTimeout(save2, 0); }); return d; };
    r.appendChild(wrapT('Funcionarios (' + cfg.funcionarios.length + ')', funcEditor(save2)));
    r.appendChild(wrapT('Distribución Concurrencia', miniTable(cfg.distribC, [['dest', 'Destino', 'distrib', 'w3'], ['cant', 'Cant.', null, 'w1']], '+ Destino')));
    r.appendChild(wrapT('Distribución Diligencias', miniTable(cfg.distribD, [['dest', 'Destino', 'distrib', 'w3'], ['cant', 'Cant.', null, 'w1']], '+ Destino')));
    r.appendChild(wrapT('Equipo de gestores', miniTable(cfg.gestores, [['grado', 'Grado', 'gradoCorto', 'w1'], ['nombre', 'Nombre', 'func', 'w3']], '+ Gestor')));
    r.appendChild(row(
      btn('Respaldar fichas (archivo)', function () {
        var b64 = btoa(unescape(encodeURIComponent(JSON.stringify({ fichas: fichas, cfg: cfg }))));
        deliver(b64, 'FichApp_respaldo_' + today() + '.json', 'application/json');
      }),
      btn('Restaurar respaldo', function () { $('#restore').click(); })
    ));
  }
  $('#restore').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var o = JSON.parse(rd.result);
        var ids = {}; fichas.forEach(function (x) { ids[x.id] = 1; });
        (o.fichas || []).forEach(function (x) { if (!ids[x.id]) fichas.push(x); });
        if (o.cfg) cfg = Object.assign({}, DEF_CFG, o.cfg);
        store(KEY, fichas); store(KEYCFG, cfg); toast('Respaldo restaurado'); renderCfg();
      } catch (err) { toast('Archivo no válido'); }
    };
    rd.readAsText(f);
  });

  /* ---------- arranque ---------- */
  document.body.insertAdjacentHTML('beforeend', Object.keys(LS).map(function (k) { return dl('dl_' + k, LS[k]); }).join('') + '<datalist id="dl_func"></datalist>');
  refreshFuncList();
  $('#newC').onclick = function () { cur = newFicha('concurrencia'); save(); show('ed'); renderEditor(); window.scrollTo(0, 0); };
  $('#newD').onclick = function () { cur = newFicha('diligencias'); save(); show('ed'); renderEditor(); window.scrollTo(0, 0); };
  $('#back').onclick = function () { save(); show('home'); };
  $('#cfgBtn').onclick = function () { show('cfg'); };
  $('#cfgBack').onclick = function () { show('home'); };
  $('#pdfBtn').onclick = function () { exportar('pdf'); };
  $('#docBtn').onclick = function () { exportar('word'); };
  window.FichApp = { back: function () { if (document.body.dataset.view !== 'home') { save(); show('home'); return true; } return false; } };
  show('home');
})();
