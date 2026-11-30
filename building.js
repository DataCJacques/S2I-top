
(() => {
    const svg = document.querySelector('#network-overlay');
    const tabs = document.querySelector('#tabs');
    const ns = 'http://www.w3.org/2000/svg';

    const names = [
        'Électricité',
        'Incendie',
        'Sûreté',
        'Solaire',
        'Réseaux',
        'Santé'
    ];

    const colors = [
        '#c58a26',
        '#d34b42',
        '#8556a5',
        '#b18b25',
        '#2687b4',
        '#329579'
    ];

    let mode = -1;
    let a = -.67;
    let t = 0;
    let target = 0;
    let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let auto = false;
    let last = performance.now();
    let drag = null;

    const clamp = x => Math.max(0, Math.min(1, x));

    const smooth = x => {
        x = clamp(x);
        return x * x * (3 - 2 * x);
    };

    let faces = [];
    let paths = [];

    // PROJECTION AXONOMÉTRIQUE 3D

    function raw(x, y, z) {
        return [
            x * Math.cos(a) - y * Math.sin(a),
            (x * Math.sin(a) + y * Math.cos(a)) * .49 - z * .92,
            x * Math.sin(a) + y * Math.cos(a) + z * .55
        ];
    }

    let scale = 1;
    let ox = 0;
    let oy = 0;

    function p(v) {
        let q = raw(...v);
        return [
            ox + q[0] * scale,
            oy + q[1] * scale
        ];
    }

    function node(tag, attrs) {
        let e = document.createElementNS(ns, tag);

        for (let k in attrs) {
            e.setAttribute(k, attrs[k]);
        }

        svg.append(e);
        return e;
    }

    function face(v, c, s = '#839096', w = .55) {
        faces.push({
            v,
            c,
            s,
            w,
            d: v.reduce(
                (n, q) => n + raw(...q)[2], 0
            ) / v.length
        });
    }

    function box(
        x, y, z, w, d, h,
        c = '#e7e5df',
        side = '#c4c9c8',
        top = '#f7f6f1'
    ) {
        let A = [x, y, z];
        let B = [x + w, y, z];
        let C = [x + w, y + d, z];
        let D = [x, y + d, z];

        let E = [x, y, z + h];
        let F = [x + w, y, z + h];
        let G = [x + w, y + d, z + h];
        let H = [x, y + d, z + h];

        face([A, B, F, E], c);
        face([B, C, G, F], side);
        face([C, D, H, G], c);
        face([D, A, E, H], side);
        face([E, F, G, H], top);
    }

    function line(v, c, w = 1, flow = false) {
        paths.push({ v, c, w, flow });
    }

    // MOTEUR ARCHITECTURAL

    function draw() {

        faces = [];
        paths = [];

        let e = smooth(t);

        let gap = e * (
            [38, 12, 0, 0, 0, 23][mode] || 0
        );

        let facade = e * (
            [8, 42, 65, 0, 12, 30][mode] || 0
        );

        let core = e * (mode === 4 ? 70 : 0);
        let roof = e * (mode === 3 ? 65 : 0);

        // SOCLE ARCHITECTURAL

        box(
            -198, -116, -7,
            396, 232, 6,
            '#d7d6cd',
            '#c2c6bd',
            '#f2f0e8'
        );

        // VÉGÉTATION MÉDITERRANÉENNE

        function tree(x, y, z, k = 1) {

            box(
                x - 1, y - 1, z,
                2, 2, 14 * k,
                '#a39880',
                '#827b68'
            );

            for (let j = 0; j < 14; j++) {

                let a = j * 2.399;

                let r = (
                    4 + 5 * Math.sin(j * 2.1) ** 2
                ) * k;

                let xx = x + Math.cos(a) * r;
                let yy = y + Math.sin(a) * r;

                let zz = z + (
                    15 + 8 * Math.sin(j * 1.7) ** 2
                ) * k;

                face([
                    [xx - 4 * k, yy, zz],
                    [xx, yy - 4 * k, zz + 6 * k],
                    [xx + 4 * k, yy, zz],
                    [xx, yy + 4 * k, zz - 3 * k]
                ],
                [
                    '#899c78',
                    '#a7b496',
                    '#758b6c'
                ][j % 3],
                '#84967a',
                .25);
            }
        }

        // PARVIS MINÉRAL

        for (let x = -185; x < 185; x += 15) {
            line(
                [[x, 82, 0], [x, 110, 0]],
                '#d6d7ce',
                .4
            );
        }

        box(
            -184, -100, 0,
            24, 164, 1,
            '#a6b596',
            '#96a68a',
            '#b4c1a5'
        );

        for (let j = 0; j < 5; j++) {
            tree(-172, -83 + j * 33, 1, 1.15);
        }

        tree(172, 88, 0, 1.3);
        tree(-160, 90, 0, 1.2);

        // BASSIN PAYSAGER

        box(
            145, -96, 0,
            39, 125, 1,
            '#b1c9ca',
            '#9bb9bb',
            '#c6dfe0'
        );

        // QUATRE VOLUMES ASYMÉTRIQUES

        let levels = [
            [-112, -62, 224, 116, 49],
            [-153, -76, 306, 150, 34],
            [-119, -66, 248, 112, 35],
            [-65, -49, 173, 88, 32]
        ];

        let z = 0;

        for (let f = 0; f < 4; f++) {

            let [x, y, w, d, h] = levels[f];

            let X = x + w;
            let Y = y + d;

            let lift = e * (
                mode === 0 ? 19 :
                mode === 5 ? 7 : 0
            );

            let front = Y + facade;
            let side = X + facade * .7;

            // DALLES ET PORTE-À-FAUX

            box(
                x - 6, y - 5, z,
                w + 12, d + 13, 4,
                '#e5e0d4',
                '#c4c6bc',
                '#fcfaf3'
            );

            // OSSATURE PORTEUSE

            for (let xx = x + 10; xx < X; xx += 48) {
                for (let yy of [y + 8, Y - 8]) {
                    box(
                        xx, yy, z + 4,
                        3, 3, h - 4,
                        '#e8e5db',
                        '#b6c0bd'
                    );
                }
            }

            // NOYAU TECHNIQUE

            box(
                -28 - core, -27, z + 4,
                29, 39, h - 4,
                '#e5e1d6',
                '#c3c6bc'
            );

            // MOBILIER INTÉRIEUR

            for (let xx = x + 12; xx < X - 22; xx += 39) {

                box(
                    xx, y + 14, z + 12,
                    24, 13, 2,
                    '#b9a489',
                    '#a28f77'
                );

                for (let j of [0, 22]) {
                    box(
                        xx + j, y + 15, z + 4,
                        2, 2, 8,
                        '#b4b8af'
                    );
                }

                box(
                    xx + 8, y + 34, z + 4,
                    10, 9, 7,
                    mode === 5 ? '#b0c9b8' : '#a7b6af',
                    '#8fa49b'
                );

                if (mode === 5) {

                    box(
                        xx, y + 15, z + 5,
                        23, 12, 7,
                        '#e9f1ea',
                        '#9bb6a5'
                    );

                    box(
                        xx, y + 15, z + 12,
                        6, 12, 3,
                        '#fafbf8'
                    );
                }
            }

            // FAÇADE VITRÉE PANORAMIQUE

            for (let xx = x; xx < X; xx += 12) {

                let end = Math.min(X, xx + 12);

                face([
                    [xx, front, z + 4],
                    [end, front, z + 4],
                    [end, front, z + h],
                    [xx, front, z + h]
                ],
                '#b7d1d7' + (mode < 0 ? '88' : '44'),
                '#91a7a9',
                .5);

                box(
                    xx, front, z + 4,
                    1.2, 1.5, h - 4,
                    '#e7e5dc',
                    '#a5b2ae'
                );
            }

            // FAÇADE LATÉRALE

            for (let yy = y; yy < Y; yy += 12) {

                let end = Math.min(Y, yy + 12);

                face([
                    [side, yy, z + 4],
                    [side, end, z + 4],
                    [side, end, z + h],
                    [side, yy, z + h]
                ],
                '#a8c6ce66',
                '#91a7a9',
                .5);

                box(
                    side, yy, z + 4,
                    1.4, 1.4, h - 4,
                    '#e7e5dc',
                    '#a5b2ae'
                );
            }

            // BRISE-SOLEIL EN BOIS

            for (
                let xx = x + 2;
                xx < x + w * .37;
                xx += 3.8
            ) {
                box(
                    xx, front + 3, z + 4,
                    1.2, 9, h - 4,
                    '#c6af8e',
                    '#927e64',
                    '#ddc9aa'
                );
            }

            // BANDEAUX ARCHITECTURAUX

            box(
                x - 13, y - 9, z + h + lift,
                w + 26, d + 21, 3,
                '#e6e1d6',
                '#bfc4bc',
                '#fcfaf5'
            );

            // TERRASSES VÉGÉTALISÉES

            if (f === 1 || f === 2 || f === 3) {

                box(
                    X - 54, Y - 1, z + 4,
                    52, 8, 2,
                    '#a5b497',
                    '#8c9f80'
                );

                for (let j = 0; j < 4; j++) {
                    tree(
                        X - 48 + j * 13,
                        Y + 3,
                        z + 6,
                        .48
                    );
                }
            }

            // GARDE-CORPS VITRÉS

            if (f > 0) {

                let edge = Y + 7;

                face([
                    [x - 4, edge, z + 4],
                    [X + 4, edge, z + 4],
                    [X + 4, edge, z + 13],
                    [x - 4, edge, z + 13]
                ],
                '#b7d1d733',
                '#8fa8a7',
                .35);

                box(
                    x - 4, edge, z + 13,
                    w + 8, .7, .7,
                    '#a4aaa4',
                    '#a4aaa4'
                );
            }

            // ATRIUM CENTRAL

            if (f === 0) {
                for (let j = 0; j < 4; j++) {
                    box(
                        -14 + j * 8,
                        Y - 3,
                        z + 4,
                        1, 1, h - 4,
                        '#c1a17a',
                        '#a58b6d'
                    );
                }
            }

            let zz = z + h - 5 + lift * .5;

            // 01 — ÉLECTRICITÉ

            if (mode === 0) {

                line([
                    [x + 10, y + 10, zz],
                    [X - 10, y + 10, zz],
                    [X - 10, Y - 10, zz]
                ], colors[0], 2.2, true);

                for (let xx = x + 15; xx < X - 8; xx += 28) {

                    line([
                        [xx, y + 10, zz],
                        [xx, Y - 12, zz],
                        [xx, Y - 12, z + 18]
                    ], colors[0], 1.4, true);

                    box(
                        xx - 4, Y - 16, zz - 2,
                        8, 8, 1,
                        '#f3d37b',
                        '#c89a36'
                    );
                }
            }

            // 02 — INCENDIE

            if (mode === 1) {

                line([
                    [x + 8, y + 8, zz],
                    [X - 8, y + 8, zz],
                    [X - 8, Y - 8, zz],
                    [x + 8, Y - 8, zz],
                    [x + 8, y + 8, zz]
                ], colors[1], 2.5, true);

                for (let xx = x + 16; xx < X - 8; xx += 28) {

                    line([
                        [xx, y + 8, zz],
                        [xx, Y - 12, zz],
                        [xx, Y - 12, zz - 4]
                    ], colors[1], 1.6, true);
                }

                line([
                    [X - 15, Y - 15, z + 5],
                    [0, Y - 15, z + 5],
                    [0, -12, z + 5]
                ], '#60966d', 2, true);
            }

            // 03 — SÛRETÉ

            if (mode === 2) {

                for (let xx of [x + 8, X - 8]) {

                    box(
                        xx, front, z + h - 9,
                        5, 5, 4,
                        colors[2]
                    );

                    face([
                        [xx, front, z + h - 7],
                        [xx - 18, front + 22, z + 5],
                        [xx + 18, front + 22, z + 5]
                    ],
                    '#8556a51c',
                    '#b6a4c9',
                    .4);

                    line([
                        [xx, front, z + h - 7],
                        [xx, y + 12, zz],
                        [0, y + 12, zz]
                    ], colors[2], 1.5, true);
                }
            }

            // 05 — RÉSEAUX NUMÉRIQUES

            if (mode === 4) {

                let xx = -19 - core;

                box(
                    xx - 5, -20, z + 5,
                    13, 16, 24,
                    '#65858d',
                    '#42616b'
                );

                for (let j = 0; j < 7; j++) {
                    line([
                        [xx - 3, -3, z + 8 + j * 2.5],
                        [xx + 5, -3, z + 8 + j * 2.5]
                    ], '#a5e3e3', .8);
                }

                line([
                    [xx, 0, z + 18],
                    [xx, 0, zz],
                    [X - 12, 0, zz]
                ], colors[4], 2.5, true);

                for (let q = x + 15; q < X - 8; q += 28) {
                    line([
                        [q, 0, zz],
                        [q, Y - 12, zz],
                        [q, Y - 12, z + 14]
                    ], colors[4], 1.4, true);
                }
            }

            // 06 — SANTÉ

            if (mode === 5) {

                line([
                    [x + 10, -12, zz],
                    [X - 10, -12, zz]
                ], '#75a9b5', 4, true);

                line([
                    [x + 10, 0, zz - 5],
                    [X - 10, 0, zz - 5]
                ], colors[5], 2.5, true);

                for (let q = x + 15; q < X - 8; q += 39) {
                    line([
                        [q, 0, zz - 5],
                        [q, y + 20, zz - 5],
                        [q, y + 20, z + 17]
                    ], colors[5], 1.6, true);
                }
            }

            z += h + 4 + gap;
        }

        // TOITURE ARCHITECTURALE

        z += roof;

        box(
            -85, -55, z,
            206, 108, 4,
            '#e5e0d4',
            '#bfc4bc',
            '#faf8f0'
        );

        // JARDIN SUSPENDU

        box(
            -79, -49, z + 4,
            61, 96, 2,
            '#a9b899',
            '#8fa183'
        );

        for (let j = 0; j < 5; j++) {
            tree(
                -65 + j % 2 * 27,
                -37 + Math.floor(j / 2) * 29,
                z + 6,
                .6
            );
        }

        // 04 — SOLAIRE PHOTOVOLTAÏQUE

        for (let x = -7; x < 105; x += 28) {

            for (let y = -43; y < 39; y += 25) {

                let zz = z + 7 + roof * .3;

                face([
                    [x, y, zz],
                    [x + 24, y, zz],
                    [x + 24, y + 21, zz + 4],
                    [x, y + 21, zz + 4]
                ],
                '#36576b',
                '#7896a4',
                .7);

                for (let j = 1; j < 5; j++) {
                    line([
                        [x + j * 4.8, y, zz],
                        [x + j * 4.8, y + 21, zz + 4]
                    ], '#9ab6c3', .4);
                }

                if (mode === 3) {

                    line([
                        [x + 12, y + 10, zz + 2],
                        [x + 12, y + 10, z + 5],
                        [x + 12, 45, z + 5],
                        [0, 45, z + 5],
                        [0, 45, 8]
                    ], colors[3], 1.5, true);
                }
            }
        }

        // CADRAGE AUTOMATIQUE

        let all = faces
            .flatMap(f => f.v)
            .concat(paths.flatMap(f => f.v))
            .map(v => raw(...v));

        let xs = all.map(q => q[0]);
        let ys = all.map(q => q[1]);

        let l = Math.min(...xs);
        let r = Math.max(...xs);
        let u = Math.min(...ys);
        let b = Math.max(...ys);

        scale = Math.min(
            860 / (r - l),
            460 / (b - u)
        );

        ox = 500 - (l + r) * scale / 2;
        oy = 270 - (u + b) * scale / 2;

        svg.replaceChildren();

        // TRI DES FACES PAR PROFONDEUR

        faces
            .sort((x, y) => x.d - y.d)
            .forEach(f => {

                node('polygon', {
                    points: f.v
                        .map(v => p(v).join(','))
                        .join(' '),

                    fill: f.c,
                    stroke: f.s,
                    'stroke-width': f.w,
                    'stroke-linejoin': 'round'
                });
            });

        // AFFICHAGE DES RÉSEAUX TECHNIQUES

        paths.forEach(f => {

            let d = f.v
                .map((v, i) =>
                    (i ? 'L' : 'M') + p(v).join(' ')
                )
                .join(' ');

            node('path', {
                d,
                fill: 'none',
                stroke: f.c,
                'stroke-width': f.w,
                'stroke-linejoin': 'round',
                'stroke-linecap': 'round'
            });

            if (f.flow && !paused) {

                node('path', {
                    d,
                    fill: 'none',
                    stroke: '#fff',
                    'stroke-width': .8,
                    class: 'network-flow'
                });
            }
        });
    }

    // TRANSITIONS ENTRE LES EXPERTISES

    let pending = null;

    function select(k) {

        if (
            k !== -1 &&
            mode !== -1 &&
            k !== mode &&
            !paused
        ) {
            pending = k;
            target = 0;
            return;
        }

        pending = null;
        mode = k;
        auto = false;
        target = k === -1 ? 0 : 1;

        tabs.querySelectorAll('button')
            .forEach((b, i) => {
                b.setAttribute('aria-pressed', i === k);
            });

        document.querySelector('#explain').textContent =
            k === -1
                ? 'Vue assemblée · maquette architecturale de principe'
                : names[k] + ' · ' + [
                    'Plafonds techniques soulevés',
                    'Ouverture latérale et évacuation',
                    'Façades détachées et surveillance',
                    'Toiture et panneaux déployés',
                    'Noyau technique extrait',
                    'Espaces de soins et distribution'
                ][k];

        if (paused) {
            t = target;
            draw();
        }
    }

    // MENU EXISTANT

    names.forEach((n, k) => {

        let b = document.createElement('button');

        b.className = 'tab';
        b.style.setProperty('--accent', colors[k]);
        b.textContent = n;

        b.onclick = () => {
            select(mode === k ? -1 : k);
        };

        tabs.append(b);
    });

    // RECOMPOSITION

    document.querySelector('#reset').onclick = () => {
        select(-1);
    };

    // PAUSE ET REPRISE

    document.querySelector('#pause-motion').onclick = e => {

        paused = !paused;

        e.currentTarget.textContent =
            paused ? 'Animer' : 'Pause';

        if (!paused) {
            last = performance.now();
            requestAnimationFrame(tick);
        } else {
            draw();
        }
    };

    // MOTEUR D'ANIMATION

    let start = performance.now();

    function tick(now) {

        if (paused) return;

        let dt = Math.min(50, now - last);
        last = now;

        if (auto) {

            let q = ((now - start) / 1000) % 18;

            target =
                q < 3 ? 0 :
                q < 7 ? (q - 3) / 4 :
                q < 13 ? 1 :
                q < 17 ? 1 - (q - 13) / 4 :
                0;
        }

        if (Math.abs(target - t) > .001) {

            t += (target - t) *
                Math.min(1, dt / 420);

            draw();

        } else if (t !== target) {

            t = target;
            draw();
        }

        if (pending !== null && t < .003) {

            let k = pending;

            pending = null;
            mode = -1;

            select(k);
        }

        requestAnimationFrame(tick);
    }

    // ROTATION SOURIS ET TACTILE

    svg.addEventListener('pointerdown', e => {

        drag = e.clientX;
        svg.setPointerCapture(e.pointerId);
    });

    svg.addEventListener('pointermove', e => {

        if (drag !== null) {

            a += (e.clientX - drag) * .008;
            drag = e.clientX;

            draw();
        }
    });

    for (let ev of ['pointerup', 'pointercancel']) {
        svg.addEventListener(ev, () => {
            drag = null;
        });
    }

    // INITIALISATION

    draw();

    if (!paused) {
        requestAnimationFrame(tick);
    }

})();
