'use strict';
// Independent, explicit approval fixture. Never derive allowed IDs from production flags.
const candidates=[
  {
    "id": "IX-A12",
    "price": 4000,
    "rarity": 2,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "normal"
  },
  {
    "id": "IX-B14",
    "price": 8000,
    "rarity": 2,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "normal"
  },
  {
    "id": "IX-B19",
    "price": 23000,
    "rarity": 3,
    "shops": [
      "ruestung",
      "arkan"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-A04",
    "price": 32500,
    "rarity": 4,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "boss"
  },
  {
    "id": "IX-B23",
    "price": 55000,
    "rarity": 4,
    "shops": [
      "arkan"
    ],
    "loot": "ruestung",
    "tier": "boss"
  },
  {
    "id": "IX-C22",
    "price": 16000,
    "rarity": 3,
    "shops": [
      "arkan"
    ],
    "loot": "werkzeug",
    "tier": "elite"
  },
  {
    "id": "IX-C23",
    "price": 13000,
    "rarity": 3,
    "shops": [
      "arkan"
    ],
    "loot": "werkzeug",
    "tier": "elite"
  },
  {
    "id": "IX-A11",
    "price": 8500,
    "rarity": 3,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "elite"
  },
  {
    "id": "IX-A20",
    "price": 4000,
    "rarity": 2,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "normal"
  },
  {
    "id": "IX-B01",
    "price": 6000,
    "rarity": 2,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "normal"
  },
  {
    "id": "IX-B16",
    "price": 20000,
    "rarity": 3,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-A05",
    "price": 9000,
    "rarity": 3,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "elite"
  },
  {
    "id": "IX-A07",
    "price": 4000,
    "rarity": 2,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "normal"
  },
  {
    "id": "IX-A15",
    "price": 5000,
    "rarity": 2,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "normal"
  },
  {
    "id": "IX-A17",
    "price": 3500,
    "rarity": 2,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "normal"
  },
  {
    "id": "IX-B06",
    "price": 16000,
    "rarity": 3,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-B07",
    "price": 15000,
    "rarity": 3,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-B12",
    "price": 17000,
    "rarity": 3,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-B13",
    "price": 21000,
    "rarity": 3,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-C05",
    "price": 15000,
    "rarity": 3,
    "shops": [
      "arkan"
    ],
    "loot": "werkzeug",
    "tier": "elite"
  },
  {
    "id": "IX-A06",
    "price": 5000,
    "rarity": 2,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "normal"
  },
  {
    "id": "IX-A08",
    "price": 11000,
    "rarity": 3,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "elite"
  },
  {
    "id": "IX-A09",
    "price": 12500,
    "rarity": 3,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "elite"
  },
  {
    "id": "IX-A10",
    "price": 5500,
    "rarity": 2,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "normal"
  },
  {
    "id": "IX-A13",
    "price": 8000,
    "rarity": 3,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "elite"
  },
  {
    "id": "IX-A18",
    "price": 9500,
    "rarity": 3,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "elite"
  },
  {
    "id": "IX-B02",
    "price": 19000,
    "rarity": 3,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-B04",
    "price": 22500,
    "rarity": 3,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-B10",
    "price": 18000,
    "rarity": 3,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-B11",
    "price": 13000,
    "rarity": 3,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-B18",
    "price": 21000,
    "rarity": 3,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-B21",
    "price": 24000,
    "rarity": 3,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-D06",
    "price": 37500,
    "rarity": 4,
    "shops": [
      "arkan"
    ],
    "loot": "werkzeug",
    "tier": "boss"
  },
  {
    "id": "IX-A14",
    "price": 4500,
    "rarity": 2,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "normal"
  },
  {
    "id": "IX-A24",
    "price": 22500,
    "rarity": 4,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "boss"
  },
  {
    "id": "IX-B08",
    "price": 17000,
    "rarity": 3,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-B22",
    "price": 50000,
    "rarity": 4,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "boss"
  },
  {
    "id": "IX-C16",
    "price": 30000,
    "rarity": 4,
    "shops": [
      "arkan"
    ],
    "loot": "werkzeug",
    "tier": "boss"
  },
  {
    "id": "IX-C19",
    "price": 42500,
    "rarity": 4,
    "shops": [
      "arkan"
    ],
    "loot": "werkzeug",
    "tier": "boss"
  },
  {
    "id": "IX-A01",
    "price": 6000,
    "rarity": 3,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "elite"
  },
  {
    "id": "IX-A02",
    "price": 7000,
    "rarity": 3,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "elite"
  },
  {
    "id": "IX-B03",
    "price": 42500,
    "rarity": 4,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "boss"
  },
  {
    "id": "IX-D01",
    "price": 47500,
    "rarity": 4,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "boss"
  },
  {
    "id": "IX-A16",
    "price": 27500,
    "rarity": 4,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "boss"
  },
  {
    "id": "IX-A19",
    "price": 10000,
    "rarity": 3,
    "shops": [
      "hextech"
    ],
    "loot": "werkzeug",
    "tier": "elite"
  },
  {
    "id": "IX-B09",
    "price": 14000,
    "rarity": 3,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "elite"
  },
  {
    "id": "IX-B15",
    "price": 9000,
    "rarity": 2,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "normal"
  },
  {
    "id": "IX-B24",
    "price": 62500,
    "rarity": 4,
    "shops": [
      "ruestung"
    ],
    "loot": "ruestung",
    "tier": "boss"
  },
  {"id":"IX-C06","price":11000,"rarity":3,"shops":["arkan"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-C20","price":17500,"rarity":3,"shops":["arkan"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-C21","price":47500,"rarity":4,"shops":["arkan"],"loot":"werkzeug","tier":"boss"},
  {"id":"IX-D03","price":40000,"rarity":4,"shops":["arkan"],"loot":"werkzeug","tier":"boss"} ,
  {"id":"IX-D08","price":20000,"rarity":3,"shops":["arkan"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-C03","price":45000,"rarity":4,"shops":["arkan"],"loot":"werkzeug","tier":"boss"},
  {"id":"IX-C04","price":32500,"rarity":4,"shops":["arkan"],"loot":"werkzeug","tier":"boss"},
  {"id":"IX-C02","price":14000,"rarity":3,"shops":["arkan"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-B20","price":15000,"rarity":3,"shops":["ruestung"],"loot":"ruestung","tier":"elite"},
  {"id":"IX-D02","price":21000,"rarity":3,"shops":["arkan"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-D05","price":27500,"rarity":3,"shops":["hextech"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-D04","price":24000,"rarity":3,"shops":["natur","arkan"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-C07","price":9000,"rarity":3,"shops":["arkan"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-C08","price":12000,"rarity":3,"shops":["arkan"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-C09","price":37500,"rarity":4,"shops":["arkan"],"loot":"werkzeug","tier":"boss"},
  {"id":"IX-C10","price":10000,"rarity":3,"shops":["arkan"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-C17","price":14000,"rarity":3,"shops":["arkan"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-C25","price":32500,"rarity":4,"shops":["arkan"],"loot":"werkzeug","tier":"boss"} ,
  {"id":"IX-C18","price":35000,"rarity":4,"shops":["arkan"],"loot":"werkzeug","tier":"boss"},
  {"id":"IX-C24","price":17000,"rarity":3,"shops":["arkan"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-A22","price":6000,"rarity":2,"shops":["hextech"],"loot":"werkzeug","tier":"normal"},
  {"id":"IX-A23","price":12500,"rarity":3,"shops":["hextech"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-A21","price":10000,"rarity":3,"shops":["hextech"],"loot":"werkzeug","tier":"elite"},
  {"id":"IX-F01","price":57500,"rarity":4,"shops":[],"loot":"waffe","tier":"boss"},
  {"id":"IX-F02","price":42500,"rarity":4,"shops":[],"loot":"waffe","tier":"boss"},
  {"id":"IX-F03","price":62500,"rarity":4,"shops":[],"loot":"waffe","tier":"boss"},
  {"id":"IX-F04","price":47500,"rarity":4,"shops":[],"loot":"waffe","tier":"boss"},
  {"id":"IX-F05","price":70000,"rarity":4,"shops":[],"loot":"waffe","tier":"boss"},
  {"id":"IX-F06","price":65000,"rarity":4,"shops":[],"loot":"waffe","tier":"boss"},
  {"id":"IX-F07","price":50000,"rarity":4,"shops":[],"loot":"waffe","tier":"boss"},
  {"id":"IX-F08","price":55000,"rarity":4,"shops":[],"loot":"waffe","tier":"boss"},
  {"id":"IX-F09","price":52500,"rarity":4,"shops":[],"loot":"waffe","tier":"boss"},
  {"id":"IX-F10","price":75000,"rarity":4,"shops":[],"loot":"waffe","tier":"boss"},
  {"id":"IX-F11","price":82500,"rarity":4,"shops":[],"loot":"waffe","tier":"boss"}
];
// Legendäre Questgegenstände (05_erwerb_hostabgleich.csv): nie Händler/Zufallsbeute, nur Questwahl oder Midnight Obscura.
const questOnly=["IX-A04", "IX-A16", "IX-A24", "IX-B03", "IX-B22", "IX-B23", "IX-B24", "IX-C01", "IX-C03", "IX-C04", "IX-C09", "IX-C11", "IX-C13", "IX-C16", "IX-C18", "IX-C19", "IX-C21", "IX-C25", "IX-C28", "IX-C30", "IX-D01", "IX-D03", "IX-D06", "IX-D09", "IX-D10", "IX-F01", "IX-F02", "IX-F03", "IX-F04", "IX-F05", "IX-F06", "IX-F07", "IX-F08", "IX-F09", "IX-F10", "IX-F11", "IX-H07", "IX-H09", "IX-H10"];
const routed=candidates.filter(x=>!questOnly.includes(x.id));
const ids=candidates.map(x=>x.id);
const sortedIds=[...ids].sort();
const shopIds=shop=>routed.filter(x=>x.shops.includes(shop)).map(x=>x.id).sort();
const lootIds=type=>routed.filter(x=>x.loot===type).map(x=>x.id).sort();
const routes=Object.fromEntries(routed.map(x=>[x.id,{shops:x.shops,type:x.loot,min:x.rarity,rank:x.rarity-2,price:x.price}]));
module.exports={candidates,routed,questOnly,ids,sortedIds,shopIds,lootIds,routes};
