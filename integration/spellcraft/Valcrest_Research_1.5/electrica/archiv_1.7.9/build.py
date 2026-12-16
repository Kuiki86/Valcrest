from pathlib import Path
Path('Valcrest_Electrica.html').write_text(Path('ui.html').read_text().replace('/*KIT*/',Path('../hextech/circuit.js').read_text()).replace('/*LESSON*/',Path('lesson.js').read_text()))
Path('Valcrest_Electrica_009.html').write_text(Path('diagnosis.html').read_text().replace('/*KIT*/',Path('../hextech/circuit.js').read_text()).replace('/*DIAG*/',Path('diagnosis.js').read_text()))
