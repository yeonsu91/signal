"use strict";

// Coordinates use the original 1024 × 1536 pose. Each additional body supplies its own fit.
function liTop(name) {
  const upper = pose => [name+"-"+pose,280,284,465,610];
  return {
    layers:[upper("relaxed")],
    poses:{fan:[upper("holding"),[name+"-holding-fan",289,337,190,268],
      [name+"-holding-fingers",386,502,90,91]]},
  };
}
const wardrobeBodies = {
  li: {
    size: [1024,1536],
    head:["li-fixed-head",355,0,280,297], feet:"li-bare-feet",
    defaults:{top:"clean-silk",bottom:"fine-skirt",feet:null,hair:null,hand:null},
    fits:{
      "clean-silk": liTop("ivory"),
      "fine-skirt": {layers:[["li-skirt",0,0,1024,1536]]},
      "thin-robe": liTop("orchid"),
      socks:{layers:[["sock-left",389,1368,74,153],["sock-right",557,1368,74,153]]},
      "gold-pin":{layers:[["gold-pin",395,86,198,40,-7],["li-hair-lock",437,52,117,81]]},
      fan:{pose:"fan"},
    },
    zones:{
      hair:[[345,0,322,285]],top:[[327,285,373,407]],bottom:[[355,676,321,637]],
      feet:[[305,1298,410,238]],hand:[[170,674,210,266],[645,674,222,266],[361,452,153,171]],
    },
  },
};
const wardrobeAsset = id => "art/wardrobe/" + id + ".webp";
const legacyWardrobe = {
  top:["thin-robe","winter-coat",null,null],bottom:["fine-skirt","wide-pants"],
  feet:["silk-slippers","socks"],hair:["ribbon","gold-pin"],hand:[null,"letter",null],
};
function restoreWardrobe(body, snapshot) {
  const outfit = {...body.defaults};
  for (const [index, part] of wardrobeParts.entries()) {
    const id = Array.isArray(snapshot) ? legacyWardrobe[part.key][snapshot[index]] : snapshot?.[part.key];
    if (id === null && body.defaults[part.key] === null) outfit[part.key] = null;
    else if (body.fits[id] && wardrobeItems.get(id)?.part === part.key) outfit[part.key] = id;
  }
  return outfit;
}
