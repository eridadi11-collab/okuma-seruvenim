from pathlib import Path
import re,json,base64
root=Path(__file__).resolve().parent.parent
files=['src/engines/registry.js','src/engines/language.js','src/engines/validator.js','src/engines/quality.js','src/engines/catalog.js','src/engines/content-revision.js','src/engines/progress.js','src/engines/adaptive.js','src/engines/backup.js','src/engines/parent.js','src/engines/secure-backup.js','src/engines/achievements.js','src/engines/feedback.js','src/engines/calendar.js','src/engines/notifications.js','src/engines/update.js','src/storage/db.js','src/engines/workshop-content.js','src/engines/workshops.js','src/engines/corrections.js','src/engines/reading-content.js','src/engines/extra.js','src/engines/weekly.js','src/ui/weekly.js','src/ui/extras.js','src/engines/reading.js','src/ui/notebook.js','src/ui/reading.js','src/ui/workshops.js','src/core/main.js']
code=[]
for f in files:
 s=(root/f).read_text()
 s=re.sub(r'^import[^\n]+\n','',s,flags=re.M)
 s=re.sub(r'\bexport (?=(const|function|async function|class)\b)','',s)
 code.append(s)
js='\n'.join(code)
starter=(root/'content/starter.json').read_text()
pilot=(root/'content/pilot-001.json').read_text()
js=js.replace("const loaded=await loadCatalog(new URL('../../content/catalog.json',import.meta.url));","const loaded={packages:["+starter+","+pilot+"],failures:[]};")
js=js.replace("const res=await fetch(new URL('../../content/starter.json',import.meta.url));if(!res.ok)throw Error('İçerik yüklenemedi.');starter=await res.json();", "starter="+starter+";")
js=js.replace("if(loadWarning)notify(loadWarning);setupUpdates()", "if(loadWarning)notify(loadWarning);")
icon="data:image/svg+xml;base64,"+base64.b64encode((root/'assets/icon.svg').read_bytes()).decode()
js=js.replace("./assets/icon.svg",icon)
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="manifest"[^>]+>','',html)
html=html.replace('./assets/icon.svg',icon).replace('<link rel="stylesheet" href="./src/ui/style.css">','<style>'+(root/'src/ui/style.css').read_text()+'</style>')
html=html.replace('<script type="module" src="./src/core/main.js"></script>','<script type="module">\n'+js+'\n</script>')
out=root.parent/'OKUMA_SERUVENIM_v0.8.0_Demo.html'
out.write_text(html)
print(out)
