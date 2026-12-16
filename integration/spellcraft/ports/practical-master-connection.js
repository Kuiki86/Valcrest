'use strict';
// ARC-016: actual canonical fusion pricing instrument. Original task
// compares abstract kernel costs, so the existing fusionMana function,
// not a duplicate cost equation or a granted player rune, is the bench.
const {connection}=require('./master-rune-review');
const {ok}=require('../valcrest_spellcraft_work/modular_transaction');
const taskId='ARC-016',revision='arc016-fusion-cost-bench-v1';
function execute(spec,answer){
 const result=connection(spec,answer);
 ok(result.authorizing===false&&result.modified<=result.regular&&result.modified>=1,'MASTER_CONNECTION_BENCH');
 return {...result,revision};
}
module.exports=Object.freeze({taskId,revision,execute});
