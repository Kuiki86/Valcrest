/* RC11 runtime image mapping: only verified repository files. No UI dependencies. */
(function(root){
"use strict";
const paths=Object.freeze({
  "IX-A04": "assets/items/rc11/item-ix-a04.webp",
  "IX-A07": "integration/item-expansion/v1.5/assets/item-ix-a07.webp",
  "IX-A08": "integration/item-expansion/v1.5/assets/item-ix-a08.webp",
  "IX-A12": "assets/items/rc11/item-ix-a12.webp",
  "IX-B14": "assets/items/rc11/item-ix-b14.webp",
  "IX-B19": "assets/items/rc11/item-ix-b19.webp",
  "IX-B23": "assets/items/rc11/item-ix-b23.webp",
  "IX-H01": "integration/item-expansion/v1.5/assets/item-ix-h01.webp",
  "IX-H02": "integration/item-expansion/v1.5/assets/item-ix-h02.webp",
  "IX-H04": "integration/item-expansion/v1.5/assets/item-ix-h04.webp",
  "IX-H05": "integration/item-expansion/v1.5/assets/item-ix-h05.webp",
  "IX-H06": "integration/item-expansion/v1.5/assets/item-ix-h06.webp",
  "IX-H07": "integration/item-expansion/v1.5/assets/item-ix-h07.webp",
  "IX-H08": "integration/item-expansion/v1.5/assets/item-ix-h08.webp",
  "IX-H09": "integration/item-expansion/v1.5/assets/item-ix-h09.webp",
  "IX-H10": "integration/item-expansion/v1.5/assets/item-ix-h10.webp"
});
function itemPath(id){return Object.prototype.hasOwnProperty.call(paths,id)?paths[id]:null;}
root.VC_RC11_ASSETS=Object.freeze({itemPath,paths});
})(typeof window!=="undefined"?window:globalThis);
