"""Generates original cartoon artwork for the Bon Jovi test build.

These are era-*inspired* illustrations drawn from scratch: they don't copy
official album covers, logos or photographs, and the characters are generic
cartoon rockers, not likenesses of real people.

Run: python3 scripts/gen-bonjovi-art.py
"""
import math
import os
import random

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'artists', 'bon-jovi')
INK = '#1a0a24'


def svg(w, h, body, defs=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{defs}</defs>{body}</svg>'


def lin(id_, stops, x2=0, y2=1):
    s = ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return f'<linearGradient id="{id_}" x1="0" y1="0" x2="{x2}" y2="{y2}">{s}</linearGradient>'


def rad(id_, stops, cx=.5, cy=.5, r=.6):
    s = ''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
    return f'<radialGradient id="{id_}" cx="{cx}" cy="{cy}" r="{r}">{s}</radialGradient>'


def stars(rng, n, w, h, col='#fff'):
    return ''.join(f'<circle cx="{rng.random()*w:.0f}" cy="{rng.random()*h:.0f}" r="{rng.random()*2+.5:.1f}" fill="{col}" opacity="{rng.random()*.8+.2:.2f}"/>' for _ in range(n))


def star5(cx, cy, R, fill, stroke=INK, sw=3, rot=-90):
    pts = []
    for i in range(10):
        a = math.radians(rot + i * 36)
        r = R if i % 2 == 0 else R * .45
        pts.append(f'{cx + math.cos(a)*r:.1f},{cy + math.sin(a)*r:.1f}')
    return f'<polygon points="{" ".join(pts)}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/>'


def hair_cloud(cx, cy, r, col, rng, puff=11):
    out = ''
    for k in range(puff):
        a = math.pi * (1.0 + k / (puff - 1))
        rr = r * (0.9 + rng.random() * .3)
        x = cx + math.cos(a) * r * 1.05
        y = cy + math.sin(a) * r * .95 + r * .15
        out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rr*.55:.1f}" fill="{col}" stroke="{INK}" stroke-width="3"/>'
    # long sides falling to shoulders
    out += f'<path d="M{cx-r*1.1},{cy} Q{cx-r*1.35},{cy+r*1.4} {cx-r*.9},{cy+r*1.9} L{cx-r*.45},{cy+r*1.2} Z" fill="{col}" stroke="{INK}" stroke-width="3"/>'
    out += f'<path d="M{cx+r*1.1},{cy} Q{cx+r*1.35},{cy+r*1.4} {cx+r*.9},{cy+r*1.9} L{cx+r*.45},{cy+r*1.2} Z" fill="{col}" stroke="{INK}" stroke-width="3"/>'
    return out


def rocker(x, y, s, hair, jacket, skin, pose, rng, shades=False, flip=False):
    """Cartoon rock musician. (x, y) = feet centre."""
    g = []
    # legs (ripped jeans)
    g.append(f'<path d="M-22,0 L-16,-70 L0,-70 L-4,0 Z" fill="#3a5a9a" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')
    g.append(f'<path d="M22,0 L16,-70 L0,-70 L4,0 Z" fill="#335090" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')
    g.append('<path d="M-14,-34 l8,3 M10,-40 l7,2" stroke="#e8f0ff" stroke-width="3" stroke-linecap="round"/>')
    g.append(f'<ellipse cx="-14" cy="2" rx="14" ry="6" fill="{INK}"/><ellipse cx="14" cy="2" rx="14" ry="6" fill="{INK}"/>')
    # torso + jacket
    g.append(f'<path d="M-30,-70 Q-34,-118 -26,-128 L26,-128 Q34,-118 30,-70 Z" fill="#f4f4f0" stroke="{INK}" stroke-width="3"/>')
    g.append(f'<path d="M-32,-72 Q-38,-120 -24,-130 L-8,-130 L-10,-72 Z" fill="{jacket}" stroke="{INK}" stroke-width="3"/>')
    g.append(f'<path d="M32,-72 Q38,-120 24,-130 L8,-130 L10,-72 Z" fill="{jacket}" stroke="{INK}" stroke-width="3"/>')
    for k in range(4):
        g.append(f'<circle cx="{-18 + (k%2)*4}" cy="{-120 + k*12}" r="2" fill="#ffd23a"/>')
    # neck + head
    g.append(f'<rect x="-8" y="-142" width="16" height="16" fill="{skin}" stroke="{INK}" stroke-width="3"/>')
    g.append(hair_cloud(0, -170, 30, hair, rng))
    g.append(f'<ellipse cx="0" cy="-165" rx="24" ry="27" fill="{skin}" stroke="{INK}" stroke-width="3"/>')
    if shades:
        g.append(f'<path d="M-20,-172 h16 v8 a8,6 0 0 1 -16,0 z M4,-172 h16 v8 a8,6 0 0 1 -16,0 z" fill="{INK}"/><line x1="-4" y1="-170" x2="4" y2="-170" stroke="{INK}" stroke-width="3"/>')
    else:
        g.append(f'<ellipse cx="-9" cy="-167" rx="3.5" ry="4.5" fill="{INK}"/><ellipse cx="9" cy="-167" rx="3.5" ry="4.5" fill="{INK}"/>')
        g.append('<circle cx="-8" cy="-169" r="1.3" fill="#fff"/><circle cx="10" cy="-169" r="1.3" fill="#fff"/>')
    g.append(f'<path d="M-9,-152 Q0,-144 9,-152" fill="#fff" stroke="{INK}" stroke-width="2.5"/>')
    g.append('<ellipse cx="-15" cy="-155" rx="5" ry="3" fill="#ff7a8a" opacity=".5"/><ellipse cx="15" cy="-155" rx="5" ry="3" fill="#ff7a8a" opacity=".5"/>')
    # fringe: puffs along the top of the forehead only
    for k in range(5):
        g.append(f'<circle cx="{-18 + k*9}" cy="{-189 + abs(k-2)*2}" r="10" fill="{hair}" stroke="{INK}" stroke-width="2.5"/>')
    # arms + instrument
    if pose == 'mic':
        g.append(f'<path d="M26,-124 Q60,-150 54,-188" fill="none" stroke="{jacket}" stroke-width="16" stroke-linecap="round"/>')
        g.append(f'<path d="M26,-124 Q60,-150 54,-188" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round" opacity=".0"/>')
        g.append(f'<circle cx="54" cy="-192" r="9" fill="{skin}" stroke="{INK}" stroke-width="3"/>')
        g.append(f'<rect x="49" y="-226" width="10" height="28" rx="4" fill="#c8c8d8" stroke="{INK}" stroke-width="3" transform="rotate(-15 54 -212)"/>')
        g.append(f'<circle cx="50" cy="-230" r="10" fill="#9aa0b8" stroke="{INK}" stroke-width="3"/>')
        g.append(f'<path d="M-26,-124 Q-56,-100 -52,-80" fill="none" stroke="{jacket}" stroke-width="16" stroke-linecap="round"/>')
        g.append(f'<circle cx="-52" cy="-78" r="9" fill="{skin}" stroke="{INK}" stroke-width="3"/>')
    elif pose == 'guitar':
        g.append(f'<g transform="rotate(-28 0 -95)"><rect x="-6" y="-210" width="12" height="110" rx="3" fill="#6a3a20" stroke="{INK}" stroke-width="3"/>'
                 f'<rect x="-10" y="-226" width="20" height="20" rx="4" fill="{INK}"/>'
                 f'<path d="M0,-108 C-42,-112 -46,-70 -30,-60 C-50,-40 -30,-6 0,-10 C30,-6 50,-40 30,-60 C46,-70 42,-112 0,-108 Z" fill="#e8283a" stroke="{INK}" stroke-width="3.5"/>'
                 f'<circle cx="0" cy="-62" r="9" fill="{INK}"/><rect x="-14" y="-38" width="28" height="6" fill="{INK}"/></g>')
        g.append(f'<path d="M-26,-124 Q-50,-110 -30,-92" fill="none" stroke="{jacket}" stroke-width="16" stroke-linecap="round"/>')
        g.append(f'<path d="M26,-124 Q46,-100 22,-78" fill="none" stroke="{jacket}" stroke-width="16" stroke-linecap="round"/>')
        g.append(f'<circle cx="22" cy="-78" r="9" fill="{skin}" stroke="{INK}" stroke-width="3"/>')
    tf = f'translate({x},{y}) scale({-s if flip else s},{s})'
    return f'<g transform="{tf}">{"".join(g)}</g>'


def spot(x, top, w, col, op=.35):
    return f'<polygon points="{x-8},{top} {x+8},{top} {x+w},{top+900} {x-w},{top+900}" fill="{col}" opacity="{op}"/>'


def crowd(rng, w, y, n, cols, scale=1.0):
    out = ''
    for k in range(n):
        x = (k + rng.random() * .6) * w / n
        yy = y + rng.random() * 18 * scale
        c = '#0b0614'
        out += f'<circle cx="{x:.0f}" cy="{yy:.0f}" r="{18*scale:.0f}" fill="{c}"/>'
        if rng.random() < .35:
            up = 60 * scale
            out += f'<path d="M{x:.0f},{yy:.0f} l{rng.uniform(-10,10):.0f},{-up:.0f}" stroke="{c}" stroke-width="{10*scale:.0f}" stroke-linecap="round"/>'
            if rng.random() < .4:
                out += f'<circle cx="{x:.0f}" cy="{yy-up:.0f}" r="{5*scale:.0f}" fill="{rng.choice(cols)}"/>'
    out += f'<rect x="0" y="{y+12*scale:.0f}" width="{w}" height="400" fill="#0b0614"/>'
    return out


# ---------------------------------------------------------------- scenes

def hero():
    rng = random.Random(4)
    w, h = 1200, 520
    defs = lin('sky', [(0, '#0c1a3a'), (1, '#3a0f3a')]) + rad('halo', [(0, '#ffd23a', .9), (.5, '#ff3a6a', .35), (1, '#ff3a6a', 0)], cy=.6)
    b = [f'<rect width="{w}" height="{h}" fill="url(#sky)"/>', stars(rng, 80, w, 260)]
    for x, c in [(200, '#ff3a6a'), (450, '#3fa8ff'), (750, '#ffd23a'), (1000, '#ff2f8a')]:
        b.append(spot(x, -40, 160, c, .25))
    b.append(f'<ellipse cx="600" cy="330" rx="560" ry="230" fill="url(#halo)"/>')
    # stage + truss
    b.append(f'<rect x="0" y="420" width="{w}" height="100" fill="#1a1030" stroke="{INK}" stroke-width="4"/>')
    b.append(f'<rect x="0" y="412" width="{w}" height="14" fill="#ffd23a" stroke="{INK}" stroke-width="3"/>')
    b.append(f'<rect x="40" y="30" width="{w-80}" height="18" fill="#9aa0b8" stroke="{INK}" stroke-width="3"/>')
    for k in range(9):
        x = 80 + k * 130
        b.append(f'<circle cx="{x}" cy="56" r="12" fill="#fff4c8" stroke="{INK}" stroke-width="3"/>')
    # amps
    for x in (60, 1010):
        b.append(f'<rect x="{x}" y="300" width="130" height="114" rx="10" fill="#241a36" stroke="{INK}" stroke-width="4"/>'
                 f'<circle cx="{x+40}" cy="360" r="26" fill="#3a2e55" stroke="{INK}" stroke-width="3"/><circle cx="{x+92}" cy="360" r="26" fill="#3a2e55" stroke="{INK}" stroke-width="3"/>')
    # drum kit
    b.append(f'<ellipse cx="600" cy="392" rx="56" ry="40" fill="#e8283a" stroke="{INK}" stroke-width="4"/><ellipse cx="600" cy="392" rx="34" ry="24" fill="#fff" stroke="{INK}" stroke-width="3"/>')
    b.append(star5(600, 392, 16, '#ffd23a', sw=2))
    b.append(f'<line x1="520" y1="300" x2="540" y2="410" stroke="#9aa0b8" stroke-width="5"/><ellipse cx="520" cy="300" rx="34" ry="8" fill="#ffd23a" stroke="{INK}" stroke-width="3"/>')
    b.append(f'<line x1="690" y1="290" x2="672" y2="410" stroke="#9aa0b8" stroke-width="5"/><ellipse cx="690" cy="290" rx="34" ry="8" fill="#ffd23a" stroke="{INK}" stroke-width="3"/>')
    # band
    b.append(rocker(330, 420, 1.1, '#c98a3a', '#3a6ad6', '#f2c39e', 'guitar', rng, shades=True))
    b.append(rocker(870, 420, 1.1, '#3a2418', '#1a1a24', '#e8b48a', 'guitar', rng, flip=True))
    b.append(rocker(600, 424, 1.3, '#f2d68a', '#2a4a9a', '#ffe0c8', 'mic', rng))
    # confetti
    for _ in range(60):
        x, y = rng.random() * w, rng.random() * 300
        b.append(f'<rect x="{x:.0f}" y="{y:.0f}" width="9" height="5" fill="{rng.choice(["#ffd23a","#ff3a6a","#3fa8ff","#fff"])}" transform="rotate({rng.randint(0,180)} {x:.0f} {y:.0f})"/>')
    return svg(w, h, ''.join(b), defs)


def splash():
    rng = random.Random(9)
    w, h = 800, 1600
    defs = lin('sky', [(0, '#050818'), (.6, '#1a1a5a'), (1, '#5a1040')]) + rad('glow', [(0, '#ffd23a', .8), (.4, '#ff3a6a', .35), (1, '#ff3a6a', 0)], cy=.55)
    b = [f'<rect width="{w}" height="{h}" fill="url(#sky)"/>', stars(rng, 200, w, 800)]
    for x, c in [(80, '#ff3a6a'), (260, '#3fa8ff'), (540, '#ffd23a'), (720, '#ff2f8a')]:
        b.append(spot(x, -60, 220, c, .22))
    b.append(f'<ellipse cx="400" cy="900" rx="520" ry="420" fill="url(#glow)"/>')
    # stadium bowl
    for k in range(6):
        y = 980 + k * 34
        b.append(f'<path d="M-40,{y} Q400,{y-120} 840,{y}" fill="none" stroke="#{["2a2050","241a46","1e163c","181232","120e28","0e0a20"][k]}" stroke-width="34"/>')
        for q in range(26):
            x = q * 32 + (k % 2) * 16
            yy = y - 120 * (1 - ((x - 400) / 440) ** 2) * .5 - 8
            b.append(f'<circle cx="{x}" cy="{yy:.0f}" r="3" fill="{rng.choice(["#ffd23a","#fff","#ff3a6a","#3fa8ff"])}" opacity=".8"/>')
    # stage with star
    b.append(f'<rect x="180" y="960" width="440" height="60" rx="10" fill="#1a1030" stroke="{INK}" stroke-width="4"/>')
    b.append(star5(400, 900, 70, '#ffd23a', sw=5))
    b.append(crowd(rng, w, 1320, 26, ['#ffd23a', '#fff', '#ff3a6a'], 1.6))
    return svg(w, h, ''.join(b), defs)


def logo():
    # Original cartoon wordmark (not the band's trademark logo design).
    w, h = 900, 300
    defs = lin('chrome', [(0, '#ffffff'), (.45, '#c8d4f0'), (.5, '#5a6a9a'), (1, '#e8f0ff')]) + lin('red', [(0, '#ff6a6a'), (1, '#a8101e')])
    b = [
        '<g transform="rotate(-4 450 150)">',
        f'<rect x="60" y="62" width="780" height="176" rx="40" fill="url(#red)" stroke="{INK}" stroke-width="10"/>',
        f'<text x="450" y="196" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-size="150" font-style="italic" letter-spacing="6" fill="url(#chrome)" stroke="{INK}" stroke-width="8" paint-order="stroke">BON JOVI</text>',
        star5(92, 76, 40, '#ffd23a', sw=6), star5(812, 228, 34, '#ffd23a', sw=6),
        '</g>',
    ]
    return svg(w, h, ''.join(b), defs)


# ---------------------------------------------------------------- covers (era-inspired)

def cover(kind):
    rng = random.Random(sum(map(ord, kind)))
    S = 600
    if kind == 'slippery':
        defs = lin('bg', [(0, '#1a0a24'), (1, '#c8186a')])
        b = [f'<rect width="{S}" height="{S}" fill="url(#bg)"/>']
        for _ in range(70):
            x, y = rng.random() * S, rng.random() * S
            b.append(f'<path d="M{x:.0f},{y:.0f} q-6,14 0,18 q6,-4 0,-18" fill="#9ad8ff" opacity="{rng.random()*.6+.3:.2f}"/>')
        b.append(f'<path d="M80,380 Q300,250 520,380 L520,600 L80,600 Z" fill="#0c0412"/>')
        b.append(f'<text x="300" y="250" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="74" fill="#ff8ac8" stroke="{INK}" stroke-width="6" paint-order="stroke" transform="rotate(-6 300 250)">ROCK ON</text>')
        for k in range(6):
            b.append(f'<path d="M{150+k*60},{290} q-5,30 4,60" stroke="#9ad8ff" stroke-width="7" stroke-linecap="round" fill="none"/>')
    elif kind == 'new-jersey':
        defs = lin('bg', [(0, '#0a0f2e'), (1, '#8a1a1a')])
        b = [f'<rect width="{S}" height="{S}" fill="url(#bg)"/>', stars(rng, 50, S, 280)]
        b.append(f'<circle cx="300" cy="300" r="110" fill="#ffd23a" stroke="{INK}" stroke-width="5"/>')
        x = 0
        while x < S:
            ww = rng.randint(40, 80); hh = rng.randint(80, 220)
            b.append(f'<rect x="{x}" y="{460-hh}" width="{ww}" height="{hh}" fill="#120a24" stroke="{INK}" stroke-width="3"/>')
            for q in range(hh // 24):
                b.append(f'<rect x="{x+8}" y="{460-hh+10+q*24}" width="10" height="10" fill="{rng.choice(["#ffd23a","#ff6a6a","#2a2040"])}"/>')
            x += ww
        b.append(f'<rect x="0" y="460" width="{S}" height="140" fill="#3a2010" stroke="{INK}" stroke-width="4"/>')
        for k in range(12):
            b.append(f'<line x1="{k*52}" y1="460" x2="{k*52-30}" y2="600" stroke="{INK}" stroke-width="3"/>')
        b.append('<path d="M420,460 L440,300 L470,300 L490,460" fill="none" stroke="#e8e8f0" stroke-width="6"/>')
        b.append('<circle cx="455" cy="300" r="60" fill="none" stroke="#e8e8f0" stroke-width="6"/>')
    elif kind == 'keep-the-faith':
        defs = lin('bg', [(0, '#2a0808'), (1, '#e0a070')])
        b = [f'<rect width="{S}" height="{S}" fill="url(#bg)"/>']
        for k in range(12):
            a = k * math.pi / 6
            b.append(f'<polygon points="300,300 {300+math.cos(a)*420:.0f},{300+math.sin(a)*420:.0f} {300+math.cos(a+.26)*420:.0f},{300+math.sin(a+.26)*420:.0f}" fill="{["#c8203a","#ffd23a","#3a6ad6"][k%3]}" opacity=".55" stroke="{INK}" stroke-width="3"/>')
        b.append(f'<path d="M300,450 C140,340 180,180 300,250 C420,180 460,340 300,450 Z" fill="#e8283a" stroke="{INK}" stroke-width="7"/>')
        b.append('<ellipse cx="250" cy="270" rx="26" ry="14" fill="#fff" opacity=".6" transform="rotate(-30 250 270)"/>')
        for x, y in [(140, 480), (460, 480), (300, 520)]:
            b.append(f'<g transform="translate({x},{y})">' + ''.join(f'<ellipse cx="0" cy="-12" rx="14" ry="22" fill="#c8203a" stroke="{INK}" stroke-width="3" transform="rotate({a})"/>' for a in range(0, 360, 72)) + f'<circle r="9" fill="#ffd23a" stroke="{INK}" stroke-width="3"/></g>')
    elif kind == 'crush':
        defs = lin('bg', [(0, '#03122e'), (1, '#2a8aff')])
        b = [f'<rect width="{S}" height="{S}" fill="url(#bg)"/>']
        for k in range(8):
            b.append(f'<circle cx="300" cy="300" r="{40+k*42}" fill="none" stroke="#9ad8ff" stroke-width="{10-k}" opacity="{.9-k*.1:.1f}"/>')
        b.append(f'<path d="M300,140 L340,270 L470,270 L365,350 L405,480 L300,400 L195,480 L235,350 L130,270 L260,270 Z" fill="#e6f6ff" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>')
        b.append(f'<text x="300" y="570" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="64" fill="#fff" stroke="{INK}" stroke-width="6" paint-order="stroke">2000</text>')
    else:  # have-a-nice-day
        defs = lin('bg', [(0, '#4a1a6a'), (1, '#ff7a3a')])
        b = [f'<rect width="{S}" height="{S}" fill="url(#bg)"/>']
        for k in range(16):
            a = k * math.pi / 8
            b.append(f'<line x1="300" y1="300" x2="{300+math.cos(a)*290:.0f}" y2="{300+math.sin(a)*290:.0f}" stroke="#ffd23a" stroke-width="14" stroke-linecap="round"/>')
        b.append(f'<circle cx="300" cy="300" r="160" fill="#ffd23a" stroke="{INK}" stroke-width="8"/>')
        # cartoon sun with sunglasses and a grin
        b.append(f'<path d="M200,260 h80 v24 a40,30 0 0 1 -80,0 z M320,260 h80 v24 a40,30 0 0 1 -80,0 z" fill="{INK}"/><rect x="278" y="262" width="44" height="10" fill="{INK}"/>')
        b.append('<path d="M232,268 l20,0" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M352,268 l20,0" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
        b.append(f'<path d="M220,350 Q300,430 380,350" fill="#fff" stroke="{INK}" stroke-width="7"/>')
    return svg(S, S, ''.join(b), defs)


def photo(seed):
    rng = random.Random(seed)
    w, h = 800, 560
    defs = lin('bg', [(0, '#1a0a24' if seed == 1 else '#0c1a3a'), (1, '#c8186a' if seed == 1 else '#e0a070')])
    b = [f'<rect width="{w}" height="{h}" fill="url(#bg)"/>']
    if seed == 1:
        # backstage: mirror bulbs + band hanging out
        b.append(f'<rect x="80" y="60" width="240" height="200" rx="12" fill="#c8d0e8" stroke="{INK}" stroke-width="5"/>')
        for k in range(10):
            b.append(f'<circle cx="{90+k*24}" cy="56" r="9" fill="#fff4c8" stroke="{INK}" stroke-width="2"/>')
        b.append(rocker(260, 520, 1.25, '#c98a3a', '#3a6ad6', '#f2c39e', 'guitar', rng, shades=True))
        b.append(rocker(520, 520, 1.25, '#f2d68a', '#2a4a9a', '#ffe0c8', 'mic', rng))
    else:
        # on the road: tour bus on a desert highway at sunset
        b.append('<circle cx="600" cy="230" r="90" fill="#ffd23a" opacity=".9"/>')
        b.append(f'<path d="M0,380 L800,380 L800,560 L0,560 Z" fill="#3a2a2a"/>')
        b.append('<path d="M400,380 L380,560 M400,380 L420,560" stroke="#ffd23a" stroke-width="6" stroke-dasharray="30 24"/>')
        b.append(f'<rect x="120" y="270" width="380" height="120" rx="20" fill="#e8e8f0" stroke="{INK}" stroke-width="5"/>')
        b.append(f'<rect x="120" y="320" width="380" height="18" fill="#e8283a"/>')
        for k in range(5):
            b.append(f'<rect x="{150+k*62}" y="284" width="44" height="28" rx="4" fill="#3a6ad6" stroke="{INK}" stroke-width="3"/>')
        for x in (190, 430):
            b.append(f'<circle cx="{x}" cy="392" r="26" fill="{INK}"/><circle cx="{x}" cy="392" r="10" fill="#9aa0b8"/>')
        b.append(f'<text x="310" y="374" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="26" fill="{INK}">ON TOUR</text>')
    # polaroid border feel
    b.append(f'<rect x="6" y="6" width="{w-12}" height="{h-12}" fill="none" stroke="#fff" stroke-width="12" opacity=".9"/>')
    return svg(w, h, ''.join(b), defs)


def write(name, data):
    p = os.path.join(OUT, name)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w') as f:
        f.write(data)
    print('wrote', name, len(data) // 1024, 'KB')


write('logo.svg', logo())
write('hero.svg', hero())
write('splash.svg', splash())
for k in ['slippery', 'new-jersey', 'keep-the-faith', 'crush', 'have-a-nice-day']:
    write(f'covers/{k}.svg', cover(k))
write('photos/photo-1.svg', photo(1))
write('photos/photo-2.svg', photo(2))
