/* Extension of the local preview only. Original evaluation, submit, help and seed paths remain unchanged. */
(function(){'use strict';const original=draw;draw=function(){original();DeepLab.render(p,a,M.evaluate(p,a),$('visual'),{table,redraw:()=>draw(),restore:answer=>{a=answer;controls();put('notice','');draw();}});};draw();})();
