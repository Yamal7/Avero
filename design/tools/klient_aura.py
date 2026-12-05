# Aplikacja klienta w stylu „Avero Klient” (5 gru 2026, DECISIONS 2026-12-05):
# czarne tło, biało-czarny interfejs, kolor marki firmy w 1–2 miejscach, Geist do dużych napisów,
# przyciski-pigułki, dom klienta jako prosty rysunek izometryczny, asystentka „Aura” (kula powietrza).
#  - Aura-dom(-jasny): ekran startowy — dom z urządzeniami i ich stanem, najbliższa wizyta jako bilet, pole Aury
#  - Aura-rozmowa: rozmowa z Aurą o kapiącej jednostce zewnętrznej
#  - Aura-raport: miesięczny raport pompy ciepła (monitoring)
# Dane przykładowe: Anna Nowak, ul. Lipowa 12, Kraków; firma Kranz HVACR (kolor marki turkus, z Ustawień firmy).
import json, math
D = 'design/canvas/'

DARK = ('--bg:#000000;--surface:#121315;--surface-2:#1C1D20;--line:#2A2C30;--text:#F2F3F5;--text-2:#8C9199;--text-3:#5A5F67;'
        '--cta:#FFFFFF;--on-cta:#000000;--brand:#2FB5C2;--brand-soft:rgba(47,181,194,.16);--ok:#34D27B;--soon:#FFB547;--late:#FF5A52;'
        '--bar:rgba(0,0,0,.72);--floor:#101113;--wall-a:#17181B;--wall-b:#1D1E22;--edge:#2C2E33;'
        '--dev-top:#F4F5F6;--dev-l:#C9CCD2;--dev-r:#A9ADB5;--dev-ink:#3A3D43;--dev-edge:transparent')
LIGHT = ('--bg:#FFFFFF;--surface:#F4F5F6;--surface-2:#E9EBED;--line:#E3E5E8;--text:#0E0F11;--text-2:#5C6169;--text-3:#9A9EA6;'
         '--cta:#0E0F11;--on-cta:#FFFFFF;--brand:#0F7B8A;--brand-soft:rgba(15,123,138,.10);--ok:#1E9E57;--soon:#B7791F;--late:#D6453D;'
         '--bar:rgba(255,255,255,.76);--floor:#F3F4F6;--wall-a:#E8EAED;--wall-b:#DEE1E5;--edge:#CDD1D6;'
         '--dev-top:#FFFFFF;--dev-l:#D5D9DE;--dev-r:#B4BAC2;--dev-ink:#6B717A;--dev-edge:#8E949D')
CSS = ('body{margin:0}'
       f'.k{{{DARK};font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Geist",system-ui,sans-serif;font-size:17px;line-height:24px;color:var(--text);background:var(--bg);-webkit-font-smoothing:antialiased}}'
       f'.k.light{{{LIGHT}}}'
       '.k *{box-sizing:border-box}.k a{color:inherit;text-decoration:none}.k button{font:inherit;color:inherit;cursor:pointer;border:0}'
       '.k .d{font-family:"Geist",system-ui,sans-serif;letter-spacing:-0.02em}.k .num{font-variant-numeric:tabular-nums}'
       '.k .ell{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}'
       '.k :focus-visible{outline:2px solid var(--brand);outline-offset:2px}'
       '@keyframes aura-breathe{0%,100%{transform:scale(1);opacity:.9}50%{transform:scale(1.06);opacity:1}}'
       '.k .orb{animation:aura-breathe 4s cubic-bezier(.45,0,.55,1) infinite}'
       '@media (prefers-reduced-motion:reduce){.k .orb{animation:none}}')

def page(title, w, h, inner):
    return f'''<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&amp;display=swap">
<style>
{CSS}
</style>
</helmet>
{inner}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''

# ---------------------------------------------------------------- ikony (Phosphor Fill, 256 viewBox, uproszczone ścieżki)
PH = {
    'house': 'M224,115.55V208a16,16,0,0,1-16,16H168a16,16,0,0,1-16-16V168a8,8,0,0,0-8-8H112a8,8,0,0,0-8,8v40a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V115.55a16,16,0,0,1,5.17-11.78l80-75.48.11-.11a16,16,0,0,1,21.53,0,1.14,1.14,0,0,0,.11.11l80,75.48A16,16,0,0,1,224,115.55Z',
    'cal': 'M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,48H48V48H72v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24Z',
    'user': 'M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8Z',
    'mic': 'M80,128V64a48,48,0,0,1,96,0v64a48,48,0,0,1-96,0Zm128,0a8,8,0,0,0-16,0,64,64,0,0,1-128,0,8,8,0,0,0-16,0,80.11,80.11,0,0,0,72,79.6V232a8,8,0,0,0,16,0V207.6A80.11,80.11,0,0,0,208,128Z',
    'camera': 'M208,56H180.28L166.65,35.56A8,8,0,0,0,160,32H96a8,8,0,0,0-6.65,3.56L75.71,56H48A24,24,0,0,0,24,80V192a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V80A24,24,0,0,0,208,56Zm-44,76a36,36,0,1,1-36-36A36,36,0,0,1,164,132Z',
    'back': 'M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z',
    'up': 'M205.66,117.66a8,8,0,0,1-11.32,0L136,59.31V216a8,8,0,0,1-16,0V59.31L61.66,117.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0l72,72A8,8,0,0,1,205.66,117.66Z',
    'share': 'M229.66,109.66l-48,48a8,8,0,0,1-11.32-11.32L204.69,112H165a88.1,88.1,0,0,0-85.23,66,8,8,0,0,1-15.5-4A104.11,104.11,0,0,1,165,96h39.71L170.34,61.66a8,8,0,0,1,11.32-11.32l48,48A8,8,0,0,1,229.66,109.66Z',
    'doc': 'M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM152,88V44l44,44Z',
    'check': 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z',
    'chev': 'M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z',
}
def ic(name, size=22, col='currentColor'):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 256 256" aria-hidden="true" style="flex:0 0 auto;display:block"><path d="{PH[name]}" fill="{col}"></path></svg>'

def statusbar(t='9:41'):
    return (f'<div aria-hidden="true" style="display:flex;align-items:center;height:50px;padding:0 30px 0 34px;font-size:16px;font-weight:600"><span class="num">{t}</span><span style="flex:1"></span>'
            '<svg width="68" height="12" viewBox="0 0 68 12"><rect x="0" y="7" width="3" height="5" rx="1" fill="currentColor"></rect><rect x="5" y="5" width="3" height="7" rx="1" fill="currentColor"></rect><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"></rect><rect x="15" y="1" width="3" height="11" rx="1" fill="currentColor"></rect>'
            '<rect x="40" y="1" width="22" height="10" rx="3" fill="none" stroke="currentColor" opacity=".5"></rect><rect x="42" y="3" width="15" height="6" rx="1.5" fill="currentColor"></rect></svg></div>')

# ---------------------------------------------------------------- kula Aury
def orb(size, uid, active=False):
    """Kula powietrza w kolorze marki: jasny rdzeń, miękka poświata. Oddycha (4 s); ograniczony ruch = bez animacji."""
    r = size / 2
    glow = r * (1.55 if active else 1.35)
    return (f'<span class="orb" aria-hidden="true" style="position:relative;display:inline-block;width:{size}px;height:{size}px;flex:0 0 auto">'
            f'<svg width="{size}" height="{size}" viewBox="{-glow} {-glow} {2*glow} {2*glow}" style="position:absolute;inset:0;overflow:visible">'
            f'<defs><radialGradient id="g{uid}" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#FFFFFF"></stop><stop offset=".28" stop-color="var(--brand)" stop-opacity=".95"></stop>'
            f'<stop offset=".78" stop-color="var(--brand)" stop-opacity=".55"></stop><stop offset="1" stop-color="var(--brand)" stop-opacity="0"></stop></radialGradient>'
            f'<radialGradient id="h{uid}"><stop offset=".45" stop-color="var(--brand)" stop-opacity=".35"></stop><stop offset="1" stop-color="var(--brand)" stop-opacity="0"></stop></radialGradient></defs>'
            f'<circle r="{glow}" fill="url(#h{uid})"></circle><circle r="{r}" fill="url(#g{uid})"></circle>'
            f'<ellipse cx="{-r*.28}" cy="{-r*.34}" rx="{r*.32}" ry="{r*.2}" fill="#FFFFFF" opacity=".55"></ellipse></svg></span>')

# ---------------------------------------------------------------- dom izometryczny
S = 13.2          # px na jednostkę
CX, CY = 150, 92   # punkt (0,0,0) w obrazie
def iso(x, y, z):
    return (CX + (x - y) * 0.866 * S, CY + (x + y) * 0.5 * S - z * S)
def poly(pts, fill, stroke='var(--edge)', sw=1, extra=''):
    p = ' '.join(f'{a:.1f},{b:.1f}' for a, b in (iso(*q) for q in pts))
    return f'<polygon points="{p}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"{extra}></polygon>'
def box(x0, y0, z0, x1, y1, z1, top='var(--dev-top)', left='var(--dev-l)', right='var(--dev-r)', stroke='var(--dev-edge)'):
    return (poly([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], left, stroke) +       # ściana +y (lewa, przód)
            poly([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], right, stroke) +      # ściana +x (prawa, przód)
            poly([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], top, stroke))         # góra
def line(a, b, col='var(--edge)', sw=1, dash=''):
    (x1, y1), (x2, y2) = iso(*a), iso(*b)
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{col}" stroke-width="{sw}" stroke-linecap="round"{d}></line>'

def house(labels=True):
    g = []
    a = g.append
    # podłoże i działka
    a(poly([(-2, -2, 0), (15, -2, 0), (15, 10, 0), (-2, 10, 0)], 'none', 'var(--edge)', 1, ' stroke-dasharray="2 5" opacity=".7"'))
    # podłoga parteru i ściany tylne (przekrój „domek dla lalek”)
    a(poly([(0, 0, 0), (10, 0, 0), (10, 8, 0), (0, 8, 0)], 'var(--floor)'))
    a(poly([(0, 0, 0), (10, 0, 0), (10, 0, 5), (0, 0, 5)], 'var(--wall-a)'))                      # ściana y=0
    a(poly([(0, 0, 0), (0, 8, 0), (0, 8, 5), (0, 4, 8), (0, 0, 5)], 'var(--wall-b)'))             # ściana x=0 ze szczytem
    # strop poddasza (pół, żeby było widać wnętrze)
    a(poly([(0, 0, 5), (10, 0, 5), (10, 3.2, 5), (0, 3.2, 5)], 'var(--wall-b)'))
    # okno w ścianie y=0 i drzwi w x=0
    a(poly([(1.2, 0, 1.6), (3.6, 0, 1.6), (3.6, 0, 3.6), (1.2, 0, 3.6)], 'var(--surface-2)'))
    a(poly([(0, 5.2, 0), (0, 6.6, 0), (0, 6.6, 3.2), (0, 5.2, 3.2)], 'var(--surface-2)'))
    # krawędzie dachu i ścian przednich jako linie (dom „przezroczysty” od przodu)
    for p, q in [((10, 0, 0), (10, 8, 0)), ((0, 8, 0), (10, 8, 0)), ((10, 0, 5), (10, 8, 5)), ((0, 8, 5), (10, 8, 5)),
                 ((10, 8, 0), (10, 8, 5)), ((10, 0, 0), (10, 0, 5)), ((0, 8, 0), (0, 8, 5)),
                 ((0, 4, 8), (10, 4, 8)), ((10, 0, 5), (10, 4, 8)), ((10, 8, 5), (10, 4, 8)), ((0, 0, 5), (10, 0, 5))]:
        a(line(p, q, 'var(--edge)', 1.2))
    # urządzenia
    a(box(2.0, 0.8, 5.0, 5.4, 2.6, 6.1))                                          # rekuperator na strychu
    a(line((3.7, 0.8, 5.6), (3.7, 0, 5.6), 'var(--dev-ink)', 1.5))                # kanał do ściany
    a(box(6.2, 0.0, 3.5, 8.8, 0.55, 4.35))                                         # klimatyzator ścienny
    a(poly([(6.4, 0.55, 3.62), (8.6, 0.55, 3.62), (8.6, 0.55, 3.7), (6.4, 0.55, 3.7)], 'var(--dev-ink)', 'none'))
    a(box(0.4, 6.6, 0.0, 1.7, 7.9, 3.4))                                           # zasobnik c.w.u.
    a(box(11.2, 3.2, 0.0, 13.8, 4.4, 2.1))                                         # pompa ciepła (jednostka zewnętrzna)
    fx, fy = iso(12.5, 4.4, 1.05)
    a(f'<ellipse cx="{fx:.1f}" cy="{fy:.1f}" rx="7.2" ry="8.6" fill="none" stroke="var(--dev-ink)" stroke-width="1.4" transform="rotate(-30 {fx:.1f} {fy:.1f})"></ellipse>')
    a(line((10, 3.8, 0.6), (11.2, 3.8, 0.6), 'var(--dev-ink)', 1.5))              # rury do domu
    svg = ''.join(g)
    # znaczniki stanu: kropka nad urządzeniem + podpis
    marks = [((12.5, 3.8, 2.1), 'soon', 'Pompa ciepła', 'za 12 dni', 'b'),
             ((7.5, 0.3, 4.35), 'ok', 'Klimatyzacja', '', 'r'),
             ((3.7, 1.7, 6.1), 'ok', 'Rekuperacja', '', 'l'),
             ((1.05, 7.25, 3.4), 'ok', 'Zasobnik', '', 'l')]
    pins = []
    for (x, y, z), st, name, sub, side in marks:
        px, py = iso(x, y, z)
        py -= 16
        pins.append(f'<line x1="{px:.1f}" y1="{py+5:.1f}" x2="{px:.1f}" y2="{py+16:.1f}" stroke="var(--{st})" stroke-width="1.5" opacity=".7"></line>'
                    f'<circle cx="{px:.1f}" cy="{py:.1f}" r="6.5" fill="var(--{st})" stroke="var(--bg)" stroke-width="3"></circle>')
    return svg + ''.join(pins), marks

def house_block(dark=True):
    svg, marks = house()
    lab = []
    for (x, y, z), st, name, sub, side in marks:
        px, py = iso(x, y, z)
        py -= 16
        w = 'right' if side == 'r' else 'left'
        off = 12
        if side == 'b':   # pod urządzeniem, wyrównany do prawej krawędzi obrazu
            bx, by = iso(x, y, 0)
            lab.append(f'<span style="position:absolute;top:{by + 22:.0f}px;right:0;font-size:13px;line-height:18px;font-weight:500;white-space:nowrap;'
                       f'padding:1px 8px;border-radius:10px;background:var(--bar)">{name}<span class="num" style="color:var(--{st})"> · {sub}</span></span>')
            continue
        style = (f'left:{px + off:.0f}px;' if side == 'r' else f'right:{340 - px + off:.0f}px;')
        subt = f'<span class="num" style="color:var(--{st})"> · {sub}</span>' if sub else ''
        lab.append(f'<span style="position:absolute;top:{py - 10:.0f}px;{style}font-size:13px;line-height:18px;font-weight:500;white-space:nowrap;'
                   f'padding:1px 8px;border-radius:10px;background:var(--bar)">{name}{subt}</span>')
    return (f'<div role="img" aria-label="Dom: pompa ciepła — przegląd za 12 dni; klimatyzacja, rekuperacja i zasobnik w porządku" '
            f'style="position:relative;width:340px;height:262px;margin:0 auto">'
            f'<svg width="340" height="262" viewBox="0 0 340 262" style="position:absolute;inset:0;overflow:visible">{svg}</svg>{"".join(lab)}</div>')

def tabbar(cur):
    items = [('house', 'Dom'), ('cal', 'Wizyty'), ('aura', 'Aura'), ('user', 'Konto')]
    out = []
    for i, (k, t) in enumerate(items):
        col = 'var(--text)' if i == cur else 'var(--text-3)'
        g = orb(24, f't{i}{cur}') if k == 'aura' else ic(k, 26, col)
        out.append(f'<a href="#" aria-current="{"page" if i == cur else "false"}" style="flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:3px;padding-top:8px;color:{col};font-size:11px;line-height:13px;font-weight:500">{g}{t}</a>')
    return (f'<nav aria-label="Nawigacja" style="position:absolute;left:0;right:0;bottom:0;height:84px;display:flex;padding:0 12px;'
            f'background:var(--bar);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-top:.5px solid var(--line)">{"".join(out)}</nav>')

def composer(uid, placeholder='Zapytaj Aurę…', bottom=100, active=False):
    return (f'<div style="position:absolute;left:16px;right:16px;bottom:{bottom}px;display:flex;align-items:center;gap:12px;height:52px;padding:0 6px 0 14px;'
            f'border-radius:26px;background:var(--surface);box-shadow:inset 0 0 0 .5px var(--line)">{orb(26, uid, active)}'
            f'<span class="ell" style="flex:1;font-size:17px;color:var(--text-3)">{placeholder}</span>'
            f'<span aria-label="Dyktuj" style="width:40px;height:40px;display:inline-flex;align-items:center;justify-content:center;color:var(--text-2)">{ic("mic", 22)}</span>'
            f'<span aria-label="Zdjęcie" style="width:40px;height:40px;border-radius:50%;background:var(--surface-2);display:inline-flex;align-items:center;justify-content:center;color:var(--text)">{ic("camera", 20)}</span></div>')

# ---------------------------------------------------------------- Dom
def dom(light=False):
    H = [f'<div class="k{" light" if light else ""}" style="position:relative;width:100%;height:844px;overflow:hidden">', statusbar()]
    a = H.append
    a('<header style="display:flex;align-items:center;gap:10px;padding:6px 20px 0">'
      '<span aria-hidden="true" style="width:30px;height:30px;border-radius:9px;background:var(--brand);color:#fff;font-size:14px;font-weight:700;display:inline-flex;align-items:center;justify-content:center" class="d">K</span>'
      '<span style="flex:1;font-size:15px;font-weight:600">Kranz HVACR</span>'
      '<span aria-label="Konto: Anna Nowak" style="width:36px;height:36px;border-radius:50%;background:var(--surface-2);font-size:14px;font-weight:600;display:inline-flex;align-items:center;justify-content:center">AN</span></header>')
    a('<section style="padding:16px 20px 0"><div style="font-size:15px;line-height:20px;color:var(--text-2)">ul. Lipowa 12 · 4 urządzenia</div>'
      '<h1 class="d" style="margin:6px 0 0;font-size:34px;line-height:40px;font-weight:700">Wszystko działa</h1>'
      '<p style="margin:6px 0 0;font-size:17px;line-height:24px;color:var(--text-2)">Pompa ciepła czeka na przegląd za <span class="num" style="color:var(--text)">12 dni</span>.</p></section>')
    a('<div style="margin-top:6px">' + house_block(not light) + '</div>')
    # bilet wizyty
    a('<article aria-label="Najbliższa wizyta" style="position:relative;margin:0 16px 0;border-radius:24px;background:var(--surface);overflow:hidden">'
      '<div style="display:flex;align-items:flex-start;gap:16px;padding:18px 20px 16px">'
      '<div style="flex:1;min-width:0"><div style="font-size:13px;line-height:18px;font-weight:500;color:var(--text-2)">Najbliższa wizyta · przegląd pompy</div>'
      '<div class="d num" style="margin-top:4px;font-size:30px;line-height:34px;font-weight:700">wt 9 gru</div>'
      '<div class="num" style="font-size:17px;line-height:24px;color:var(--text-2)">8:00–10:00 · Marek W.</div></div>'
      '<span aria-hidden="true" style="width:48px;height:48px;border-radius:50%;background:#4A6B5A;color:#fff;font-size:17px;font-weight:600;display:inline-flex;align-items:center;justify-content:center">MW</span></div>'
      # perforacja
      '<div aria-hidden="true" style="position:relative;height:1px;margin:0 20px;border-top:1.5px dashed var(--line)">'
      '<span style="position:absolute;left:-30px;top:-10px;width:20px;height:20px;border-radius:50%;background:var(--bg)"></span>'
      '<span style="position:absolute;right:-30px;top:-10px;width:20px;height:20px;border-radius:50%;background:var(--bg)"></span></div>'
      '<div style="display:flex;gap:10px;padding:14px 16px 16px">'
      '<button type="button" style="flex:1;height:48px;border-radius:24px;background:var(--cta);color:var(--on-cta);font-size:17px;font-weight:600">Potwierdź termin</button>'
      '<button type="button" style="height:48px;padding:0 20px;border-radius:24px;background:var(--surface-2);font-size:17px;font-weight:500">Zmień</button></div></article>')
    a(composer('c' + ('l' if light else 'd')))
    a(tabbar(0))
    a('</div>')
    return '\n'.join(H)

# ---------------------------------------------------------------- Aura: rozmowa
def rozmowa():
    H = ['<div class="k" style="position:relative;width:100%;height:844px;overflow:hidden">', statusbar()]
    a = H.append
    a('<header style="display:flex;align-items:center;height:52px;padding:0 12px">'
      f'<span aria-label="Wróć" style="width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center">{ic("back", 22)}</span>'
      '<span style="flex:1;text-align:center;font-size:17px;font-weight:600">Aura</span><span style="width:44px"></span></header>')
    # nagłówek z kulą (tylko na początku rozmowy)
    a('<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 20px 0;text-align:center">' + orb(56, 'big', True) +
      '<span style="font-size:15px;line-height:20px;color:var(--text-2)">Znam Twoje 4 urządzenia i historię wizyt</span></div>')
    # wiadomość klienta
    a('<div style="display:flex;justify-content:flex-end;padding:22px 16px 0"><div style="max-width:82%;padding:12px 16px;border-radius:22px 22px 6px 22px;background:var(--surface-2);font-size:17px;line-height:24px">'
      'Z jednostki pompy na zewnątrz kapie woda. Czy to normalne?</div></div>')
    # odpowiedź Aury — tekst bez dymka
    a('<div style="display:flex;gap:12px;padding:22px 20px 0">' + orb(24, 'msg') +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:12px">'
      '<p style="margin:0;font-size:17px;line-height:25px">Tak, przy grzaniu to normalne. <b style="font-weight:600">Daikin Altherma 3</b> co jakiś czas rozmraża wymiennik i spływa z niego woda, zwykle przy około 0 °C.</p>'
      '<p style="margin:0;font-size:17px;line-height:25px">Napisz do mnie, jeśli pod jednostką rośnie lód albo woda kapie bez przerwy. Wtedy poproszę technika.</p>'
      # karta z danymi z monitoringu
      '<div style="border-radius:20px;background:var(--surface);padding:14px 16px;display:flex;align-items:center;gap:14px">'
      f'<span style="width:40px;height:40px;border-radius:50%;background:var(--brand-soft);color:var(--brand);display:inline-flex;align-items:center;justify-content:center">{ic("check", 22)}</span>'
      '<div style="flex:1;min-width:0"><div style="font-size:15px;line-height:20px;font-weight:600">Sprawdziłam dane z pompy</div>'
      '<div class="num ell" style="font-size:15px;line-height:20px;color:var(--text-2)">W normie: co ok. 70 min</div></div></div>'
      '<span style="font-size:13px;line-height:18px;color:var(--text-3)">Według instrukcji i protokołu z 12 gru 2025</span></div></div>')
    # szybkie odpowiedzi
    chips = ['Pod jednostką jest lód', 'Poproś technika', 'Pokaż, jak to wygląda']
    a('<div style="display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:18px 20px 0 56px">' + ''.join(
        f'<button type="button" style="flex:0 0 auto;white-space:nowrap;height:36px;padding:0 14px;border-radius:18px;background:var(--surface-2);font-size:15px;font-weight:500">{c}</button>' for c in chips) + '</div>')
    a(composer('cr', 'Napisz do Aury…', 28, True))
    a('</div>')
    return '\n'.join(H)

# ---------------------------------------------------------------- Raport miesięczny
KWH = [9.1, 8.4, 10.2, 11.6, 12.0, 10.8, 9.6, 11.9, 13.4, 14.8, 13.1, 12.2, 11.0, 12.7, 14.1, 15.6, 17.9, 19.4, 20.8, 18.2,
       15.1, 13.6, 14.4, 15.9, 16.8, 14.2, 13.0, 15.3, 16.1, 17.2]   # zużycie prądu dzień po dniu, lis 2026 (dane przykładowe)
def wykres():
    W, H_, top, base = 350, 150, 18, 128
    n, mx = len(KWH), 25.0
    PW = W - 28   # pole słupków; prawy margines na podziałkę
    bw, gap = 8, (PW - 2 - len(KWH) * 8) / (len(KWH) - 1)
    bars, frost = [], []
    for i, v in enumerate(KWH):
        x = 1 + i * (bw + gap)
        h = (v / mx) * (base - top)
        cold = 17 <= i + 1 <= 20
        bars.append(f'<rect x="{x:.1f}" y="{base - h:.1f}" width="{bw}" height="{h:.1f}" rx="2" fill="var(--brand)" opacity="{1 if cold else .55}"><title>{i+1} lis: {str(v).replace(".", ",")} kWh</title></rect>')
    x17 = 1 + 16 * (bw + gap)
    x20 = 1 + 19 * (bw + gap) + bw
    grid = ''.join(f'<line x1="0" x2="{PW}" y1="{base - (g / mx) * (base - top):.1f}" y2="{base - (g / mx) * (base - top):.1f}" stroke="var(--line)" stroke-width=".5"></line>'
                   f'<text x="{W}" y="{base - (g / mx) * (base - top) + 4:.1f}" text-anchor="end" font-size="11" fill="var(--text-3)" class="num">{g}</text>' for g in (10, 20))
    lab = ''.join(f'<text x="{1 + (d - 1) * (bw + gap) + bw / 2:.1f}" y="{base + 18}" text-anchor="middle" font-size="12" fill="var(--text-3)" class="num">{d} lis</text>' for d in (1, 15, 30))
    note = (f'<line x1="{x17:.1f}" x2="{x20:.1f}" y1="10" y2="10" stroke="var(--text-2)" stroke-width="1"></line>'
            f'<text x="{(x17 + x20) / 2:.1f}" y="5" text-anchor="middle" font-size="12" fill="var(--text-2)">mróz −9 °C</text>')
    return (f'<svg role="img" aria-label="Zużycie prądu dziennie w listopadzie, od 8 do 21 kWh; najwięcej 17–20 lis podczas mrozu" width="{W}" height="{H_}" viewBox="0 -4 {W} {H_ + 4}" style="display:block;overflow:visible">'
            f'{grid}<line x1="0" x2="{PW}" y1="{base}" y2="{base}" stroke="var(--line)"></line>{"".join(bars)}{note}{lab}</svg>')

def raport():
    H = ['<div class="k" style="position:relative;width:100%;height:930px;overflow:hidden">', statusbar()]
    a = H.append
    a('<header style="display:flex;align-items:center;height:52px;padding:0 12px">'
      f'<span aria-label="Wróć" style="width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center">{ic("back", 22)}</span><span style="flex:1"></span>'
      f'<span aria-label="Udostępnij" style="width:44px;height:44px;border-radius:50%;background:var(--surface);display:inline-flex;align-items:center;justify-content:center">{ic("share", 20)}</span></header>')
    a('<section style="padding:8px 20px 0"><div style="font-size:15px;line-height:20px;color:var(--text-2)">Pompa ciepła · listopad 2026</div>'
      '<div style="display:flex;align-items:baseline;gap:10px;margin-top:10px"><span class="d num" style="font-size:72px;line-height:72px;font-weight:700">3,6</span>'
      f'<span class="num" style="display:inline-flex;align-items:center;gap:4px;font-size:15px;font-weight:600;color:var(--ok)">{ic("up", 14)}0,2 od paźdz.</span></div>'
      '<p style="margin:10px 0 0;font-size:17px;line-height:24px;color:var(--text-2)">Z każdej <span class="num" style="color:var(--text)">1 kWh</span> prądu pompa dała średnio <span class="num" style="color:var(--text)">3,6 kWh</span> ciepła.</p></section>')
    a('<section style="padding:30px 20px 0"><div style="display:flex;align-items:baseline;justify-content:space-between"><h2 class="d" style="margin:0;font-size:20px;line-height:25px;font-weight:600">Prąd dzień po dniu</h2>'
      '<span class="num" style="font-size:15px;color:var(--text-2)">kWh</span></div><div style="margin-top:18px">' + wykres() + '</div></section>')
    def stat(k, v, sub=''):
        s_ = f'<div style="font-size:13px;line-height:18px;color:var(--text-3)">{sub}</div>' if sub else ''
        return (f'<div style="flex:1;min-width:0;padding:14px 16px;border-radius:20px;background:var(--surface)"><div style="font-size:13px;line-height:18px;font-weight:500;color:var(--text-2)">{k}</div>'
                f'<div class="d num" style="margin-top:4px;font-size:24px;line-height:30px;font-weight:600">{v}</div>{s_}</div>')
    a('<section style="display:flex;gap:10px;padding:26px 16px 0">' + stat('Prąd', '412 kWh', 'ok. 370 zł') + stat('Ciepło', '1 480 kWh', 'gaz: ok. 515 zł') + '</section>')
    a('<div style="padding:8px 20px 0;font-size:13px;line-height:18px;color:var(--text-3)">Szacunek przy taryfie z Twojego rachunku; dane przykładowe.</div>')
    # komentarz Aury
    a('<section style="margin:24px 16px 0;padding:16px;border-radius:24px;background:var(--surface);display:flex;gap:12px">' + orb(28, 'rap') +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:10px"><p style="margin:0;font-size:17px;line-height:24px">Dobry miesiąc. Przy mrozie 17–20 lis pompa częściej się rozmrażała i zużyła więcej prądu — to normalne. Zapiszę to technikowi na przegląd <span class="num">9 gru</span>.</p>'
      '<button type="button" style="align-self:flex-start;height:40px;padding:0 16px;border-radius:20px;background:var(--surface-2);font-size:15px;font-weight:500">Zapytaj o raport</button></div></section>')
    a('</div>')
    return '\n'.join(H)

OUT = [('Aura-dom.dc.html', 'Avero Klient · Dom (ciemny)', 844, dom()),
       ('Aura-dom-jasny.dc.html', 'Avero Klient · Dom (jasny)', 844, dom(True)),
       ('Aura-rozmowa.dc.html', 'Avero Klient · Aura — rozmowa', 844, rozmowa()),
       ('Aura-raport.dc.html', 'Avero Klient · raport miesięczny pompy', 930, raport())]
for f, t, h, inner in OUT:
    open(D + f, 'w').write(page('Avero — ' + t, 390, h, inner))
c = json.load(open(D + 'canvas.json'))
x0, y0 = 10720, 57260   # na prawo od kierunków A i B aplikacji klienta
for i, (f, t, h, _) in enumerate(OUT):
    c['boards'][f] = {'h': h, 'title': t, 'w': 390, 'x': x0 + i * 440, 'y': y0}
    if f not in c['order']:
        c['order'].append(f)
json.dump(c, open(D + 'canvas.json', 'w'), ensure_ascii=False, indent=2)
print('klient_aura: ' + ', '.join(f for f, *_ in OUT))
