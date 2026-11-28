"""Generates original cartoon artwork for the Bon Jovi test build.

Era-*inspired* illustrations drawn from scratch: no official covers, logos or
photographs are copied, and the characters are generic cartoon rockers rather
than likenesses of real people.

Run: python3 scripts/gen-bonjovi-art.py
"""
import math
import os
import random

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'artists', 'bon-jovi')
INK = '#170a22'


# ============================================================ helpers

class Doc:
    """An SVG document with a shared <defs> registry."""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.defs = {}
        self.n = 0

    def _id(self, p):
        self.n += 1
        return f'{p}{self.n}'

    def lin(self, stops, x1=0, y1=0, x2=0, y2=1, key=None):
        k = key or ('lin', tuple(stops), x1, y1, x2, y2)
        if k not in self.defs:
            i = self._id('l')
            s = ''.join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a}"' if a is not None else '') + '/>' for o, c, *rest in stops for a in [rest[0] if rest else None])
            self.defs[k] = (i, f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{s}</linearGradient>')
        return f'url(#{self.defs[k][0]})'

    def rad(self, stops, cx=.5, cy=.5, r=.5, fx=None, fy=None):
        k = ('rad', tuple(stops), cx, cy, r, fx, fy)
        if k not in self.defs:
            i = self._id('r')
            s = ''.join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a}"' if a is not None else '') + '/>' for o, c, *rest in stops for a in [rest[0] if rest else None])
            f = f' fx="{fx}" fy="{fy}"' if fx is not None else ''
            self.defs[k] = (i, f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{r}"{f}>{s}</radialGradient>')
        return f'url(#{self.defs[k][0]})'

    def blur(self, sd):
        k = ('blur', sd)
        if k not in self.defs:
            i = self._id('b')
            self.defs[k] = (i, f'<filter id="{i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="{sd}"/></filter>')
        return f'url(#{self.defs[k][0]})'

    def grain(self, opacity=.18):
        k = ('grain', opacity)
        if k not in self.defs:
            i = self._id('g')
            self.defs[k] = (i, f'<filter id="{i}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 {opacity} 0"/></filter>')
        return f'url(#{self.defs[k][0]})'

    def halftone(self, color, size=10, r=2.2):
        k = ('ht', color, size, r)
        if k not in self.defs:
            i = self._id('h')
            self.defs[k] = (i, f'<pattern id="{i}" width="{size}" height="{size}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="{size/2}" cy="{size/2}" r="{r}" fill="{color}"/></pattern>')
        return f'url(#{self.defs[k][0]})'

    def render(self, body):
        d = ''.join(v[1] for v in self.defs.values())
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" width="{self.w}" height="{self.h}"><defs>{d}</defs>{body}</svg>'


def shade(hex_, amt):
    h = hex_.lstrip('#')
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    if amt >= 0:
        r, g, b = (int(c + (255 - c) * amt) for c in (r, g, b))
    else:
        r, g, b = (int(c * (1 + amt)) for c in (r, g, b))
    return f'#{r:02x}{g:02x}{b:02x}'


def star(cx, cy, R, fill, stroke=INK, sw=3, rot=-90, inner=.45, extra=''):
    p = []
    for i in range(10):
        a = math.radians(rot + i * 36)
        r = R if i % 2 == 0 else R * inner
        p.append(f'{cx + math.cos(a)*r:.1f},{cy + math.sin(a)*r:.1f}')
    return f'<polygon points="{" ".join(p)}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" {extra}/>'


def sparkle(x, y, r, col='#fff', op=1):
    return (f'<path d="M{x},{y-r} Q{x+r*.12},{y-r*.12} {x+r},{y} Q{x+r*.12},{y+r*.12} {x},{y+r} Q{x-r*.12},{y+r*.12} {x-r},{y} Q{x-r*.12},{y-r*.12} {x},{y-r} Z" fill="{col}" opacity="{op}"/>')


def beam(d, x, top, spread, length, col, op=.5, angle=0):
    g = d.lin([(0, col, op), (.6, col, op * .35), (1, col, 0)])
    return (f'<g transform="rotate({angle} {x} {top})"><polygon points="{x-6},{top} {x+6},{top} {x+spread},{top+length} {x-spread},{top+length}" fill="{g}" filter="{d.blur(6)}"/>'
            f'<polygon points="{x-3},{top} {x+3},{top} {x+spread*.35},{top+length*.8} {x-spread*.35},{top+length*.8}" fill="{g}" opacity=".7"/></g>')


def par_light(d, x, y, col, r=13):
    return (f'<circle cx="{x}" cy="{y}" r="{r*2.6}" fill="{col}" opacity=".35" filter="{d.blur(8)}"/>'
            f'<rect x="{x-r}" y="{y-r-8}" width="{r*2}" height="{r*2+4}" rx="5" fill="#2a2238" stroke="{INK}" stroke-width="2.5"/>'
            f'<circle cx="{x}" cy="{y}" r="{r*.8}" fill="{d.rad([(0, "#ffffff"), (.5, shade(col, .5)), (1, col)])}" stroke="{INK}" stroke-width="2"/>')


# ============================================================ character

def guitar(d, body_col, x=0, y=0, rot=-30, scale=1.0):
    bg = d.lin([(0, shade(body_col, .35)), (.5, body_col), (1, shade(body_col, -.45))], 0, 0, 1, 1)
    pg = '#f6f0e8'
    s = [
        # strap
        f'<path d="M-6,-150 C-60,-130 -70,-40 -30,-20" fill="none" stroke="#2a1a12" stroke-width="7"/>',
        # neck
        f'<rect x="-6.5" y="-172" width="13" height="120" rx="3" fill="{d.lin([(0, "#8a5a32"), (1, "#4a2c18")], 0, 0, 1, 0)}" stroke="{INK}" stroke-width="2.5"/>',
        ''.join(f'<line x1="-6" y1="{-160 + k*13}" x2="6" y2="{-160 + k*13}" stroke="#d8c8a8" stroke-width="1.2"/>' for k in range(8)),
        # headstock
        f'<path d="M-9,-170 L-12,-200 Q0,-210 12,-200 L9,-170 Z" fill="{INK}"/>',
        ''.join(f'<circle cx="{-14 if k%2==0 else 14}" cy="{-178 - (k//2)*9}" r="3.2" fill="#d8d8e8" stroke="{INK}" stroke-width="1.5"/>' for k in range(6)),
        # body
        f'<path d="M0,-58 C-34,-64 -50,-40 -38,-22 C-58,-8 -48,34 -10,34 L10,34 C48,34 58,-8 38,-22 C50,-40 34,-64 0,-58 Z" fill="{bg}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>',
        f'<path d="M-30,-30 C-36,-40 -26,-54 -10,-54" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>',
        f'<path d="M-8,-40 C-26,-38 -32,-6 -16,10 L16,10 C26,-4 22,-34 8,-40 Z" fill="{pg}" stroke="{INK}" stroke-width="2"/>',
        f'<rect x="-13" y="-30" width="26" height="8" rx="3" fill="#2a2a34" stroke="#c8c8d8" stroke-width="1.5"/>',
        f'<rect x="-13" y="-12" width="26" height="8" rx="3" fill="#2a2a34" stroke="#c8c8d8" stroke-width="1.5"/>',
        f'<rect x="-15" y="6" width="30" height="7" rx="2" fill="#c8c8d8" stroke="{INK}" stroke-width="1.5"/>',
        ''.join(f'<line x1="{-4.5 + k*1.8:.1f}" y1="-172" x2="{-4.5 + k*1.8:.1f}" y2="9" stroke="#f4f4ff" stroke-width=".7" opacity=".85"/>' for k in range(6)),
        ''.join(f'<circle cx="{24 + (k%2)*7}" cy="{8 + (k//2)*8}" r="3" fill="#ffd23a" stroke="{INK}" stroke-width="1.2"/>' for k in range(4)),
        star(-28, 18, 7, '#ffd23a', sw=1.5),
    ]
    return f'<g transform="translate({x},{y}) rotate({rot}) scale({scale})">{"".join(s)}</g>'


def hair_back(style, col, d):
    hl = shade(col, .35)
    dk = shade(col, -.35)
    g = d.lin([(0, hl), (.45, col), (1, dk)])
    if style == 'mane':
        path = ('M-48,-212 C-80,-212 -86,-170 -70,-140 C-90,-120 -76,-88 -60,-74 C-70,-60 -58,-40 -40,-52 '
                'L40,-52 C58,-40 70,-60 60,-74 C76,-88 90,-120 70,-140 C86,-170 80,-212 48,-212 C30,-246 -30,-246 -48,-212 Z')
    elif style == 'curly':
        lobes = ''.join(f'<circle cx="{math.cos(a)*50:.1f}" cy="{-150 + math.sin(a)*52:.1f}" r="22" fill="{g}" stroke="{INK}" stroke-width="3.5"/>'
                        for a in [math.pi * (0.9 + k * .11) for k in range(12)])
        return lobes + f'<ellipse cx="0" cy="-160" rx="52" ry="58" fill="{g}"/>'
    else:  # shag
        path = ('M-44,-206 C-70,-200 -72,-160 -62,-130 C-72,-110 -60,-92 -48,-90 '
                'L48,-90 C60,-92 72,-110 62,-130 C72,-160 70,-200 44,-206 C26,-236 -26,-236 -44,-206 Z')
    return f'<path d="{path}" fill="{g}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'


def hair_front(style, col):
    hl = shade(col, .45)
    if style == 'curly':
        return ''.join(f'<circle cx="{-26 + k*13}" cy="{-214 + abs(k-2)*4}" r="12" fill="{col}" stroke="{INK}" stroke-width="3"/>' for k in range(5))
    spikes = ('M-40,-178 C-44,-206 -20,-222 0,-220 C22,-222 46,-206 40,-176 '
              'C34,-188 28,-190 22,-184 C18,-196 8,-198 2,-190 C-4,-200 -16,-198 -20,-186 C-26,-194 -34,-192 -40,-178 Z')
    return (f'<path d="{spikes}" transform="translate(0,-15)" fill="{col}" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'
            f'<path d="M-24,-221 C-14,-229 4,-229 16,-223" fill="none" stroke="{hl}" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M-50,-160 C-54,-130 -50,-110 -44,-96 M50,-160 C54,-130 50,-110 44,-96" fill="none" stroke="{hl}" stroke-width="3" stroke-linecap="round" opacity=".7"/>')


def rocker(d, x, y, s, *, hair='#e8c068', style='mane', skin='#f6c9a4', jacket='#3a64c8', tee='#f4f2ee',
           jeans='#33508f', pose='mic', guitar_col='#e8283a', shades=False, bandana=None, mouth='sing', flip=False):
    """Cel-shaded cartoon rock musician. (x, y) = feet centre. ~250 units tall."""
    skin_dk = shade(skin, -.2)
    jk = d.lin([(0, shade(jacket, .25)), (1, shade(jacket, -.3))])
    jn = d.lin([(0, shade(jeans, .2)), (1, shade(jeans, -.35))], 0, 0, 1, 0)
    o = []
    o.append(f'<ellipse cx="0" cy="4" rx="58" ry="12" fill="#000" opacity=".35"/>')
    o.append(hair_back(style, hair, d))
    # boots
    for sx in (-1, 1):
        o.append(f'<path d="M{sx*6},-14 L{sx*6},4 Q{sx*6},10 {sx*14},10 L{sx*34},10 Q{sx*40},10 {sx*38},2 Q{sx*34},-8 {sx*24},-14 Z" fill="#20141e" stroke="{INK}" stroke-width="3"/>')
        o.append(f'<path d="M{sx*12},4 L{sx*34},4" stroke="#6a5a6a" stroke-width="2"/>')
    # legs
    o.append(f'<path d="M-30,-92 L-26,-14 L-4,-14 L-1,-74 L1,-74 L4,-14 L26,-14 L30,-92 Z" fill="{jn}" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>')
    o.append('<path d="M-22,-52 l9,2 M-20,-46 l7,1 M12,-62 l9,2 M14,-56 l7,1" stroke="#eef3ff" stroke-width="2.6" stroke-linecap="round"/>')
    o.append(f'<path d="M1,-74 L4,-14 L26,-14 L30,-92 Z" fill="#000" opacity=".18"/>')
    # belt
    o.append(f'<rect x="-32" y="-98" width="64" height="10" rx="3" fill="#2a1a14" stroke="{INK}" stroke-width="2.5"/>')
    o.append(f'<rect x="-8" y="-100" width="16" height="14" rx="3" fill="{d.lin([(0, "#fff3b0"), (1, "#c88a10")])}" stroke="{INK}" stroke-width="2"/>')
    # torso: tee + open jacket
    o.append(f'<path d="M-34,-96 Q-40,-140 -30,-160 L30,-160 Q40,-140 34,-96 Z" fill="{tee}" stroke="{INK}" stroke-width="3.5"/>')
    o.append(star(0, -126, 12, '#e8283a', sw=2))
    for sx in (-1, 1):
        o.append(f'<path d="M{sx*36},-94 Q{sx*44},-140 {sx*32},-164 L{sx*14},-166 L{sx*20},-140 L{sx*12},-94 Z" fill="{jk}" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>')
        o.append(f'<path d="M{sx*14},-166 L{sx*26},-146 L{sx*20},-140" fill="{shade(jacket, .15)}" stroke="{INK}" stroke-width="2.5"/>')
        o.append(f'<circle cx="{sx*28}" cy="{-118}" r="2.4" fill="#ffd23a" stroke="{INK}" stroke-width="1"/>')
    o.append(f'<path d="M14,-94 L20,-140 L32,-164 Q44,-140 36,-94 Z" fill="#000" opacity=".2"/>')
    o.append('<path d="M-30,-130 l6,0 l-3,8 z M24,-110 l7,-2 l-1,7 z" fill="#ffd23a" opacity=".9"/>')
    # neck & head
    o.append(f'<path d="M-10,-172 L-10,-158 Q0,-152 10,-158 L10,-172 Z" fill="{skin_dk}" stroke="{INK}" stroke-width="3"/>')
    o.append(f'<ellipse cx="-36" cy="-190" rx="7" ry="10" fill="{skin}" stroke="{INK}" stroke-width="3"/><ellipse cx="36" cy="-190" rx="7" ry="10" fill="{skin}" stroke="{INK}" stroke-width="3"/>')
    o.append(f'<circle cx="38" cy="-180" r="3" fill="#ffd23a" stroke="{INK}" stroke-width="1.2"/>')
    o.append(f'<path d="M-36,-196 C-36,-226 -18,-236 0,-236 C18,-236 36,-226 36,-196 C36,-170 20,-164 0,-164 C-20,-164 -36,-170 -36,-196 Z" fill="{skin}" stroke="{INK}" stroke-width="3.5"/>')
    o.append(f'<path d="M14,-232 C30,-226 36,-212 36,-196 C36,-176 24,-166 6,-164 C24,-176 28,-206 14,-232 Z" fill="{skin_dk}" opacity=".6"/>')
    # face
    if shades:
        o.append(f'<path d="M-30,-204 L-4,-204 L-6,-192 Q-10,-184 -20,-184 Q-30,-186 -30,-196 Z M4,-204 L30,-204 L30,-196 Q30,-186 20,-184 Q10,-184 6,-192 Z" fill="{d.lin([(0, "#3a2a5a"), (1, "#0a0612")])}" stroke="{INK}" stroke-width="2.5"/>')
        o.append(f'<line x1="-4" y1="-202" x2="4" y2="-202" stroke="{INK}" stroke-width="3"/>')
        o.append('<path d="M-25,-200 l8,0 M10,-200 l8,0" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>')
    else:
        for sx in (-1, 1):
            o.append(f'<path d="M{sx*24},-212 Q{sx*15},-218 {sx*6},-212" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
            if mouth == 'sing':
                o.append(f'<path d="M{sx*22},-198 Q{sx*14},-205 {sx*6},-198" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
            else:
                o.append(f'<ellipse cx="{sx*14}" cy="-198" rx="5" ry="7" fill="{INK}"/><circle cx="{sx*14+2}" cy="-201" r="2" fill="#fff"/>')
    o.append(f'<path d="M-2,-190 Q2,-184 -2,-180" fill="none" stroke="{skin_dk}" stroke-width="2.5" stroke-linecap="round"/>')
    if mouth == 'sing':
        o.append(f'<path d="M-11,-176 Q0,-180 11,-176 Q10,-160 0,-160 Q-10,-160 -11,-176 Z" fill="#5a0a1e" stroke="{INK}" stroke-width="3"/>')
        o.append('<path d="M-6,-166 Q0,-170 6,-166 Q4,-162 0,-162 Q-4,-162 -6,-166 Z" fill="#ff6a7a"/>')
        o.append('<path d="M-8,-176 L8,-176 L7,-173 L-7,-173 Z" fill="#fff"/>')
    else:
        o.append(f'<path d="M-14,-178 Q0,-166 14,-178 Q12,-170 0,-168 Q-12,-170 -14,-178 Z" fill="#fff" stroke="{INK}" stroke-width="3"/>')
    o.append(f'<ellipse cx="-22" cy="-182" rx="6" ry="3.5" fill="#ff7a8a" opacity=".45"/><ellipse cx="22" cy="-182" rx="6" ry="3.5" fill="#ff7a8a" opacity=".45"/>')
    o.append(hair_front(style, hair))
    if bandana:
        o.append(f'<path d="M-38,-210 Q0,-226 38,-210 L38,-200 Q0,-214 -38,-200 Z" fill="{bandana}" stroke="{INK}" stroke-width="3"/>')
        o.append(f'<path d="M36,-206 l18,-6 l-6,12 l12,6 l-20,2 z" fill="{bandana}" stroke="{INK}" stroke-width="2.5"/>')
        o.append(''.join(f'<circle cx="{-24 + k*12}" cy="{-212 + abs(k-2)*1.5}" r="1.8" fill="#fff"/>' for k in range(5)))

    def arm(path, hand):
        hx, hy = hand
        return (f'<path d="{path}" fill="none" stroke="{INK}" stroke-width="21" stroke-linecap="round"/>'
                f'<path d="{path}" fill="none" stroke="{shade(jacket, .05)}" stroke-width="14" stroke-linecap="round"/>'
                f'<circle cx="{hx}" cy="{hy}" r="10" fill="{skin}" stroke="{INK}" stroke-width="3"/>')

    if pose == 'mic':
        o.append(arm('M28,-150 Q62,-170 58,-214', (58, -218)))
        o.append(f'<g transform="rotate(-12 58 -232)"><rect x="52" y="-262" width="12" height="34" rx="5" fill="{d.lin([(0, "#e8e8f4"), (1, "#7a7a90")], 0, 0, 1, 0)}" stroke="{INK}" stroke-width="2.5"/>'
                 f'<circle cx="58" cy="-268" r="12" fill="{d.rad([(0, "#ffffff"), (.5, "#a8a8c0"), (1, "#4a4a5a")], .35, .35)}" stroke="{INK}" stroke-width="2.5"/></g>')
        o.append(arm('M-28,-150 Q-70,-150 -88,-196', (-90, -200)))
        o.append(f'<path d="M-96,-208 l-4,-10 M-90,-210 l0,-11 M-84,-208 l4,-9" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
    elif pose == 'guitar':
        o.append(guitar(d, guitar_col, 6, -72, -32))
        o.append(arm('M-28,-150 Q-62,-140 -60,-110 Q-58,-96 -40,-96', (-38, -96)))
        o.append(arm('M28,-150 Q44,-120 16,-86', (14, -84)))
    elif pose == 'rockout':
        o.append(guitar(d, guitar_col, 0, -66, -58))
        o.append(arm('M-28,-150 Q-56,-160 -70,-188', (-72, -192)))
        o.append(arm('M28,-150 Q46,-118 22,-84', (20, -82)))
    sx = -s if flip else s
    return f'<g transform="translate({x},{y}) scale({sx},{s})">{"".join(o)}</g>'


# ============================================================ scene pieces

def crowd(d, rng, w, y, n, scale=1.0, lights=True, col='#07030e'):
    o = []
    for k in range(n):
        x = (k + rng.random() * .7) * w / n
        yy = y + rng.random() * 14 * scale
        r = 20 * scale * (0.85 + rng.random() * .3)
        o.append(f'<path d="M{x-r*1.6:.0f},{yy+r*3:.0f} Q{x-r*1.5:.0f},{yy+r*.9:.0f} {x:.0f},{yy+r*.8:.0f} Q{x+r*1.5:.0f},{yy+r*.9:.0f} {x+r*1.6:.0f},{yy+r*3:.0f} Z" fill="{col}"/>')
        o.append(f'<circle cx="{x:.0f}" cy="{yy:.0f}" r="{r:.0f}" fill="{col}"/>')
        if rng.random() < .45:
            side = rng.choice([-1, 1])
            hx = x + side * r * 1.2 + rng.uniform(-6, 6) * scale
            hy = yy - r * 3.2
            o.append(f'<path d="M{x+side*r*.9:.0f},{yy+r:.0f} Q{x+side*r*1.4:.0f},{yy-r:.0f} {hx:.0f},{hy:.0f}" stroke="{col}" stroke-width="{r*.55:.0f}" stroke-linecap="round" fill="none"/>')
            if lights and rng.random() < .5:
                lc = rng.choice(['#fff7d0', '#bfe4ff', '#ffd23a'])
                o.append(f'<circle cx="{hx:.0f}" cy="{hy-4:.0f}" r="{r*.9:.0f}" fill="{lc}" opacity=".35" filter="{d.blur(4)}"/>')
                o.append(f'<rect x="{hx-r*.22:.0f}" y="{hy-r*.55:.0f}" width="{r*.44:.0f}" height="{r*.7:.0f}" rx="2" fill="{lc}"/>')
            elif rng.random() < .5:
                o.append(f'<path d="M{hx-r*.3:.0f},{hy:.0f} l0,{-r*.7:.0f} M{hx+r*.3:.0f},{hy:.0f} l0,{-r*.7:.0f}" stroke="{col}" stroke-width="{r*.22:.0f}" stroke-linecap="round"/>')
    o.append(f'<rect x="0" y="{y + 30*scale:.0f}" width="{w}" height="2000" fill="{col}"/>')
    return ''.join(o)


def amp_stack(d, x, y, w=120, h=150):
    o = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{d.lin([(0, "#3a3048"), (1, "#14101c")])}" stroke="{INK}" stroke-width="4"/>']
    o.append(f'<rect x="{x+8}" y="{y+8}" width="{w-16}" height="18" rx="3" fill="#1a1422" stroke="#8a8098" stroke-width="1.5"/>')
    for k in range(5):
        o.append(f'<circle cx="{x+20+k*(w-40)/4:.0f}" cy="{y+17}" r="3.2" fill="#d8d0e8"/>')
    ht = d.halftone('#2a2236', 6, 1.6)
    o.append(f'<rect x="{x+8}" y="{y+34}" width="{w-16}" height="{h-42}" rx="4" fill="#0e0a14"/><rect x="{x+8}" y="{y+34}" width="{w-16}" height="{h-42}" rx="4" fill="{ht}"/>')
    o.append(f'<rect x="{x+w/2-18:.0f}" y="{y+h-26}" width="36" height="10" rx="2" fill="#d8d0e8" opacity=".8"/>')
    return ''.join(o)


def drum_kit(d, cx, y):
    red = d.lin([(0, '#ff6a6a'), (.5, '#e8283a'), (1, '#8a0a18')], 0, 0, 1, 0)
    gold = d.lin([(0, '#fff3b0'), (.5, '#ffcf3a'), (1, '#b8780a')], 0, 0, 1, 0)
    o = []
    for sx, cy, r in [(-1, y - 140, 48), (1, y - 150, 52)]:
        o.append(f'<line x1="{cx+sx*82}" y1="{cy}" x2="{cx+sx*70}" y2="{y}" stroke="#a8a8c0" stroke-width="5"/>')
        o.append(f'<ellipse cx="{cx+sx*82}" cy="{cy}" rx="{r}" ry="10" fill="{gold}" stroke="{INK}" stroke-width="3"/>')
        o.append(f'<path d="M{cx+sx*82-r*.6},{cy-3} Q{cx+sx*82},{cy-7} {cx+sx*82+r*.6},{cy-3}" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>')
    for tx in (-34, 34):
        o.append(f'<rect x="{cx+tx-26}" y="{y-118}" width="52" height="34" rx="6" fill="{red}" stroke="{INK}" stroke-width="3"/>')
        o.append(f'<ellipse cx="{cx+tx}" cy="{y-118}" rx="26" ry="7" fill="#f4f0ea" stroke="{INK}" stroke-width="2.5"/>')
    o.append(f'<circle cx="{cx}" cy="{y-48}" r="58" fill="{red}" stroke="{INK}" stroke-width="4"/>')
    o.append(f'<circle cx="{cx}" cy="{y-48}" r="44" fill="{d.rad([(0, "#ffffff"), (1, "#e8e0d8")], .4, .35)}" stroke="{INK}" stroke-width="3"/>')
    o.append(star(cx, y - 48, 26, '#e8283a', sw=3))
    o.append(star(cx, y - 48, 12, '#ffd23a', sw=2))
    for k in range(8):
        a = k * math.pi / 4
        o.append(f'<circle cx="{cx + math.cos(a)*51:.1f}" cy="{y - 48 + math.sin(a)*51:.1f}" r="3" fill="#d8d8e8" stroke="{INK}" stroke-width="1"/>')
    return ''.join(o)


def pyro(d, x, y, h, col='#ffb347'):
    g = d.lin([(0, '#fff7c8'), (.4, col), (1, '#ff3a1a', 0)])
    return (f'<ellipse cx="{x}" cy="{y-h*.5}" rx="{h*.32}" ry="{h*.6}" fill="{col}" opacity=".45" filter="{d.blur(14)}"/>'
            f'<path d="M{x},{y} C{x-30},{y-h*.35} {x-18},{y-h*.7} {x},{y-h} C{x+18},{y-h*.7} {x+30},{y-h*.35} {x},{y} Z" fill="{g}"/>'
            f'<path d="M{x},{y} C{x-12},{y-h*.3} {x-6},{y-h*.55} {x},{y-h*.72} C{x+6},{y-h*.55} {x+12},{y-h*.3} {x},{y} Z" fill="#fff9e0"/>'
            f'<rect x="{x-18}" y="{y}" width="36" height="16" rx="3" fill="#2a2238" stroke="{INK}" stroke-width="2.5"/>')


def confetti(rng, w, h, n, cols, d=None, blur_frac=.2):
    o = []
    for _ in range(n):
        x, y = rng.random() * w, rng.random() * h
        c = rng.choice(cols)
        sz = rng.uniform(5, 12)
        f = f' filter="{d.blur(2.5)}"' if d and rng.random() < blur_frac else ''
        o.append(f'<rect x="{x:.0f}" y="{y:.0f}" width="{sz:.0f}" height="{sz*.5:.0f}" fill="{c}" transform="rotate({rng.randint(0,180)} {x:.0f} {y:.0f})"{f}/>')
    return ''.join(o)


def stars_field(rng, w, h, n):
    return ''.join(f'<circle cx="{rng.random()*w:.0f}" cy="{rng.random()*h:.0f}" r="{rng.random()*1.8+.4:.1f}" fill="#fff" opacity="{rng.random()*.7+.2:.2f}"/>' for _ in range(n))


def vignette(d, w, h, strength=.65):
    return f'<rect width="{w}" height="{h}" fill="{d.rad([(0, "#000", 0), (.65, "#000", 0), (1, "#000", strength)], r=.75)}"/>'


def wordmark(d, x, y, size, text='BON JOVI', rot=-4):
    """Original chrome wordmark with a 3D extrusion (not the band's trademark logo)."""
    chrome = d.lin([(0, '#ffffff'), (.42, '#d8e2ff'), (.5, '#5a6a9e'), (.58, '#a8b8e8'), (1, '#ffffff')])
    o = [f'<g transform="translate({x},{y}) rotate({rot})">']
    font = f'font-family="Impact, Haettenschweiler, \'Arial Black\', sans-serif" font-size="{size}" font-style="italic" text-anchor="middle" letter-spacing="{size*.04:.0f}"'
    for k in range(10, 0, -1):
        o.append(f'<text x="{k*1.1:.1f}" y="{k*1.4:.1f}" {font} fill="{shade("#a8101e", -k*.05)}">{text}</text>')
    o.append(f'<text x="0" y="0" {font} fill="none" stroke="{INK}" stroke-width="{size*.12:.0f}" stroke-linejoin="round">{text}</text>')
    o.append(f'<text x="0" y="0" {font} fill="none" stroke="#ffd23a" stroke-width="{size*.05:.0f}" stroke-linejoin="round">{text}</text>')
    o.append(f'<text x="0" y="0" {font} fill="{chrome}">{text}</text>')
    o.append('</g>')
    return ''.join(o)


# ============================================================ assets

def hero():
    rng = random.Random(4)
    W, H = 1200, 560
    d = Doc(W, H)
    o = [f'<rect width="{W}" height="{H}" fill="{d.lin([(0, "#050a1e"), (.55, "#1a1046"), (1, "#3a0a2e")])}"/>', stars_field(rng, W, 200, 60)]
    # distant stadium tiers
    for k in range(4):
        yy = 170 + k * 22
        o.append(f'<path d="M-40,{yy+60} Q600,{yy-50} 1240,{yy+60}" fill="none" stroke="{shade("#22184a", -k*.15)}" stroke-width="22"/>')
        o.append(''.join(f'<circle cx="{q*24 + (k%2)*12}" cy="{yy + 60 - 110*(1-((q*24-600)/640)**2)*.5 - 6:.0f}" r="2" fill="{rng.choice(["#fff7d0","#ffd23a","#bfe4ff"])}" opacity=".7"/>' for q in range(51)))
    # LED wall
    o.append(f'<rect x="300" y="88" width="600" height="210" rx="10" fill="#0a0618" stroke="{INK}" stroke-width="5"/>')
    o.append(f'<rect x="310" y="98" width="580" height="190" rx="6" fill="{d.rad([(0, "#ff3a6a"), (.5, "#6a1a8a"), (1, "#120a3a")], cy=.6)}"/>')
    o.append(f'<rect x="310" y="98" width="580" height="190" rx="6" fill="{d.halftone("#000", 6, 1.4)}" opacity=".5"/>')
    o.append(star(600, 190, 70, '#ffd23a', stroke='#fff7c8', sw=4))
    for k in range(10):
        a = math.radians(k * 36)
        o.append(f'<line x1="{600+math.cos(a)*80:.0f}" y1="{190+math.sin(a)*80:.0f}" x2="{600+math.cos(a)*150:.0f}" y2="{190+math.sin(a)*150:.0f}" stroke="#ffd23a" stroke-width="6" opacity=".6" stroke-linecap="round"/>')
    # truss + par cans + beams
    for x, col, ang in [(120, '#ff3a6a', 18), (300, '#3fa8ff', 8), (480, '#ffd23a', -6), (720, '#ffd23a', 6), (900, '#3fa8ff', -8), (1080, '#ff3a6a', -18)]:
        o.append(beam(d, x, 50, 150, 560, col, .42, ang))
    o.append(f'<rect x="30" y="34" width="{W-60}" height="20" fill="{d.lin([(0, "#d8d8e8"), (1, "#6a6a80")])}" stroke="{INK}" stroke-width="3"/>')
    o.append(''.join(f'<path d="M{40+k*28},36 l14,16 l14,-16" fill="none" stroke="#4a4a5a" stroke-width="2"/>' for k in range(40)))
    for x, col in [(120, '#ff3a6a'), (300, '#3fa8ff'), (480, '#ffd23a'), (720, '#ffd23a'), (900, '#3fa8ff'), (1080, '#ff3a6a')]:
        o.append(par_light(d, x, 66, col))
    # haze
    o.append(f'<ellipse cx="600" cy="400" rx="620" ry="120" fill="#c8a8ff" opacity=".18" filter="{d.blur(30)}"/>')
    # stage floor
    o.append(f'<polygon points="0,440 {W},440 {W},{H} 0,{H}" fill="{d.lin([(0, "#2a1a46"), (1, "#0a0614")])}"/>')
    o.append(f'<rect x="0" y="430" width="{W}" height="14" fill="#ffd23a" stroke="{INK}" stroke-width="3"/>')
    o.append(''.join(f'<rect x="{k*60+14}" y="434" width="30" height="5" rx="2" fill="#fff7c8"/>' for k in range(20)))
    o.append(f'<ellipse cx="600" cy="470" rx="360" ry="22" fill="#ff6aa8" opacity=".25" filter="{d.blur(10)}"/>')
    # gear
    o.append(amp_stack(d, 50, 286))
    o.append(amp_stack(d, 1030, 286))
    o.append(pyro(d, 200, 430, 170))
    o.append(pyro(d, 1000, 430, 170))
    o.append(drum_kit(d, 600, 432))
    # band
    o.append(rocker(d, 360, 440, 1.0, hair='#c98a3a', style='shag', jacket='#1c1c26', jeans='#2a3a6a', pose='rockout', guitar_col='#ffd23a', shades=True, skin='#f2c39e'))
    o.append(rocker(d, 845, 440, 1.0, hair='#3a2418', style='curly', jacket='#7a1a2a', pose='guitar', guitar_col='#2a6ad6', skin='#e2a878', mouth='grin', flip=True, bandana='#e8283a'))
    o.append(rocker(d, 600, 448, 1.18, hair='#f2d07a', style='mane', jacket='#3a64c8', pose='mic', skin='#ffd8b8'))
    # monitors
    for x in (470, 730):
        o.append(f'<polygon points="{x-50},{H-60} {x+50},{H-60} {x+40},{H-100} {x-40},{H-100}" fill="#1a1426" stroke="{INK}" stroke-width="3"/>')
    o.append(crowd(d, rng, W, H - 40, 30, 1.1))
    o.append(confetti(rng, W, 420, 90, ['#ffd23a', '#ff3a6a', '#3fa8ff', '#ffffff'], d))
    o.append(''.join(sparkle(rng.random() * W, rng.random() * 380, rng.uniform(5, 12), '#fff', .9) for _ in range(14)))
    o.append(vignette(d, W, H, .55))
    return d.render(''.join(o))


def splash():
    rng = random.Random(9)
    W, H = 800, 1600
    d = Doc(W, H)
    o = [f'<rect width="{W}" height="{H}" fill="{d.lin([(0, "#03061a"), (.5, "#1a1050"), (1, "#4a0a30")])}"/>', stars_field(rng, W, 700, 160)]
    for x, col, ang in [(100, '#ff3a6a', 14), (260, '#3fa8ff', 6), (400, '#ffffff', 0), (540, '#ffd23a', -6), (700, '#ff3a6a', -14)]:
        o.append(beam(d, x, -40, 260, 1500, col, .3 if col != '#ffffff' else .16, ang))
    # stadium bowl
    for k in range(7):
        y = 1000 + k * 30
        o.append(f'<path d="M-60,{y} Q400,{y-150} 860,{y}" fill="none" stroke="{shade("#2a2058", -k*.1)}" stroke-width="30"/>')
        o.append(''.join(f'<circle cx="{q*26 + (k%2)*13}" cy="{y - 150*(1-((q*26-400)/460)**2)*.5 - 4:.0f}" r="2.6" fill="{rng.choice(["#ffd23a","#fff7d0","#ff6a8a","#bfe4ff"])}" opacity=".85"/>' for q in range(33)))
    # big star stage glow
    o.append(f'<ellipse cx="400" cy="980" rx="420" ry="240" fill="#ff3a6a" opacity=".3" filter="{d.blur(40)}"/>')
    o.append(star(400, 930, 120, d.lin([(0, '#fff7c8'), (.5, '#ffd23a'), (1, '#e08a00')]), sw=6))
    o.append(star(400, 930, 120, 'none', stroke='#fff7c8', sw=2, extra='opacity=".6"'))
    o.append(''.join(sparkle(400 + math.cos(a) * 200, 930 + math.sin(a) * 140, 12, '#fff', .9) for a in [k * math.pi / 3 for k in range(6)]))
    # singer silhouette, back-lit, at the front of the stage
    o.append(f'<g opacity=".95">{rocker(d, 400, 1330, 1.6, hair="#1a0f24", style="mane", jacket="#120a1c", tee="#120a1c", jeans="#120a1c", skin="#1a0f24", pose="mic", guitar_col="#120a1c", mouth="grin")}</g>')
    o.append(crowd(d, rng, W, 1400, 18, 1.8))
    o.append(confetti(rng, W, 1100, 120, ['#ffd23a', '#ff3a6a', '#3fa8ff', '#ffffff'], d, .3))
    o.append(vignette(d, W, H, .5))
    return d.render(''.join(o))


def logo():
    d = Doc(1000, 320)
    o = [wordmark(d, 500, 214, 170)]
    o.append(star(108, 92, 40, d.lin([(0, '#fff7c8'), (1, '#e0a010')]), sw=6))
    o.append(star(902, 236, 32, d.lin([(0, '#fff7c8'), (1, '#e0a010')]), sw=6))
    o.append(sparkle(840, 70, 22, '#fff'))
    o.append(sparkle(170, 250, 14, '#fff'))
    return d.render(''.join(o))


def frame_cover(d, body, title, sub='BON JOVI', title_col='#fff', title_y=548, title_size=58, sub_col='#ffd23a'):
    S = 600
    font = "font-family=\"Impact, Haettenschweiler, 'Arial Black', sans-serif\""
    return (body
            + f'<rect width="{S}" height="{S}" filter="{d.grain(.16)}"/>'
            + vignette(d, S, S, .5)
            + f'<rect x="150" y="20" width="300" height="52" rx="10" fill="#0a0612" opacity=".72"/>'
            + f'<text x="300" y="58" text-anchor="middle" {font} font-size="34" letter-spacing="10" fill="{sub_col}" stroke="{INK}" stroke-width="5" paint-order="stroke">{sub}</text>'
            + f'<text x="300" y="{title_y}" text-anchor="middle" {font} font-size="{title_size}" letter-spacing="2" fill="{title_col}" stroke="{INK}" stroke-width="8" paint-order="stroke">{title}</text>')


def cover(kind):
    rng = random.Random(sum(map(ord, kind)))
    S = 600
    d = Doc(S, S)
    o = []
    if kind == 'slippery':
        o.append(f'<rect width="{S}" height="{S}" fill="{d.lin([(0, "#12061e"), (.6, "#5a0a3a"), (1, "#c8186a")])}"/>')
        o.append(f'<rect y="380" width="{S}" height="220" fill="{d.lin([(0, "#1a0a24"), (1, "#3a0a2e")])}"/>')
        # neon reflections in the wet street
        for k, col in enumerate(['#ff3a8a', '#3fd8ff', '#ffd23a']):
            o.append(f'<rect x="{90 + k*170}" y="400" width="40" height="190" fill="{col}" opacity=".35" filter="{d.blur(8)}"/>')
        # warning sign
        o.append(f'<line x1="300" y1="300" x2="300" y2="470" stroke="#a8a8b8" stroke-width="16"/><line x1="296" y1="300" x2="296" y2="470" stroke="#fff" stroke-width="3" opacity=".6"/>')
        o.append(f'<rect x="185" y="105" width="230" height="230" rx="24" fill="{d.lin([(0, "#fff36a"), (1, "#f0a800")])}" stroke="{INK}" stroke-width="10" transform="rotate(45 300 220)"/>')
        o.append(f'<rect x="200" y="120" width="200" height="200" rx="18" fill="none" stroke="{INK}" stroke-width="5" transform="rotate(45 300 220)"/>')
        # skidding guitar icon on the sign
        o.append(f'<g transform="translate(300 220) rotate(-24) scale(.62)">' + guitar(d, '#170a22', 0, 60, 0) + '</g>')
        o.append(''.join(f'<path d="M{230 + k*30},{290 + (k%2)*6} q-14,10 -8,22" stroke="{INK}" stroke-width="7" fill="none" stroke-linecap="round"/>' for k in range(5)))
        for _ in range(110):
            x, y = rng.random() * S, rng.random() * 400
            o.append(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x-6:.0f}" y2="{y+24:.0f}" stroke="#bfe8ff" stroke-width="2" opacity="{rng.random()*.5+.3:.2f}"/>')
        for _ in range(14):
            x, y = rng.random() * S, 420 + rng.random() * 160
            o.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(10,28):.0f}" ry="4" fill="none" stroke="#bfe8ff" stroke-width="2" opacity=".45"/>')
        body = ''.join(o)
        return d.render(frame_cover(d, body, 'SLIPPERY WHEN WET', title_size=48))
    if kind == 'new-jersey':
        o.append(f'<rect width="{S}" height="{S}" fill="{d.lin([(0, "#1a0a3a"), (.5, "#c8304a"), (.75, "#ffb347"), (1, "#ffe08a")])}"/>')
        o.append(f'<circle cx="300" cy="330" r="130" fill="{d.lin([(0, "#fff7c8"), (1, "#ff9a3a")])}"/>')
        o.append(''.join(f'<rect x="170" y="{300 + k*16}" width="260" height="{4 + k}" fill="#c8304a" opacity=".8"/>' for k in range(8)))
        # ferris wheel
        o.append(f'<g transform="translate(430 280)"><circle r="120" fill="none" stroke="{INK}" stroke-width="8"/><circle r="120" fill="none" stroke="#fff" stroke-width="3"/>'
                 + ''.join(f'<line x1="0" y1="0" x2="{math.cos(a)*120:.0f}" y2="{math.sin(a)*120:.0f}" stroke="{INK}" stroke-width="3"/><rect x="{math.cos(a)*120-11:.0f}" y="{math.sin(a)*120-4:.0f}" width="22" height="18" rx="5" fill="{["#e8283a","#ffd23a","#3fa8ff"][k%3]}" stroke="{INK}" stroke-width="2.5"/>'
                           for k, a in enumerate([j * math.pi / 6 for j in range(12)]))
                 + f'<circle r="14" fill="#ffd23a" stroke="{INK}" stroke-width="4"/><path d="M0,0 L-60,160 M0,0 L60,160" stroke="{INK}" stroke-width="9"/></g>')
        # roller coaster
        o.append(f'<path d="M0,420 C60,300 120,300 170,380 S260,360 290,420" fill="none" stroke="{INK}" stroke-width="9"/>'
                 + ''.join(f'<line x1="{x}" y1="{360 + abs(x-110)*.2:.0f}" x2="{x}" y2="440" stroke="{INK}" stroke-width="4"/>' for x in range(20, 290, 30)))
        # boardwalk
        o.append(f'<polygon points="0,440 {S},440 {S},{S} 0,{S}" fill="{d.lin([(0, "#8a5a32"), (1, "#3a2414")])}"/>')
        o.append(''.join(f'<line x1="{x}" y1="440" x2="{(x-300)*1.8+300:.0f}" y2="{S}" stroke="{INK}" stroke-width="3" opacity=".6"/>' for x in range(0, S + 1, 40)))
        # licence-plate title
        o.append(f'<rect x="90" y="470" width="420" height="104" rx="16" fill="{d.lin([(0, "#fff7c8"), (1, "#f0d070")])}" stroke="{INK}" stroke-width="7"/>')
        o.append(f'<rect x="102" y="482" width="396" height="80" rx="10" fill="none" stroke="#1a3a8a" stroke-width="3"/>')
        o.append(f'<text x="300" y="502" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="14" letter-spacing="6" fill="#1a3a8a">GARDEN STATE</text>')
        body = ''.join(o)
        return d.render(frame_cover(d, body, 'NEW JERSEY', title_col='#1a3a8a', title_y=556, title_size=56))
    if kind == 'keep-the-faith':
        o.append(f'<rect width="{S}" height="{S}" fill="#1a0606"/>')
        # stained-glass window
        cols = ['#c8203a', '#ffd23a', '#2a5ad6', '#3aa86a', '#e86a2a', '#8a2ab8']
        for ring in range(4):
            n = 8 + ring * 4
            r0, r1 = 40 + ring * 70, 110 + ring * 70
            for k in range(n):
                a0, a1 = k * 2 * math.pi / n, (k + 1) * 2 * math.pi / n
                pts = [(300 + math.cos(a) * r, 290 + math.sin(a) * r) for a, r in [(a0, r0), (a1, r0), (a1, r1), (a0, r1)]]
                o.append(f'<polygon points="{" ".join(f"{x:.0f},{y:.0f}" for x, y in pts)}" fill="{cols[(k + ring) % len(cols)]}" opacity=".85" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>')
        o.append(f'<circle cx="300" cy="290" r="320" fill="{d.rad([(0, "#fff7c8", .45), (.6, "#fff7c8", 0)])}"/>')
        # heart with wings
        for sx in (-1, 1):
            o.append(f'<g transform="translate(300 300) scale({sx} 1)">' + ''.join(
                f'<path d="M40,{-20 + k*22} C{110 + k*10},{-70 + k*18} {170 - k*14},{-40 + k*26} {150 - k*18},{-6 + k*28} C{110 - k*10},{-10 + k*24} {70},{-4 + k*22} 40,{-6 + k*22} Z" fill="{["#ffffff","#f4ecdc","#e8dcc4"][k]}" stroke="{INK}" stroke-width="4"/>' for k in range(3)) + '</g>')
        o.append(f'<path d="M300,420 C170,330 190,190 300,252 C410,190 430,330 300,420 Z" fill="{d.rad([(0, "#ff8a9a"), (.5, "#e8283a"), (1, "#8a0a1e")], .4, .35)}" stroke="{INK}" stroke-width="9"/>')
        o.append('<ellipse cx="250" cy="262" rx="30" ry="15" fill="#fff" opacity=".6" transform="rotate(-30 250 262)"/>')
        # banner
        o.append(f'<path d="M40,470 L560,470 L540,500 L560,530 L40,530 L60,500 Z" fill="{d.lin([(0, "#f4ecdc"), (1, "#c8b890")])}" stroke="{INK}" stroke-width="6"/>')
        for x, y in [(80, 410), (520, 410)]:
            o.append(f'<g transform="translate({x},{y})">' + ''.join(f'<ellipse cx="0" cy="-14" rx="15" ry="24" fill="#c8203a" stroke="{INK}" stroke-width="3" transform="rotate({a})"/>' for a in range(0, 360, 60)) + f'<circle r="11" fill="#8a0a1e" stroke="{INK}" stroke-width="3"/></g>')
        body = ''.join(o)
        return d.render(frame_cover(d, body, 'KEEP THE FAITH', title_col='#8a0a1e', title_y=516, title_size=48))
    if kind == 'crush':
        o.append(f'<rect width="{S}" height="{S}" fill="{d.lin([(0, "#02061a"), (.55, "#2a0a5a"), (.62, "#ff3a8a"), (1, "#1a0a3a")])}"/>')
        o.append(f'<circle cx="300" cy="300" r="150" fill="{d.lin([(0, "#fff36a"), (.5, "#ff7a3a"), (1, "#ff2a8a")])}"/>')
        o.append(''.join(f'<rect x="140" y="{300 + k*20}" width="320" height="{3 + k*1.6:.0f}" fill="#2a0a5a"/>' for k in range(8)))
        # synth grid
        o.append(f'<polygon points="0,360 {S},360 {S},{S} 0,{S}" fill="#0a0420"/>')
        for k in range(12):
            y = 360 + (k ** 1.8) * 2.2
            o.append(f'<line x1="0" y1="{y:.0f}" x2="{S}" y2="{y:.0f}" stroke="#ff3aa8" stroke-width="{1 + k*.25:.1f}" opacity=".85"/>')
        for k in range(-12, 13):
            o.append(f'<line x1="300" y1="360" x2="{300 + k*90}" y2="{S}" stroke="#3fd8ff" stroke-width="2" opacity=".7"/>')
        o.append(f'<line x1="0" y1="360" x2="{S}" y2="360" stroke="#fff" stroke-width="3"/>')
        # chrome star
        chrome = d.lin([(0, '#ffffff'), (.45, '#c8d8ff'), (.5, '#4a5a9a'), (.6, '#a8c0f0'), (1, '#ffffff')])
        o.append(star(300, 250, 140, '#000', stroke='none', sw=0, extra=f'opacity=".4" filter="{d.blur(10)}" transform="translate(10 14)"'))
        o.append(star(300, 250, 140, chrome, sw=9, inner=.42))
        o.append(sparkle(380, 170, 26, '#fff'))
        o.append(sparkle(230, 330, 14, '#fff'))
        body = ''.join(o)
        return d.render(frame_cover(d, body, 'CRUSH', title_col=chrome, title_y=560, title_size=92))
    # have-a-nice-day
    o.append(f'<rect width="{S}" height="{S}" fill="{d.lin([(0, "#2a6ad6"), (.55, "#7ac8ff"), (.56, "#e8a050"), (1, "#a85a2a")])}"/>')
    o.append(f'<path d="M0,340 L90,250 L160,320 L250,220 L340,330 L430,240 L520,320 L600,270 L600,340 Z" fill="#c86a3a" stroke="{INK}" stroke-width="4"/>')
    o.append(f'<polygon points="250,{S} 350,{S} 306,336 294,336" fill="#3a3040"/>')
    o.append(''.join(f'<rect x="{298 - k*.6:.0f}" y="{350 + k*28}" width="{4 + k*1.2:.0f}" height="{10 + k*2}" fill="#ffd23a"/>' for k in range(9)))
    # sun mascot
    o.append(f'<g transform="translate(300 220)">'
             + ''.join(f'<path d="M0,-150 L18,-112 L-18,-112 Z" fill="#ffb31a" stroke="{INK}" stroke-width="4" transform="rotate({k*30})"/>' for k in range(12))
             + f'<circle r="110" fill="{d.rad([(0, "#fff6a0"), (.6, "#ffd23a"), (1, "#f0a000")], .4, .35)}" stroke="{INK}" stroke-width="8"/>'
             + f'<path d="M-82,-34 L-10,-34 L-14,-4 Q-24,16 -50,14 Q-80,10 -82,-14 Z M10,-34 L82,-34 L82,-14 Q80,10 50,14 Q24,16 14,-4 Z" fill="{d.lin([(0, "#3a2a6a"), (1, "#0a0612")])}" stroke="{INK}" stroke-width="5"/>'
             + f'<rect x="-12" y="-34" width="24" height="9" fill="{INK}"/>'
             + '<path d="M-66,-24 l24,0 M24,-24 l24,0" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>'
             + f'<path d="M-62,34 Q0,96 62,34 Q52,58 0,62 Q-52,58 -62,34 Z" fill="#fff" stroke="{INK}" stroke-width="6"/>'
             + '<ellipse cx="-64" cy="32" rx="14" ry="8" fill="#ff7a5a" opacity=".5"/><ellipse cx="64" cy="32" rx="14" ry="8" fill="#ff7a5a" opacity=".5"/>'
             + '</g>')
    # sticker-style badge
    o.append(f'<circle cx="500" cy="120" r="54" fill="#e8283a" stroke="{INK}" stroke-width="6"/>')
    o.append(f'<text x="500" y="112" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="18" fill="#fff">STILL</text><text x="500" y="138" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="18" fill="#fff">ROCKIN\'</text>')
    body = ''.join(o)
    return d.render(frame_cover(d, body, 'HAVE A NICE DAY', title_col='#ffd23a', title_y=556, title_size=56))


def photo(kind):
    rng = random.Random(7 if kind == 1 else 11)
    W, H = 800, 560
    d = Doc(W, H)
    o = []
    if kind == 1:
        # backstage dressing room
        o.append(f'<rect width="{W}" height="{H}" fill="{d.lin([(0, "#3a1a4a"), (1, "#1a0a24")])}"/>')
        o.append(''.join(f'<rect x="{k*40}" y="0" width="20" height="380" fill="#4a2058" opacity=".5"/>' for k in range(20)))
        o.append(f'<rect y="380" width="{W}" height="180" fill="{d.lin([(0, "#5a3a2a"), (1, "#2a1a10")])}"/>')
        # mirror with bulbs
        o.append(f'<rect x="440" y="50" width="300" height="230" rx="10" fill="#2a1a24" stroke="{INK}" stroke-width="5"/>')
        o.append(f'<rect x="462" y="72" width="256" height="186" rx="6" fill="{d.lin([(0, "#dce4f8"), (1, "#8a92b8")], 0, 0, 1, 1)}"/>')
        o.append('<path d="M480,90 L560,90 L500,240 L470,240 Z" fill="#fff" opacity=".25"/>')
        for k in range(8):
            for cx, cy in [(456 + k*37, 46), (456 + k*37, 284)]:
                o.append(f'<circle cx="{cx}" cy="{cy}" r="20" fill="#fff4c8" opacity=".4" filter="{d.blur(5)}"/><circle cx="{cx}" cy="{cy}" r="9" fill="#fff7d8" stroke="{INK}" stroke-width="2"/>')
        # posters on wall
        o.append(f'<rect x="60" y="60" width="130" height="180" rx="4" fill="#e8283a" stroke="{INK}" stroke-width="4" transform="rotate(-5 125 150)"/>' + star(122, 140, 36, '#ffd23a', sw=3))
        o.append(f'<rect x="220" y="80" width="110" height="140" rx="4" fill="#2a5ad6" stroke="{INK}" stroke-width="4" transform="rotate(4 275 150)"/>')
        o.append(f'<circle cx="275" cy="150" r="40" fill="#170a22" stroke="#ffd23a" stroke-width="4"/><circle cx="275" cy="150" r="12" fill="#ffd23a"/>')
        # sofa
        o.append(f'<rect x="60" y="360" width="440" height="120" rx="30" fill="{d.lin([(0, "#ff5a8a"), (1, "#a8104a")])}" stroke="{INK}" stroke-width="5"/>')
        o.append(f'<rect x="80" y="420" width="400" height="60" rx="20" fill="#ff7aa0" stroke="{INK}" stroke-width="4"/>')
        o.append(rocker(d, 200, 470, 1.05, hair='#c98a3a', style='shag', jacket='#1c1c26', pose='guitar', guitar_col='#ffd23a', shades=True, mouth='grin'))
        o.append(rocker(d, 400, 476, 1.1, hair='#f2d07a', style='mane', jacket='#3a64c8', pose='rockout', guitar_col='#e8283a', mouth='grin'))
        o.append(rocker(d, 640, 520, 1.15, hair='#3a2418', style='curly', jacket='#7a1a2a', pose='mic', mouth='grin', bandana='#e8283a', flip=True))
    else:
        # tour bus on the highway at sunset
        o.append(f'<rect width="{W}" height="{H}" fill="{d.lin([(0, "#2a1a5a"), (.45, "#e8506a"), (.62, "#ffb347"), (1, "#ffe08a")])}"/>')
        o.append(f'<circle cx="560" cy="290" r="110" fill="{d.lin([(0, "#fff7c8"), (1, "#ff8a3a")])}"/>')
        o.append(''.join(f'<rect x="440" y="{280 + k*14}" width="240" height="{3 + k*1.2:.0f}" fill="#e8506a" opacity=".8"/>' for k in range(7)))
        o.append(f'<path d="M0,360 L120,260 L200,320 L320,230 L430,330 L560,250 L680,320 L800,270 L800,380 L0,380 Z" fill="#8a3a5a" stroke="{INK}" stroke-width="4"/>')
        o.append(f'<path d="M0,380 L120,330 L240,370 L380,320 L520,370 L660,330 L800,360 L800,400 L0,400 Z" fill="#5a2a4a"/>')
        o.append(f'<polygon points="0,400 {W},400 {W},{H} 0,{H}" fill="#c87a4a"/>')
        o.append(f'<polygon points="330,400 470,400 {W},{H} 0,{H}" fill="#3a3040"/>')
        o.append(''.join(f'<polygon points="{398 - k*3:.0f},{410 + k*k*2.2:.0f} {402 + k*3:.0f},{410 + k*k*2.2:.0f} {404 + k*4:.0f},{422 + k*k*2.6:.0f} {396 - k*4:.0f},{422 + k*k*2.6:.0f}" fill="#ffd23a"/>' for k in range(9)))
        # cacti
        for x, s in [(80, 1.2), (720, 1)]:
            o.append(f'<g transform="translate({x} 430) scale({s})"><path d="M-8,0 L-8,-90 Q0,-100 8,-90 L8,0 Z M-8,-50 L-30,-50 L-30,-74 M8,-36 L28,-36 L28,-66" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>'
                     f'<path d="M-8,0 L-8,-90 Q0,-100 8,-90 L8,0 Z M-8,-50 L-30,-50 L-30,-74 M8,-36 L28,-36 L28,-66" fill="none" stroke="#3aa86a" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>')
        # bus
        body = d.lin([(0, '#ffffff'), (1, '#c8c8d8')])
        o.append(f'<g transform="translate(160 300)">'
                 f'<ellipse cx="240" cy="170" rx="260" ry="18" fill="#000" opacity=".3"/>'
                 f'<path d="M0,40 Q0,10 30,10 L440,10 Q480,10 490,50 L500,150 L0,150 Z" fill="{body}" stroke="{INK}" stroke-width="6"/>'
                 f'<rect x="0" y="96" width="500" height="22" fill="#e8283a" stroke="{INK}" stroke-width="3"/>'
                 f'<rect x="0" y="118" width="500" height="10" fill="#2a5ad6"/>'
                 + ''.join(f'<rect x="{24 + k*76}" y="30" width="62" height="46" rx="8" fill="{d.lin([(0, "#7ac8ff"), (1, "#2a5ad6")], 0, 0, 1, 1)}" stroke="{INK}" stroke-width="4"/><path d="M{32 + k*76},38 l20,0 l-14,30" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/>' for k in range(5))
                 + f'<path d="M420,26 L470,26 Q484,28 488,60 L488,80 L420,80 Z" fill="{d.lin([(0, "#7ac8ff"), (1, "#2a5ad6")])}" stroke="{INK}" stroke-width="4"/>'
                 + f'<circle cx="494" cy="134" r="8" fill="#fff7c8" stroke="{INK}" stroke-width="3"/>'
                 + ''.join(f'<circle cx="{x}" cy="152" r="34" fill="{INK}"/><circle cx="{x}" cy="152" r="16" fill="#c8c8d8" stroke="{INK}" stroke-width="3"/>' for x in (100, 400))
                 + star(250, 108, 18, '#ffd23a', sw=3)
                 + f'<text x="230" y="-14" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-size="30" fill="#ffd23a" stroke="{INK}" stroke-width="5" paint-order="stroke">WORLD TOUR</text>'
                 + '</g>')
        o.append(''.join(f'<circle cx="{120 - k*26}" cy="{420 - k*8}" r="{14 + k*6}" fill="#e8d0b0" opacity="{.5 - k*.08:.2f}"/>' for k in range(5)))
    o.append(f'<rect width="{W}" height="{H}" filter="{d.grain(.12)}"/>')
    o.append(vignette(d, W, H, .4))
    o.append(f'<rect x="8" y="8" width="{W-16}" height="{H-16}" fill="none" stroke="#fffaf0" stroke-width="16"/>')
    return d.render(''.join(o))


def write(name, data):
    p = os.path.join(OUT, name)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w') as f:
        f.write(data)
    print('wrote', name, f'{len(data)//1024} KB')


if __name__ == '__main__':
    write('logo.svg', logo())
    write('hero.svg', hero())
    write('splash.svg', splash())
    for k in ['slippery', 'new-jersey', 'keep-the-faith', 'crush', 'have-a-nice-day']:
        write(f'covers/{k}.svg', cover(k))
    write('photos/photo-1.svg', photo(1))
    write('photos/photo-2.svg', photo(2))
