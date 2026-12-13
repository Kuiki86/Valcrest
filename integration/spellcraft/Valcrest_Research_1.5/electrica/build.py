from pathlib import Path
import base64
s=Path('werkstatt.html').read_text().replace('ARTWORK',base64.b64encode(Path('archiv.png').read_bytes()).decode())
engine=Path('../../valcrest_spellcraft_work')
def select(name,starts):
 lines=[l for l in (engine/name).read_text().splitlines() if l.startswith(starts)]
 assert len(lines)==len(starts)
 return '\n'.join(lines)
optics="globalThis.valcrestReflect=(()=>{const ok=(v,c)=>{if(!v)throw Error(c)};"+select('ray_engine.js',('const EPS=', 'function unit(', 'function dot('))+select('optics_engine.js',('function incidence(', 'function reflect('))+";return reflect})();"
s=s.replace('/*REFLECT*/',optics)
for name,path in [('KIT','../hextech/circuit.js'),('LESSON','lesson.js'),('DIAG','diagnosis.js'),('GAUGE','gauge.js'),('SCIENCE','../core.js'),('WEIGH','balance.js'),('SCALEUI','scale_ui.js'),('TRIALS','trials.js'),('NEXUS','nexus.js'),('PLAY','play.js')]:
 s=s.replace('/*'+name+'*/',Path(path).read_text())
for name,first in [('Valcrest_Nexus.html',5),('Valcrest_Arkanum.html',0),('Valcrest_Runenwaage.html',4),('Valcrest_Electrica.html',0),('Valcrest_Electrica_009.html',3)]:
 Path(name).write_text(s.replace('START_CHAPTER',str(first)))
