/* Gemeinsame Diagramme für die Seitenleiste: Linien (VIZ.line), Kreise (VIZ.kreis), Säulen je Jahr (VIZ.saeulen) (Farben und Aussehen: game.css, „Diagramme“).
 *
 * VIZ.line(container, {
 *     series: [{key, name, short, color, points: [[x, y], ...], dash, bold, dot, area, digits, range, estTo}],
 *                              area: Fläche unter der Reihe;
 *                              estTo: Werte bis einschließlich x sind geschätzt („≈“ im Tooltip)
 *                              areaTo: Fläche nur bis x; dotAt: Punkt bei x statt am Ende; tipName(x): Name im Tooltip
 *     time: true,              x sind Zeitstempel in ms (sonst Zahlen, z. B. Jahre)
 *     height, yDomain, xDomain, xTicks: [..], xFormat(x), yFormat(v),
 *     title(x),                Kopfzeile im Tooltip
 *     value(v, series),        Wert im Tooltip und in der Legende
 *     snap(x),                 Zeitpunkt für den Tooltip (Standard: nächster Datenpunkt)
 *     legend: true | 'values' | false,
 *     focus: key, onFocus(key) hervorgehobene Reihe (Klick in der Legende),
 *     dots: true,              Punkt je Wert (wenige Werte, z. B. Wahlen)
 *     now: x,                  senkrechter Strich „heute“, nur wenn die x-Achse darüber hinausreicht (Prognosen)
 *     marks: [{x, y, color, text}], unit, label (aria)
 *     events: [{x, label, title}]  senkrechte Linie mit kurzer Beschriftung (z. B. Wahlen); title erscheint im Tooltip
 *     anchors: [{x, label, values: {key: v}}]  einzelne belegte Werte ohne Verlauf (z. B. Wahltagsbefragungen):
 *                              offene Punkte in der Farbe der Reihe, nicht mit der Linie verbunden
 * })
 */
window.VIZ = (function() {
    var uid = 0;
    var num = function(v, digits) {
        return (v < 0 ? '−' : '') + Math.abs(v).toFixed(digits || 0).replace('.', ',');
    };
    var has = function(v) { return v !== null && v !== undefined && !isNaN(v); };

    // Wert einer Reihe an der Stelle x, linear zwischen den Punkten; null außerhalb
    var at = function(pts, x, slack) {
        if (!pts.length || x < pts[0][0] - slack || x > pts[pts.length - 1][0] + slack) return null;
        if (x <= pts[0][0]) return pts[0][1];
        for (var i = 1; i < pts.length; i++) {
            if (x <= pts[i][0]) return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0] || 1);
        }
        return pts[pts.length - 1][1];
    };

    function line(container, o) {
        var root = d3.select(container);
        root.selectAll('*').remove();
        root.classed('viz', true);
        var series = o.series.map(function(s) {
            return Object.assign({}, s, {points: s.points.filter(function(d) { return has(d[1]); })});
        }).filter(function(s) { return s.points.length; });
        if (!series.length) return;
        var focus = series.some(function(s) { return s.key === o.focus; }) ? o.focus : null;
        var value = o.value || function(v, s) { return num(v, s.digits); };
        var yFormat = o.yFormat || function(v) { return num(v, v % 1 ? 1 : 0); };

        var setFocus = function(key) {
            focus = focus === key ? null : key;
            if (o.onFocus) o.onFocus(focus);
            o.focus = focus;
            line(container, o);
        };

        if (o.legend !== false && series.length > 1) {
            var ordered = o.legend === 'values' ? series.slice().sort(function(a, b) {
                return b.points[b.points.length - 1][1] - a.points[a.points.length - 1][1];
            }) : series;
            var item = root.append('div').attr('class', 'viz_legend').selectAll('button').data(ordered).enter().append('button')
                .attr('type', 'button')
                .attr('class', function(s) { return 'viz_key' + (focus === null ? '' : focus === s.key ? ' sel' : ' dim'); })
                .attr('aria-pressed', function(s) { return focus === s.key; })
                .on('click', function(ev, s) { setFocus(s.key); });
            item.append('i').attr('class', function(s) { return s.dash ? 'dashed' : null; }).style('color', function(s) { return s.color; });
            item.append('span').text(function(s) { return s.name; });
            if (o.legend === 'values') {
                item.append('b').text(function(s) { return value(s.points[s.points.length - 1][1], s); });
            }
        }
        if (o.unit) root.append('div').attr('class', 'viz_unit').text(o.unit);

        var plot = root.append('div').attr('class', 'viz_plot');
        var width = container.clientWidth ? plot.node().clientWidth : (o.width || 320);
        width = Math.max(220, width || o.width || 320);
        var height = o.height || Math.min(300, Math.max(200, Math.round(width * 0.55)));

        var all = [];
        series.forEach(function(s) { all = all.concat(s.points); });
        var anchors = (o.anchors || []).filter(function(a) { return a && a.values; });
        var anchorAt = {};
        anchors.forEach(function(a) {
            anchorAt[a.x] = a;
            series.forEach(function(s) { if (has(a.values[s.key])) all.push([a.x, a.values[s.key]]); });
        });
        var xDom = o.xDomain || d3.extent(all, function(d) { return d[0]; });
        if (xDom[0] === xDom[1]) { var pad = o.time ? 30 * 864e5 : 0.5; xDom = [xDom[0] - pad, xDom[1] + pad]; }
        var visible = all.filter(function(d) { return d[0] >= xDom[0] && d[0] <= xDom[1]; });
        var yDom = o.yDomain;
        if (!yDom) {
            var lo = d3.min(visible, function(d) { return d[1]; }), hi = d3.max(visible, function(d) { return d[1]; });
            (o.marks || []).forEach(function(m) { hi = Math.max(hi, m.y); });
            yDom = [Math.min(0, lo), hi + (hi - Math.min(0, lo)) * 0.08];
        }
        var y = d3.scaleLinear(yDom, [0, 1]).nice(5);
        var ticks = y.ticks(5);
        var m = {top: 8, right: 10, bottom: 24, left: 10 + 7 * d3.max(ticks, function(t) { return yFormat(t).length; })};
        y.range([height - m.bottom, m.top]);
        var x = (o.time ? d3.scaleTime : d3.scaleLinear)(xDom, [m.left, width - m.right]);

        var svg = plot.append('svg').attr('width', width).attr('height', height).attr('role', 'img').attr('aria-label', o.label || 'Liniendiagramm');
        var clip = 'viz_clip' + (++uid);
        svg.append('defs').append('clipPath').attr('id', clip).append('rect')
            .attr('x', m.left - 5).attr('y', 0).attr('width', width - m.left - m.right + 10).attr('height', height - m.bottom + 4);

        // Heute-Strich nur, wenn das Diagramm über heute hinausreicht (Prognosen); endet es heute, ist der rechte Rand der Ist-Zustand
        if (has(o.now) && o.now > xDom[0] && x(o.now) < width - m.right - 4) {
            svg.append('line').attr('class', 'viz_now').attr('x1', x(o.now)).attr('x2', x(o.now)).attr('y1', m.top).attr('y2', height - m.bottom);
            svg.append('text').attr('class', 'viz_now_label').attr('x', x(o.now) + 4).attr('y', m.top + 10).text('heute');
        }

        var yg = svg.append('g').attr('class', 'viz_axis');
        ticks.forEach(function(t) {
            yg.append('line').attr('class', t === 0 && y.domain()[0] < 0 ? 'viz_zero' : 'viz_grid')
                .attr('x1', m.left).attr('x2', width - m.right).attr('y1', y(t)).attr('y2', y(t));
            yg.append('text').attr('x', m.left - 7).attr('y', y(t) + 3.5).attr('text-anchor', 'end').text(yFormat(t));
        });

        var count = Math.max(2, Math.floor((width - m.left - m.right) / 62));
        var xt = o.xTicks ? o.xTicks.filter(function(t) { return t >= xDom[0] && t <= xDom[1]; }) : x.ticks(count);
        if (o.xTicks && xt.length > count) {
            var step = Math.ceil(xt.length / count);
            xt = xt.filter(function(t, i) { return (xt.length - 1 - i) % step === 0; });
        }
        var xFormat = o.xFormat || (o.time ? x.tickFormat(count) : d3.format('d'));
        var xg = svg.append('g').attr('class', 'viz_axis');
        if (y.domain()[0] >= 0) {
            xg.append('line').attr('class', 'viz_base').attr('x1', m.left).attr('x2', width - m.right).attr('y1', height - m.bottom).attr('y2', height - m.bottom);
        }
        // von rechts nach links setzen und weglassen, was in die nächste Beschriftung liefe; ein Jahr geht vor einem Monat
        var gesetzt = [];
        xt.map(function(t) { return {t: t, text: xFormat(t)}; }).sort(function(a, b) {
            return /^\d{4}$/.test(b.text) - /^\d{4}$/.test(a.text) || b.t - a.t;
        }).forEach(function(l) {
            var tx = x(l.t), breit = 6.5 * l.text.length, anchor = tx > width - 22 ? 'end' : tx < m.left + 14 ? 'start' : 'middle';
            var von = anchor == 'end' ? tx - breit : anchor == 'start' ? tx : tx - breit / 2;
            if (gesetzt.some(function(s) { return von < s[1] + 8 && von + breit > s[0] - 8; })) return;
            gesetzt.push([von, von + breit]);
            xg.append('text').attr('x', tx).attr('y', height - 7).attr('text-anchor', anchor).text(l.text);
        });

        var path = d3.line().x(function(d) { return x(d[0]); }).y(function(d) { return y(d[1]); });
        var g = svg.append('g').attr('clip-path', 'url(#' + clip + ')');
        series.filter(function(s) { return s.area; }).forEach(function(s) {
            g.append('path').attr('class', 'viz_area').style('fill', s.color)
                .attr('d', d3.area().x(function(d) { return x(d[0]); }).y0(y(Math.max(0, y.domain()[0]))).y1(function(d) { return y(d[1]); })(s.points.filter(function(d) { return s.areaTo === undefined || d[0] <= s.areaTo + 0.01; })));
        });
        // die hervorgehobene Reihe zuletzt zeichnen, damit sie oben liegt
        series.slice().sort(function(a, b) { return (a.key === focus) - (b.key === focus); }).forEach(function(s) {
            var dim = focus !== null && s.key !== focus;
            var group = g.append('g').attr('class', 'viz_series' + (dim ? ' dim' : ''));
            group.append('path').attr('class', 'viz_line' + (s.bold || s.key === focus ? ' bold' : '') + (s.dash ? ' ' + s.dash : ''))
                .style('stroke', s.color).attr('d', path(s.points));
            if (o.dots || s.points.length === 1) {
                group.selectAll(null).data(s.points).enter().append('circle').attr('class', 'viz_dot').style('fill', s.color)
                    .attr('r', 4).attr('cx', function(d) { return x(d[0]); }).attr('cy', function(d) { return y(d[1]); });
            }
            if (s.dot !== false) {
                // Punkt auf dem aktuellen Wert
                var last = s.dotAt === undefined ? s.points[s.points.length - 1] : [s.dotAt, at(s.points, s.dotAt, 0.1)];
                group.append('circle').attr('class', 'viz_dot').style('fill', s.color).attr('r', 4).attr('cx', x(last[0])).attr('cy', y(last[1]));
            }
        });

        anchors.forEach(function(a) {
            svg.append('text').attr('class', 'viz_past_label').attr('x', x(a.x)).attr('y', m.top + 10).attr('text-anchor', 'middle').text(a.short || a.label);
            series.forEach(function(s) {
                if (!has(a.values[s.key])) return;
                g.append('circle').attr('class', 'viz_anchor' + (focus !== null && s.key !== focus ? ' dim' : '')).style('stroke', s.color)
                    .attr('r', 4).attr('cx', x(a.x)).attr('cy', y(a.values[s.key]));
            });
        });

        var events = (o.events || []).filter(function(ev) { return ev.x >= xDom[0] && ev.x <= xDom[1]; });
        events.forEach(function(ev) {
            svg.append('line').attr('class', 'viz_event').attr('x1', x(ev.x)).attr('x2', x(ev.x)).attr('y1', m.top).attr('y2', height - m.bottom);
            if (ev.label) svg.append('text').attr('class', 'viz_event_label').attr('x', x(ev.x) + 3).attr('y', m.top + 9).text(ev.label);
        });
        (o.marks || []).forEach(function(mk) {
            svg.append('circle').attr('class', 'viz_target').style('stroke', mk.color).attr('r', 4.5).attr('cx', x(mk.x)).attr('cy', y(mk.y));
            if (mk.text) svg.append('text').attr('class', 'viz_mark_label').attr('x', x(mk.x) + 8).attr('y', y(mk.y) - 7).text(mk.text);
        });

        // Fadenkreuz und Tooltip
        var rule = svg.append('line').attr('class', 'viz_rule').attr('y1', m.top).attr('y2', height - m.bottom).style('display', 'none');
        var hover = svg.append('g');
        var tip = plot.append('div').attr('class', 'viz_tip').style('display', 'none');
        var xs = Array.from(new Set(all.map(function(d) { return d[0]; }))).sort(d3.ascending);
        var hide = function() { rule.style('display', 'none'); tip.style('display', 'none'); hover.selectAll('*').remove(); };
        svg.append('rect').attr('x', m.left).attr('y', 0).attr('width', Math.max(0, width - m.left - m.right)).attr('height', height)
            .attr('fill', 'transparent')
            .on('pointermove pointerdown', function(ev) {
                var raw = +x.invert(d3.pointer(ev)[0]);
                var t = o.snap ? o.snap(raw) : xs[d3.bisectCenter(xs, raw)];
                var slack = o.time ? 20 * 864e5 : 0.05, an = anchorAt[t];
                var rows = series.map(function(s) {
                    var v = an ? (has(an.values[s.key]) ? an.values[s.key] : null) : at(s.points, t, s.range === undefined ? slack : s.range);
                    return v === null ? null : {s: s, v: v};
                }).filter(function(r) { return r; });
                if (!rows.length) return hide();
                if (o.legend === 'values') rows.sort(function(a, b) { return b.v - a.v; });
                var tx = x(t);
                rule.attr('x1', tx).attr('x2', tx).style('display', null);
                hover.selectAll('*').remove();
                rows.forEach(function(r) {
                    hover.append('circle').attr('class', 'viz_dot').style('fill', r.s.color).attr('r', 4).attr('cx', tx).attr('cy', y(r.v));
                });
                tip.selectAll('*').remove();
                tip.style('display', null);
                var evt = events.filter(function(ev) { return Math.abs(ev.x - t) <= slack; })[0];
                tip.append('div').attr('class', 'viz_tip_title').text((an ? an.label : o.title ? o.title(t) : xFormat(t)) + (evt && evt.title ? ' · ' + evt.title : ''));
                rows.forEach(function(r) {
                    var row = tip.append('div').attr('class', 'viz_tip_row');
                    row.append('i').style('color', r.s.color);
                    row.append('span').text(r.s.tipName ? r.s.tipName(t) : r.s.name);
                    var est = !an && r.s.estTo !== undefined && r.s.estTo !== null && t <= r.s.estTo;
                    row.append('b').text((est ? '≈ ' : '') + value(r.v, r.s));
                });
                var w = tip.node().offsetWidth;
                var left = tx + 12 + w > width ? tx - 12 - w : tx + 12;
                tip.style('left', Math.max(0, left) + 'px');
            })
            .on('pointerleave', hide);

    }

    /* Kreisdiagramm, eine Form für alle Reiter (Aussehen: game.css, „Kreisdiagramme“). Zwei Fassungen:
     * mit mitte: Ring mit Gesamtzahl [groß, klein] in der Mitte (Haushalt, Klima); ohne: voller Kreis, nur Anteile (Wirtschaft).
     * Gezeichnet in einem festen Raster von 200, die Größe kommt aus dem CSS: allein groß, zu zweit nebeneinander (.kreis_paar) kleiner;
     * Ringbreite und Zahl wachsen mit. teile: [{v, color (CSS-Farbe), tip}], onPick(i) macht die Stücke klickbar.
     * namen: true beschriftet die Stücke außen mit Führungsstrich (teile: kurz = Name, wert = Text darunter); gezeichnet in Pixeln. */
    function kreis(node, o) {
        if (o.namen) return kreisNamen(node, o);
        var svg = d3.select(node).attr('class', 'kreis').attr('viewBox', '0 0 200 200').attr('role', 'img').attr('aria-label', o.label || '');
        svg.selectAll('*').remove();
        var g = svg.append('g').attr('transform', 'translate(100,100)');
        var werte = o.teile.map(function(t) { return Math.max(0, t.v); });
        var stueck = g.selectAll(null).data(d3.pie().sort(null)(werte)).enter().append('path')
            .attr('class', 'kreis_teil' + (o.onPick ? ' klick' : '')).attr('data-i', function(d, i) { return i; })
            .style('fill', function(d, i) { return o.teile[i].color; })
            .attr('d', d3.arc().innerRadius(o.mitte ? 62 : 0).outerRadius(99));
        stueck.append('title').text(function(d, i) { return o.teile[i].tip; });
        if (o.onPick) stueck.on('click', function(ev, d) { o.onPick(d.index); });
        if (!o.mitte) return;
        g.append('text').attr('class', 'kreis_zahl').attr('y', 8).text(o.mitte[0]);
        g.append('text').attr('class', 'kreis_einheit').attr('y', 29).text(o.mitte[1]);
    }
    // Ring in der Mitte, Namen und Werte links und rechts, je Seite so auseinandergeschoben, dass sich nichts überdeckt
    function kreisNamen(node, o) {
        var W = Math.max(300, Math.min(460, node.parentNode.clientWidth || 440)), r = Math.min(84, Math.round(W * 0.18)), zeile = 34;
        var winkel = d3.pie().sort(null)(o.teile.map(function(t) { return Math.max(0, t.v); }));
        var marken = [[], []];
        winkel.forEach(function(d, i) {
            if (!d.value) return;
            var a = (d.startAngle + d.endAngle) / 2, s = Math.sin(a) >= 0 ? 1 : 0;
            marken[s].push({i: i, a: a, y: -Math.cos(a) * (r + 16)});
        });
        marken.forEach(function(seite) {
            seite.sort(function(p, q) { return p.y - q.y; });
            seite.forEach(function(m, k) { if (k) m.y = Math.max(m.y, seite[k - 1].y + zeile); });
            // was durch das Schieben nach unten gerutscht ist, gleichmäßig wieder hochziehen
            var zuviel = seite.length ? (seite[seite.length - 1].y + seite[0].y) / 2 : 0;
            if (zuviel > 0) seite.forEach(function(m) { m.y -= zuviel; });
        });
        var alle = marken[0].concat(marken[1]);
        var oben = Math.min(-r, d3.min(alle, function(m) { return m.y - 15; })) - 2;
        var unten = Math.max(r, d3.max(alle, function(m) { return m.y + 18; })) + 2;
        var svg = d3.select(node).attr('class', 'kreis namen').attr('viewBox', [-W / 2, oben, W, unten - oben].join(' '))
            .attr('role', 'img').attr('aria-label', o.label || '');
        svg.selectAll('*').remove();
        var bogen = d3.arc().innerRadius(Math.round(r * 62 / 99)).outerRadius(r);
        svg.selectAll(null).data(winkel).enter().append('path')
            .attr('class', 'kreis_teil').attr('data-i', function(d, i) { return i; })
            .style('fill', function(d, i) { return o.teile[i].color; }).attr('d', bogen)
            .append('title').text(function(d, i) { return o.teile[i].tip; });
        marken.forEach(function(seite, s) {
            var v = s ? 1 : -1;
            seite.forEach(function(m) {
                var t = o.teile[m.i], g = svg.append('g').attr('class', 'kreis_name').attr('data-i', m.i);
                var x = Math.sin(m.a), y = -Math.cos(m.a);
                // ein gerader Strich vom Stück zur Beschriftung, ohne Knick
                g.append('line').attr('x1', x * (r + 3)).attr('y1', y * (r + 3)).attr('x2', v * (r + 20)).attr('y2', m.y).style('stroke', t.color);
                var text = g.append('text').attr('x', v * (r + 24)).attr('y', m.y - 2).attr('text-anchor', s ? 'start' : 'end');
                text.append('tspan').attr('class', 'kreis_wort').text(t.kurz);
                text.append('tspan').attr('class', 'kreis_wert').attr('x', v * (r + 24)).attr('dy', '1.2em').text(t.wert);
                g.append('title').text(t.tip);
            });
        });
        if (!o.mitte) return;
        svg.append('text').attr('class', 'kreis_zahl klein').attr('y', 4).text(o.mitte[0]);
        svg.append('text').attr('class', 'kreis_einheit klein').attr('y', 21).text(o.mitte[1]);
    }
    // Legende dazu: Kästchen, Name, ein Wert oder mehrere. zeilen: [{color, name (HTML), werte: [Text], tip}], kopf: Spaltentitel
    function kreisLegende(zeilen, kopf) {
        return '<table class="kreis_legende">' + (kopf ? '<thead><tr><th></th><th></th>' + kopf.map(function(k) { return '<th>' + k + '</th>'; }).join('') + '</tr></thead>' : '') +
            '<tbody>' + zeilen.map(function(z, i) {
                return '<tr data-i="' + i + '"' + (z.tip ? ' title="' + z.tip + '"' : '') + '><td><span class="econ_swatch" style="background:' + z.color + '"></span></td><td>' + z.name + '</td>' +
                    z.werte.map(function(w) { return '<td class="kreis_wert">' + w + '</td>'; }).join('') + '</tr>';
            }).join('') + '</tbody></table>';
    }
    // Zeiger auf einer Zeile oder einem Stück hebt beide hervor (alle Kreise in box mit derselben Reihenfolge)
    function kreisZeigen(box) {
        var zeige = function(i) {
            box.querySelectorAll('[data-i]').forEach(function(e) { e.classList.toggle('blass', i !== null && e.getAttribute('data-i') !== i); });
        };
        box.querySelectorAll('[data-i]').forEach(function(e) {
            e.addEventListener('pointerenter', function() { zeige(e.getAttribute('data-i')); });
            e.addEventListener('pointerleave', function() { zeige(null); });
        });
    }

    /* Säulen je Jahr mit dem Wert direkt an der Säule, ohne Achse und Gitter (Stil der Sonntagsfrage, .poll_cols). Die letzte Säule ist der
     * aktuelle Stand in voller Farbe. werte: [[Beschriftung, v]], proPunkt: Höhe eines Prozentpunkts, unten: Beschriftung anzeigen */
    function saeulen(node, o) {
        d3.select(node).selectAll('*').remove();
        var W = Math.max(200, node.clientWidth), n = o.werte.length, b = W / n, breit = Math.min(38, b * 0.72);
        var hoch = Math.max(0, d3.max(o.werte, function(d) { return d[1]; })) * o.proPunkt;
        var tief = Math.max(0, -d3.min(o.werte, function(d) { return d[1]; })) * o.proPunkt;
        var null0 = 16 + hoch, H = null0 + tief + (tief ? 16 : 1), klein = b < 32;
        var svg = d3.select(node).append('svg').attr('width', W).attr('height', H + (o.unten ? 18 : 0)).attr('role', 'img').attr('aria-label', o.label);
        o.werte.forEach(function(d, i) {
            var x = (i + 0.5) * b, h = Math.max(1, Math.abs(d[1]) * o.proPunkt), jetzt = i == n - 1;
            var g = svg.append('g').attr('class', 'saeule' + (jetzt ? ' jetzt' : ''));
            g.append('rect').attr('x', x - breit / 2).attr('width', breit).attr('y', d[1] < 0 ? null0 : null0 - h).attr('height', h).style('fill', o.color);
            g.append('text').attr('x', x).attr('y', d[1] < 0 ? null0 + h + 12 : null0 - h - 4).text(num(d[1], 1));
            if (o.unten) g.append('text').attr('class', 'saeule_jahr').attr('x', x).attr('y', H + 14).text(klein ? '’' + String(d[0]).slice(-2) : d[0]);
        });
        svg.append('line').attr('class', 'saeule_null').attr('x1', 0).attr('x2', W).attr('y1', null0).attr('y2', null0);
    }

    return {line: line, num: num, kreis: kreis, kreisLegende: kreisLegende, kreisZeigen: kreisZeigen, saeulen: saeulen};
}());
