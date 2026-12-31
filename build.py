import pathlib,hashlib
s=pathlib.Path(__file__).parent/'src'
page=(s/'page.html').read_text()
ahk=(s/'ahk.txt').read_text(); app=(s/'app.js').read_text()
assert '</script' not in ahk and '</script' not in app
out=page.replace('/*AHK*/',ahk).replace('/*APP*/',app)
for p in ['index.html']:
    (s.parent/p).write_text(out)
print(len(out),hashlib.sha256(out.encode()).hexdigest())
