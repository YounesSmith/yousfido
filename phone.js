/* Yousfido — manette téléphone */
(function () {
  var IMG = 'assets/img/';
  var $ = function (id) { return document.getElementById(id); };
  var main = $('main');
  function nom(id) { var o = YF.byId(id); return o ? o.nom : id; }
  function court(id) { var o = YF.byId(id); return o ? (o.court || o.nom) : id; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cardImg(id) { return YF.cardImg(IMG, id); }
  function cls(id) { return YF.kind(id) === 'piece' ? 'piece' : ''; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function vib(p) { try { if (store('yf_vib') !== false && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function toast(t) { var d = $('toast'); d.textContent = t; d.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { d.hidden = true; }, 3200); }

  /* ---------- partie et identité ---------- */
  var q = new URLSearchParams(location.search), room = (q.get('r') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  var pid = store('yf_pid'); if (!pid) { pid = Math.random().toString(36).slice(2, 12); store('yf_pid', pid); }
  var V = null, lobby = null, ui = { char: null, name: store('yf_name') || '', s: null, w: null, acc: { s: null, w: null, r: null } };
  var net = null, T = '';

  function connect() {
    T = 'yf/' + room + '/';
    net = new YF.Net.Client({
      onStatus: function (ok) { $('conn').hidden = ok; if (ok) send('hello'); },
      onMessage: function (topic, m) {
        if (topic === T + 'p/' + pid) {
          if (m.t === 'error') { toast({ taken: 'Ce personnage est déjà pris', full: 'La partie est complète (6 joueurs)', started: 'La partie a déjà commencé' }[m.code] || 'Action impossible'); return; }
          if (m.t === 'state') onState(m);
        } else if (topic === T + 'all' && m.t === 'lobby') { lobby = m; if (!V || !V.me) render(); }
      }
    });
    net.subscribe(T + 'p/' + pid); net.subscribe(T + 'all');
    setInterval(function () { send('ping'); }, 15000);
    // si la télé ne répond pas sur ce serveur, on essaie le suivant
    var tries = 0;
    setInterval(function () {
      if (V || lobby) { tries = 0; return; }
      if (net.ok && ++tries >= 3) { tries = 0; net.next(); }
    }, 3000);
    $('conn').hidden = false;
  }
  function send(t, extra) { var m = extra || {}; m.t = t; m.pid = pid; if (net) net.publish(T + 'tv', m); }

  var prevTurnKey = '';
  function onState(v) {
    var old = V; V = v;
    if (v.me) { store('yf_room_' + room, true); syncFiche(); }
    var myTurn = v.cur && v.me && v.cur.pid === v.me.pid;
    var key = v.cur ? v.cur.pid + ':' + (v.turn && v.turn.stage) : '';
    if (myTurn && key !== prevTurnKey && v.turn.stage === 'start') vib([120, 60, 120]);
    if (v.refute && !(old && old.refute)) vib([200, 80, 200]);
    if (v.sugg && v.sugg.shown && !(old && old.sugg && old.sugg.shown)) vib(150);
    prevTurnKey = key;
    if (v.turn && v.turn.stage !== 'room') { ui.s = ui.w = null; }
    render();
  }

  /* ---------- fiche de détective ---------- */
  function ficheKey() { return 'yf_fiche_' + room + '_' + pid; }
  function fiche() { return store(ficheKey()) || {}; }
  function syncFiche() {
    var f = fiche(), me = V.me;
    (me.hand || []).forEach(function (c) { f[c] = f[c] || {}; f[c].have = true; f[c].x = false; });
    Object.keys(me.seen || {}).forEach(function (c) { f[c] = f[c] || {}; f[c].x = true; f[c].by = me.seen[c]; });
    store(ficheKey(), f);
  }

  /* ---------- rendu ---------- */
  function h(html) { main.innerHTML = html; }
  function on(sel, fn) { Array.prototype.forEach.call(main.querySelectorAll(sel), function (e) { e.onclick = function (ev) { fn(e, ev); }; }); }
  function render() {
    if (!room) return screenCode();
    if (!V && !lobby) return h('<h1 class="plaqueT">Connexion…</h1><p class="info">Recherche de la partie ' + esc(room) + '…</p>');
    if (!V || !V.me) {
      var ph = (V && V.phase) || (lobby && lobby.phase);
      if (ph && ph !== 'lobby') return h('<h1 class="plaqueT">Partie en cours</h1><p class="info">Cette enquête a déjà commencé. Attends la prochaine partie.</p>');
      return screenJoin();
    }
    if (V.phase === 'lobby') return screenWait();
    if (V.phase === 'over') return screenEnd();
    if (V.refute) return screenRefute();
    var mine = V.cur.pid === V.me.pid;
    if (!mine) return screenNotTurn();
    var st = V.turn.stage;
    if (st === 'start') return screenMyTurn();
    if (st === 'move') return screenMove();
    if (st === 'room') return screenSuggest();
    if (st === 'refute') return screenWaitRefute();
    return screenAfter();
  }

  function screenCode() {
    h('<h1 class="plaqueT">Rejoindre</h1><p class="sous">Entre le code affiché sur la télé</p>' +
      '<input id="code" class="champ" maxlength="6" autocapitalize="characters" placeholder="Code partie" style="text-align:center;font-family:Cinzel;font-size:1.8rem">' +
      '<button class="btn" id="go">Rejoindre l\'enquête</button>');
    $('go').onclick = function () { var c = $('code').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length < 4) return toast('Code incomplet'); location.search = '?r=' + c + (q.get('broker') ? '&broker=' + encodeURIComponent(q.get('broker')) : ''); };
  }

  function screenJoin() {
    var taken = (lobby && lobby.taken) || (V && V.taken) || [];
    var html = '<h1 class="plaqueT">Rejoindre</h1><label class="sous">Ton prénom</label>' +
      '<input id="nm" class="champ" maxlength="16" placeholder="Ton prénom" value="' + esc(ui.name) + '">' +
      '<div class="sous">Choisis ton suspect</div><div class="grille">';
    YF.CHARS.forEach(function (c) {
      html += '<div class="choix' + (ui.char === c.id ? ' sel' : '') + (taken.indexOf(c.id) >= 0 ? ' pris' : '') + '" data-c="' + c.id + '"><img src="' + IMG + 'carte_' + c.id + '.png" alt=""></div>';
    });
    html += '</div><button class="btn" id="join"' + (ui.char ? '' : ' disabled') + '>Rejoindre l\'enquête</button>';
    h(html);
    $('nm').oninput = function () { ui.name = this.value; };
    on('.choix', function (e) { ui.char = e.dataset.c; screenJoin(); });
    $('join').onclick = function () { ui.name = $('nm').value.trim(); store('yf_name', ui.name); send('join', { name: ui.name, char: ui.char }); };
  }

  function playersList() {
    return '<div class="liste">' + V.players.map(function (p) {
      return '<div class="l"><img src="' + IMG + 'carte_' + p.char + '.png" alt=""><span>' + esc(p.name) + (p.pid === V.me.pid ? ' <i style="opacity:.7">(toi)</i>' : '') + (p.bot ? ' <i class="virt">virtuel</i>' : '') + '</span>' +
        (p.out ? '<span class="on">éliminé</span>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function screenWait() {
    h('<h1 class="plaqueT">Tu es dans la partie !</h1><img class="medaillon" src="' + IMG + 'carte_' + V.me.char + '.png" alt="">' +
      '<div class="sous">Joueurs connectés (' + V.players.length + ')</div>' + playersList() +
      botPanel() +
      '<button class="btn" id="start"' + (V.players.length < 2 ? ' disabled' : '') + '>Lancer la partie</button>' +
      '<p class="info">' + (V.players.length < 2 ? 'Il faut au moins 2 enquêteurs : attends un autre joueur ou ajoute un enquêteur virtuel.' : 'Quand tout le monde est prêt, lance la partie.') + '</p>' +
      '<button class="btn sombre" id="chg">Changer de suspect</button>');
    bindBots();
    $('start').onclick = function () { send('start'); };
    $('chg').onclick = function () { send('leave'); ui.char = null; V = null; render(); };
  }

  function botPanel() {
    var nb = V.players.filter(function (p) { return p.bot; }).length, lvl = V.botLevel || 'detective';
    return '<div class="botPanel"><div class="sous" style="margin:0">Enquêteurs virtuels' + (nb ? ' (' + nb + ')' : '') + '</div>' +
      '<p class="info" style="margin:2px 0 8px">La télé joue à leur place, sans tricher.</p>' +
      '<div class="duo"><button class="btn petitBtn" id="bAdd"' + (V.players.length >= 6 ? ' disabled' : '') + '>+ Ajouter</button>' +
      '<button class="btn sombre petitBtn" id="bDel"' + (nb ? '' : ' disabled') + '>− Retirer</button></div>' +
      '<div class="duo niveaux"><button class="btn petitBtn ' + (lvl === 'novice' ? '' : 'sombre') + '" id="bNov">Novice</button>' +
      '<button class="btn petitBtn ' + (lvl === 'detective' ? '' : 'sombre') + '" id="bDet">Détective</button></div></div>';
  }
  function bindBots() {
    $('bAdd').onclick = function () { send('bot', { op: 'add' }); };
    $('bDel').onclick = function () { send('bot', { op: 'remove' }); };
    $('bNov').onclick = function () { send('bot', { op: 'level', level: 'novice' }); };
    $('bDet').onclick = function () { send('bot', { op: 'level', level: 'detective' }); };
  }
  function quick() { return '<div class="duo"><div class="carreBtn" id="qC"><span>🂠</span>Mes cartes</div><div class="carreBtn" id="qF"><span>📜</span>Ma fiche</div></div>'; }
  function bindQuick() { if ($('qC')) $('qC').onclick = modalCartes; if ($('qF')) $('qF').onclick = modalFiche; }
  function diceHtml(d, anim) { if (!d) return ''; return '<div class="des"><img class="' + (anim ? 'roll' : '') + '" src="' + IMG + 'de_' + d[0] + '.png" alt=""><img class="' + (anim ? 'roll' : '') + '" src="' + IMG + 'de_' + d[1] + '.png" alt=""></div>'; }
  function outBanner() { return V.me.out ? '<div class="bandeau">Tu es éliminé de l\'enquête, mais tu continues à montrer tes cartes.</div>' : ''; }

  function screenNotTurn() {
    var c = V.cur, t = V.turn, s = V.sugg, extra = '';
    if (s && s.iShowed) extra = '<div class="bandeau">Tu as montré <b>' + esc(nom(s.iShowed)) + '</b> à ' + esc(s.by) + '</div>';
    else if (s && t.stage === 'refute') extra = '<div class="bandeau">' + esc(s.refuter) + ' doit montrer une carte…</div>';
    var act = { start: 'réfléchit…', move: 'se déplace…', room: 'prépare une hypothèse…', refute: 'attend une réponse…', after: 'termine son tour…' }[t.stage] || '';
    h('<h1 class="plaqueT">Ce n\'est pas ton tour</h1><div class="sous">Au tour de <b>' + esc(c.name) + '</b></div>' +
      '<img class="medaillon" style="width:48%" src="' + IMG + 'carte_' + c.char + '.png" alt="">' +
      (t.dice ? diceHtml(t.dice) + '<div class="gros" style="font-size:2.6rem">' + (t.dice[0] + t.dice[1]) + '</div>' : '') +
      '<div class="info">' + esc(c.name) + ' ' + act + '</div>' + extra +
      (s && t.stage !== 'refute' ? '<div class="info">Hypothèse : ' + esc(court(s.s)) + ', ' + esc(YF.byId(s.w).le) + ', ' + esc(YF.byId(s.r).dans) + '</div>' : '') +
      outBanner() + quick());
    bindQuick();
  }

  function screenMyTurn() {
    var o = V.opts || {}, html = '<h1 class="plaqueT">Mon tour</h1>' + outBanner();
    html += '<img src="' + IMG + 'des.png" alt="" style="width:46%;align-self:center;filter:drop-shadow(0 8px 10px rgba(0,0,0,.6))">';
    html += '<button class="btn" id="roll">Lancer les dés</button>';
    if (o.canSecret) html += '<button class="btn sombre" id="sec">Passage secret → ' + esc(nom(o.canSecret)) + '</button>';
    if (o.canStay) html += '<button class="btn sombre" id="stay">Rester ' + esc(YF.byId(o.canStay).dans) + ' et faire une hypothèse</button>';
    html += quick() + '<button class="btn rouge" id="acc">Accusation finale</button>';
    h(html);
    $('roll').onclick = function () { this.disabled = true; send('roll'); };
    if ($('sec')) $('sec').onclick = function () { send('secret'); };
    if ($('stay')) $('stay').onclick = function () { send('stay'); };
    $('acc').onclick = modalAccuse; bindQuick();
  }

  function screenMove() {
    var o = V.opts || {}, t = V.turn, html = '<h1 class="plaqueT">Choisis ta destination</h1>';
    html += '<div class="sous">Tu as fait <b>' + (t.dice ? t.dice[0] + t.dice[1] : '') + '</b> — cases restantes : <b>' + o.steps + '</b></div>';
    if (o.doorHere) html += '<button class="btn" id="enter">Entrer ' + esc(YF.byId(o.doorHere).dans) + '</button>';
    var near = (o.rooms || []).filter(function (r) { return r.reach; }), far = (o.rooms || []).filter(function (r) { return !r.reach; });
    if (!near.length) html += '<div class="info">Aucune pièce n\'est à portée : rapproche-toi.</div>';
    near.forEach(function (r) {
      html += '<div class="dest" data-r="' + r.id + '"><img src="' + IMG + 'piece_' + r.id + '.jpg" alt=""><div>' + esc(nom(r.id)) +
        '<small>Entrer — ' + r.dist + ' case' + (r.dist > 1 ? 's' : '') + '</small></div></div>';
    });
    if (far.length) {
      html += '<div class="sous" style="font-size:1rem">Se rapprocher de :</div><div class="grille2">';
      far.forEach(function (r) { html += '<div class="loinBtn" data-r="' + r.id + '" style="background-image:url(' + IMG + 'piece_' + r.id + '.jpg)"><span>' + esc(nom(r.id)) + '<small>' + r.dist + ' cases</small></span></div>'; });
      html += '</div>';
    }
    var d = o.dirs || {};
    html += '<div class="sous" style="font-size:1rem">ou avance case par case :</div><div class="dpad">' +
      '<button class="u" data-d="up"' + (d.up ? '' : ' disabled') + '>↑</button><button class="l" data-d="left"' + (d.left ? '' : ' disabled') + '>←</button>' +
      '<button class="r" data-d="right"' + (d.right ? '' : ' disabled') + '>→</button><button class="d" data-d="down"' + (d.down ? '' : ' disabled') + '>↓</button></div>' +
      '<button class="btn sombre" id="endm">Terminer mon déplacement</button>';
    h(html);
    on('[data-r]', function (e) { send('goto', { room: e.dataset.r }); });
    on('.dpad button', function (e) { send('step', { dir: e.dataset.d }); });
    if ($('enter')) $('enter').onclick = function () { send('enter'); };
    $('endm').onclick = function () { send('endmove'); };
  }

  function screenSuggest() {
    var r = V.opts && V.opts.canSuggest, html = '<h1 class="plaqueT">Faire une hypothèse</h1>';
    html += '<div class="sous">Tu es ' + esc(YF.byId(r).dans) + '</div><div class="sous" style="font-size:1.05rem">1. Qui ?</div><div class="grille">';
    YF.CHARS.forEach(function (c) { html += '<div class="choix' + (ui.s === c.id ? ' sel' : '') + '" data-s="' + c.id + '"><img src="' + IMG + 'carte_' + c.id + '.png" alt=""></div>'; });
    html += '</div><div class="sous" style="font-size:1.05rem">2. Avec quelle arme ?</div><div class="grille">';
    YF.WEAPONS.forEach(function (w) { html += '<div class="choix' + (ui.w === w.id ? ' sel' : '') + '" data-w="' + w.id + '"><img src="' + IMG + 'carte_' + w.id + '.png" alt=""></div>'; });
    html += '</div><button class="btn" id="sug"' + (ui.s && ui.w ? '' : ' disabled') + '>Je soupçonne…</button>' +
      '<button class="btn rouge" id="acc">Accusation finale</button><button class="btn sombre" id="end">Terminer mon tour sans hypothèse</button>';
    h(html);
    on('[data-s]', function (e) { ui.s = e.dataset.s; screenSuggest(); });
    on('[data-w]', function (e) { ui.w = e.dataset.w; screenSuggest(); });
    $('sug').onclick = function () { this.disabled = true; send('suggest', { s: ui.s, w: ui.w }); };
    $('acc').onclick = modalAccuse; $('end').onclick = function () { send('end'); };
  }

  function screenWaitRefute() {
    var s = V.sugg;
    h('<h1 class="plaqueT">Hypothèse lancée</h1><div class="cartesRow">' + [s.s, s.w, s.r].map(function (c) { return '<img class="' + cls(c) + '" src="' + cardImg(c) + '" alt="">'; }).join('') + '</div>' +
      '<div class="bandeau">' + esc(s.refuter) + ' choisit une carte à te montrer…</div>' + quick());
    bindQuick();
  }

  function screenRefute() {
    var s = V.sugg, cards = V.refute.cards;
    var html = '<h1 class="plaqueT">Montrer une carte</h1><div class="sous"><b>' + esc(s.by) + '</b> soupçonne ' + esc(court(s.s)) + ' avec ' + esc(YF.byId(s.w).le) + ' ' + esc(YF.byId(s.r).dans) + '.</div>' +
      '<div class="info">Tu as ' + (cards.length > 1 ? cards.length + ' de ces cartes : choisis celle que tu montres en secret' : 'cette carte : tu dois la montrer') + '</div><div class="grille2">';
    cards.forEach(function (c) { html += '<div class="choix" data-k="' + c + '"><img src="' + cardImg(c) + '" alt=""><div class="nm">' + esc(nom(c)) + '</div></div>'; });
    html += '</div><button class="btn" id="show" disabled>Montrer</button>';
    h(html);
    var pick = cards.length === 1 ? cards[0] : null;
    if (pick) { main.querySelector('.choix').classList.add('sel'); $('show').disabled = false; }
    on('.choix', function (e) { pick = e.dataset.k; Array.prototype.forEach.call(main.querySelectorAll('.choix'), function (x) { x.classList.toggle('sel', x === e); }); $('show').disabled = false; });
    $('show').onclick = function () { if (pick) { this.disabled = true; send('show', { card: pick }); } };
  }

  function screenAfter() {
    var s = V.sugg, html = '';
    if (s && s.shown) {
      html += '<h1 class="plaqueT">Carte reçue</h1><div class="sous"><b>' + esc(s.shown.by) + '</b> te montre en secret :</div>' +
        '<img class="grand" src="' + cardImg(s.shown.card) + '" alt="" style="' + (YF.kind(s.shown.card) === 'piece' ? 'aspect-ratio:3/2;object-fit:cover;width:90%' : '') + '">' +
        '<div class="info">Elle est cochée automatiquement dans ta fiche.</div>';
    } else if (s && s.noRefute) {
      html += '<h1 class="plaqueT">Personne ne répond !</h1><div class="cartesRow">' + [s.s, s.w, s.r].map(function (c) { return '<img class="' + cls(c) + '" src="' + cardImg(c) + '" alt="">'; }).join('') + '</div>' +
        '<div class="info">Aucun joueur n\'a ces cartes… Soit c\'est toi qui les as, soit tu tiens peut-être la solution !</div>';
    } else {
      html += '<h1 class="plaqueT">Fin de ton tour</h1>' + (V.turn.dice ? diceHtml(V.turn.dice) : '') + '<div class="info">Tu ne peux pas entrer dans une pièce ce tour-ci.</div>';
    }
    html += quick() + '<button class="btn rouge" id="acc">Accusation finale</button><button class="btn" id="end">Terminer mon tour</button>';
    h(html); bindQuick();
    $('acc').onclick = modalAccuse; $('end').onclick = function () { this.disabled = true; send('end'); };
  }

  function screenEnd() {
    var o = V.over, sol = o.solution, win = o.winnerPid === V.me.pid;
    h('<div class="fin"><div class="laurier">' + (win ? '🏆 Enquête résolue !' : 'L\'enquête est terminée') + '</div></div>' +
      '<div class="sous">' + (win ? 'Tu as démasqué le coupable !' : (o.winner ? esc(o.winner) + ' a résolu l\'enquête' : 'Personne n\'a trouvé la solution')) + '</div>' +
      '<div class="cartesRow">' + [sol.s, sol.w, sol.r].map(function (c) { return '<img class="' + cls(c) + '" src="' + cardImg(c) + '" alt="">'; }).join('') + '</div>' +
      '<div class="info">' + esc(nom(sol.s)) + ', avec ' + esc(YF.byId(sol.w).le) + ', ' + esc(YF.byId(sol.r).dans) + '.</div>' +
      '<button class="btn" id="again">Rejouer</button>');
    if (win) vib([100, 50, 100, 50, 300]);
    $('again').onclick = function () { try { localStorage.removeItem(ficheKey()); } catch (e) {} send('replay'); };
  }

  /* ---------- fenêtres ---------- */
  function modal(html, bind) { $('modalBox').innerHTML = html; $('modal').hidden = false; bind && bind(); }
  function closeModal() { $('modal').hidden = true; }
  function closeBtn() { return '<button class="btn sombre" id="mClose">Fermer</button>'; }
  function bindClose() { $('mClose').onclick = closeModal; }

  function modalCartes() {
    var hand = V.me.hand || [], groups = [['suspect', 'Suspects'], ['arme', 'Armes'], ['piece', 'Pièces']], html = '';
    groups.forEach(function (g) {
      var list = hand.filter(function (c) { return YF.kind(c) === g[0]; });
      if (!list.length) return;
      html += '<div class="groupeT">' + g[1] + ' <span>(' + list.length + ')</span></div><div class="cartesGrid' + (g[0] === 'piece' ? ' pieces' : '') + '">' +
        list.map(function (c) { return '<img class="' + cls(c) + '" src="' + cardImg(c) + '" alt="">'; }).join('') + '</div>';
    });
    modal('<h1 class="plaqueT">Mes cartes</h1><p class="info" style="margin:0">' + hand.length + ' cartes en main</p>' + html +
      '<div class="bandeau">🔒 Ne montre ton écran à personne</div>' + closeBtn(), bindClose);
  }

  function modalFiche() {
    var f = fiche(), colors = {}; YF.CHARS.forEach(function (c) { colors[c.id] = c.couleur; });
    function rows(list) {
      return list.map(function (it) {
        var e = f[it.id] || {};
        return '<tr class="' + (e.x ? 'elim' : '') + '"><td>' + esc(it.nom) + '</td><td class="c"><span class="ck v" data-v="' + it.id + '">' + (e.have ? '✓' : '') + '</span></td>' +
          '<td class="c"><span class="ck x" data-x="' + it.id + '">' + (e.x ? '✗' : '') + '</span></td><td class="c"><span class="dot" data-b="' + it.id + '" style="background:' + (e.by ? colors[e.by] : 'transparent') + '"></span></td></tr>';
      }).join('');
    }
    var head = '<tr><th></th><th>✓ J\'ai</th><th>✗ Éliminé</th><th>Joueur</th></tr>';
    modal('<div class="parchemin fiche"><h2>Fiche de détective</h2>' +
      '<span class="sec">Suspects</span><table>' + head + rows(YF.CHARS) + '</table>' +
      '<span class="sec">Armes</span><table>' + rows(YF.WEAPONS) + '</table>' +
      '<span class="sec">Pièces</span><table>' + rows(YF.ROOMS) + '</table>' +
      '<p style="font-size:.85rem;margin-top:8px;opacity:.75">Touche une case pour cocher ou décocher. Touche la pastille pour indiquer qui t\'a montré la carte.</p></div>' + closeBtn(),
      function () {
        bindClose();
        var box = $('modalBox');
        Array.prototype.forEach.call(box.querySelectorAll('[data-v]'), function (e) { e.onclick = function () { var k = e.dataset.v, ff = fiche(); ff[k] = ff[k] || {}; ff[k].have = !ff[k].have; store(ficheKey(), ff); modalFiche(); }; });
        Array.prototype.forEach.call(box.querySelectorAll('[data-x]'), function (e) { e.onclick = function () { var k = e.dataset.x, ff = fiche(); ff[k] = ff[k] || {}; ff[k].x = !ff[k].x; store(ficheKey(), ff); modalFiche(); }; });
        Array.prototype.forEach.call(box.querySelectorAll('[data-b]'), function (e) {
          e.onclick = function () {
            var k = e.dataset.b, ff = fiche(), ids = V.players.map(function (p) { return p.char; }).filter(function (c) { return c !== V.me.char; });
            ff[k] = ff[k] || {}; var i = ids.indexOf(ff[k].by); ff[k].by = i + 1 < ids.length ? ids[i + 1] : null; if (ff[k].by) ff[k].x = true; store(ficheKey(), ff); modalFiche();
          };
        });
      });
  }

  function modalAccuse() {
    var a = ui.acc;
    if (!a.r && V.pos && V.pos.t === 'room') a.r = V.pos.id;
    function grid(list, key, img) {
      return '<div class="grille">' + list.map(function (it) {
        return '<div class="choix' + (a[key] === it.id ? ' sel' : '') + '" data-' + key + '="' + it.id + '"><img src="' + img(it.id) + '" alt="" style="' + (key === 'r' ? 'aspect-ratio:3/2;object-fit:cover' : '') + '">' + (key === 'r' ? '<div class="nm">' + esc(it.nom) + '</div>' : '') + '</div>';
      }).join('') + '</div>';
    }
    modal('<h1 class="plaqueT rougeT">Accusation finale</h1>' +
      '<div class="sous">Qui ?</div>' + grid(YF.CHARS, 's', cardImg) +
      '<div class="sous">Avec quoi ?</div>' + grid(YF.WEAPONS, 'w', cardImg) +
      '<div class="sous">Où ?</div>' + grid(YF.ROOMS, 'r', function (id) { return IMG + 'piece_' + id + '.jpg'; }) +
      '<button class="btn rouge" id="aNext"' + (a.s && a.w && a.r ? '' : ' disabled') + '>Continuer</button>' + '<button class="btn sombre" id="mClose">Annuler</button>',
      function () {
        bindClose();
        Array.prototype.forEach.call($('modalBox').querySelectorAll('.choix'), function (e) {
          e.onclick = function () { ['s', 'w', 'r'].forEach(function (k) { if (e.dataset[k]) a[k] = e.dataset[k]; }); modalAccuse(); };
        });
        $('aNext').onclick = function () {
          modal('<h1 class="plaqueT rougeT">Accusation finale</h1><div class="cartesRow">' + [a.s, a.w, a.r].map(function (c) { return '<img class="' + cls(c) + '" src="' + cardImg(c) + '" alt="">'; }).join('') + '</div>' +
            '<div class="sous">' + esc(nom(a.s)) + ', avec ' + esc(YF.byId(a.w).le) + ', ' + esc(YF.byId(a.r).dans) + '.</div>' +
            '<div class="bandeau">Si tu te trompes, tu es éliminé de l\'enquête</div>' +
            '<button class="btn rouge" id="jacc" style="font-size:1.8rem">J\'accuse !</button><button class="btn sombre" id="mClose">Annuler</button>',
            function () { bindClose(); $('jacc').onclick = function () { send('accuse', { s: a.s, w: a.w, r: a.r }); ui.acc = { s: null, w: null, r: null }; closeModal(); }; });
        };
      });
  }

  function modalReglages() {
    var vol = (V && V.vol) || { music: 0.5, sfx: 0.8 };
    modal('<h1 class="plaqueT">Réglages</h1>' +
      '<div class="slider"><label>♫ Musique</label><input type="range" id="vm" min="0" max="100" value="' + Math.round(vol.music * 100) + '"></div>' +
      '<div class="slider"><label>🔊 Bruitages</label><input type="range" id="vs" min="0" max="100" value="' + Math.round(vol.sfx * 100) + '"></div>' +
      '<div class="slider"><label>📳 Vibrations</label><input type="checkbox" id="vv" style="width:28px;height:28px"' + (store('yf_vib') !== false ? ' checked' : '') + '></div>' +
      '<button class="btn" id="rules">Revoir les règles</button>' + closeBtn(),
      function () {
        bindClose();
        function sv() { send('vol', { music: $('vm').value / 100, sfx: $('vs').value / 100 }); }
        $('vm').onchange = sv; $('vs').onchange = sv;
        $('vv').onchange = function () { store('yf_vib', this.checked); };
        $('rules').onclick = modalRegles;
      });
  }
  function modalRegles() {
    modal('<div class="parchemin regles"><h2 class="titre" style="color:#5a0f1b;text-shadow:none;text-align:center">Règles de Yousfido</h2>' +
      '<h3>Le but</h3>Un meurtre a eu lieu au château de La Roche-en-Ardenne. Trouve <b>qui</b>, avec <b>quelle arme</b> et <b>dans quelle pièce</b>. Les 3 bonnes cartes sont cachées dans l\'enveloppe du crime.' +
      '<h3>À ton tour</h3>Lance les dés et déplace-toi vers une pièce. Les pièces des coins ont des <b>passages secrets</b> (Grand hall ↔ Tour du donjon, Cuisine ↔ Chapelle).' +
      '<h3>L\'hypothèse</h3>Dans une pièce, soupçonne un suspect et une arme. Le premier joueur suivant qui possède une de ces cartes doit t\'en montrer <b>une seule</b>, en secret. Coche-la dans ta fiche.' +
      '<h3>Attention au piège</h3>Si on te montre <b>une</b> carte, seule <b>cette carte</b> est innocentée : le joueur en a peut-être d\'autres parmi les trois, il n\'en montre qu\'une. Par contre, si <b>personne</b> ne peut répondre, les cartes que tu n\'as pas en main sont dans l\'enveloppe ! Astuce : glisse dans ton hypothèse une carte que tu possèdes pour mieux cibler les autres.' +
      '<h3>Enquêteurs virtuels</h3>Dans la salle d\'attente, ajoute des enquêteurs joués par la télé. Ils raisonnent avec une vraie fiche, ne voient pas tes cartes et peuvent gagner ! Niveau <b>Novice</b> : il lui arrive d\'accuser trop vite. Niveau <b>Détective</b> : redoutable.' +
      '<h3>L\'accusation finale</h3>Quand tu penses avoir trouvé, accuse ! Si c\'est juste, tu gagnes. Sinon, tu es éliminé, mais tu continues à montrer tes cartes aux autres.</div>' + closeBtn(), bindClose);
  }
  $('btnReglages').onclick = modalReglages;
  $('modal').onclick = function (e) { if (e.target === $('modal')) closeModal(); };

  if (room) connect();
  render();
  window.YF_PHONE = { pid: pid, state: function () { return V; } };
})();
