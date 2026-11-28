"""Builds qr.html from tools/qr/qr.template.html, drawing each QR code as
inline SVG so the page needs no library and works offline.

Edit LINKS below, then from the repo root run:
    pip install segno
    python tools/qr/build.py tools/qr/qr.template.html qr.html
and bump VERSION in qr-sw.js so phones pick up the new page."""
import segno, html, sys
LINKS = [
    ('linkedin', 'LinkedIn', 'Connect with me on LinkedIn', 'https://www.linkedin.com/in/kieran-riley-b76283166/', 'linkedin.com/in/kieran-riley'),
    ('website', 'Website', 'See what I do', 'https://kieranriley.com/', 'kieranriley.com'),
    ('github', 'GitHub', 'Find me on GitHub', 'https://github.com/kieran-riley', 'github.com/kieran-riley'),
    ('instagram', 'Instagram', 'Follow me on Instagram', 'https://www.instagram.com/kieran.riley_/', 'instagram.com/kieran.riley_'),
    ('agents', 'agentsdotne.uk', 'agentsdotne.uk, AI for the North East', 'https://agentsdotne.uk', 'agentsdotne.uk'),
]

def svg(url, label):
    q = segno.make(url, error='m', micro=False)
    n = q.symbol_size(border=0)[0]
    d = []
    for y, row in enumerate(q.matrix_iter(border=0)):
        x = 0
        row = list(row)
        while x < n:
            if row[x]:
                start = x
                while x < n and row[x]:
                    x += 1
                d.append(f'M{start} {y}h{x - start}v1h-{x - start}z')
            else:
                x += 1
    return (f'<svg class="qr-code" viewBox="0 0 {n} {n}" role="img" aria-label="QR code for {html.escape(label)}" '
            f'shape-rendering="crispEdges"><path d="{"".join(d)}"/></svg>')

tabs, panels = [], []
for i, (key, name, line, url, short) in enumerate(LINKS):
    sel = 'true' if i == 0 else 'false'
    tabs.append(f'      <a class="tab" id="tab-{key}" href="#{key}" role="tab" aria-controls="{key}" aria-selected="{sel}"{"" if i == 0 else " tabindex=\"-1\""}>{name}</a>')
    panels.append(f'''    <section class="panel" id="{key}" role="tabpanel" aria-labelledby="tab-{key}" data-url="{url}" data-title="{html.escape(name)}">
      <p class="line">{html.escape(line)}</p>
      <div class="card">
        {svg(url, name)}
      </div>
      <a class="url" href="{url}" target="_blank" rel="noopener">{short}<span class="vh"> (opens in a new tab)</span></a>
    </section>''')

page = open(sys.argv[1]).read()
page = page.replace('<!--TABS-->', '\n'.join(tabs)).replace('<!--PANELS-->', '\n'.join(panels))
open(sys.argv[2], 'w').write(page)
print('built', sys.argv[2])
