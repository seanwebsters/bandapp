"""Generates painted artwork for the Bon Jovi test build with OpenAI's image model.

Prompts describe original, era-inspired scenes with generic cartoon rockers —
no real people's likenesses and no copies of official album art.

Usage:
  OPENAI_API_KEY=sk-... python3 scripts/gen-bonjovi-ai.py            # all images
  OPENAI_API_KEY=sk-... python3 scripts/gen-bonjovi-ai.py hero splash # some

Each image is saved as a .png in public/artists/bon-jovi/ and
src/artists/bonJovi.ts is switched to point at it. Images that fail keep the
existing SVG artwork.
"""
import base64, json, os, re, sys, urllib.error, urllib.request, concurrent.futures as cf
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'public', 'artists', 'bon-jovi') + os.sep
CONFIG = os.path.join(ROOT, 'src', 'artists', 'bonJovi.ts')
MODEL = os.environ.get('IMAGE_MODEL', 'gpt-image-2')
STYLE = ("Premium mobile-game illustration in the style of a high-budget casual game (Royal Match / Gardenscapes quality): "
         "polished stylised 3D cartoon render, soft cinematic lighting, rich saturated colours, glossy materials, depth of field. "
         "Characters are original, generic cartoon rock musicians with big friendly heads and expressive faces — not based on any real person. ")
JOBS = {
 'hero': ('1536x1024', STYLE + "Wide shot of an 80s-style cartoon rock band performing on a huge stadium stage at night: a big-haired blond lead singer in a denim jacket belting into a microphone, a guitarist in a black leather jacket and sunglasses playing a gold electric guitar, a curly-haired guitarist with a red bandana playing a blue guitar, a drummer behind a red drum kit with a star on the bass drum. Giant glowing star on the LED screen behind them, pink, blue and gold stage light beams through haze, pyrotechnic flames, confetti, silhouetted crowd with raised hands and phone lights in the foreground. Leave the lower third darker and simpler. No text, no logos."),
 'splash': ('1024x1536', STYLE + "Portrait: view from deep in a packed night-time stadium crowd towards a distant star-shaped stage lit in gold, pink and electric blue, sweeping searchlight beams, confetti and sparks in the air, thousands of phone lights, silhouetted raised hands in the foreground, deep navy and magenta sky with stars. The middle of the image is calmer and darker so text can sit on top. No text, no logos."),
 'covers/slippery': ('1024x1024', STYLE + "Square album-art illustration: a rainy neon-lit city street at night, wet tarmac reflecting hot pink and cyan neon, a yellow diamond road warning sign showing a skidding electric guitar, raindrops, puddles, moody 80s vibe. No text, no logos."),
 'covers/new-jersey': ('1024x1024', STYLE + "Square album-art illustration: a cartoon seaside boardwalk at sunset with a glowing Ferris wheel and wooden roller coaster, orange and magenta sky, a big setting sun with stripes, wooden pier boards, a vintage yellow licence-plate-style sign hanging on a railing (blank, no lettering). Warm, nostalgic, celebratory. No text, no logos."),
 'covers/keep-the-faith': ('1024x1024', STYLE + "Square album-art illustration: a glowing red heart with small white feathered wings at the centre of a radiant circular stained-glass window in jewel colours, red roses around it, warm golden light shining through, soft dust in the air. Heartfelt, uplifting. No text, no logos."),
 'covers/crush': ('1024x1024', STYLE + "Square album-art illustration: a shiny chrome five-pointed star floating above a synthwave neon grid horizon, a huge striped sunset sun in orange and pink behind it, deep purple sky with stars, lens flares, retro-futuristic year-2000 vibe. No text, no logos."),
 'covers/have-a-nice-day': ('1024x1024', STYLE + "Square album-art illustration: a cheerful cartoon sun character wearing cool sunglasses and a huge grin, shining over a desert highway that runs to the horizon, red rock mesas, bright blue sky, playful sticker-art energy. No text, no logos."),
 'photos/photo-1': ('1536x1024', STYLE + "A candid backstage dressing-room scene: three original cartoon rock musicians (blond singer in denim, guitarist in leather with sunglasses, curly-haired guitarist with red bandana) laughing on a pink velvet sofa holding guitars, a lit Hollywood mirror with bulbs, band posters on purple walls, warm cosy lighting. No text, no logos."),
 'photos/photo-2': ('1536x1024', STYLE + "A shiny white and red cartoon tour bus driving along a desert highway at sunset towards the camera, cacti, purple and orange mountains, a big glowing sun, dust trail, warm golden-hour light, sense of adventure. No text, no logos."),
}
def run(name):
    size, prompt = JOBS[name]
    body = json.dumps({'model': MODEL, 'prompt': prompt, 'size': size, 'quality': 'high', 'n': 1}).encode()
    req = urllib.request.Request('https://api.openai.com/v1/images/generations', data=body, headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + os.environ.get('OPENAI_API_KEY', '')})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            d = json.load(r)
    except urllib.error.HTTPError as e:
        return name, 'HTTP %s %s' % (e.code, e.read()[:300])
    b64 = d['data'][0].get('b64_json')
    if not b64:
        return name, 'no b64: %s' % str(d)[:200]
    p = OUT + name + '.png'
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'wb').write(base64.b64decode(b64))
    return name, 'ok'
names = sys.argv[1:] or list(JOBS)
done = []
with cf.ThreadPoolExecutor(9) as ex:
    for n, r in ex.map(run, names):
        print(n, r, flush=True)
        if r == 'ok':
            done.append(n)
# Point the config at the new PNGs.
cfg = open(CONFIG).read()
for n in done:
    cfg = re.sub(r"/artists/bon-jovi/%s\.(svg|png)" % re.escape(n), '/artists/bon-jovi/%s.png' % n, cfg)
    if n == 'photos/photo-1' or n == 'photos/photo-2':
        cfg = cfg.replace("%s.png', mime: 'image/svg+xml'" % n, "%s.png', mime: 'image/png'" % n)
open(CONFIG, 'w').write(cfg)
print('updated', CONFIG, 'for', len(done), 'images')
