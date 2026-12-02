"use strict";
// Generated from the original wardrobe paintings. Boxes use the same full-body pose.
Object.assign(wardrobeBodies.li, {
  "cappedHead": [
    "li-capped-head",
    382,
    117,
    237,
    180
  ],
  "bareLegs": [
    "bare-shins",
    390,
    1192,
    239,
    330
  ]
});
const wardrobePaintings = {
  "ankle-boots": {"layers":[["ankle-boots-left-leg",387,1191,87,327],["ankle-boots-right-leg",541,1191,87,327]],"overNarrow":[["ankle-boots-left-leg-front",387,1314,87,204],["ankle-boots-right-leg-front",541,1314,87,204]]},
  "clean-silk": {"poses":{"carry":[["clean-silk-carry",302,283,422,574]]},"wrist":[403,563]},
  "clogs": {"layers":[["clogs-left-leg",388,1191,84,327],["clogs-right-leg",542,1191,84,327]]},
  "dust-robe": {"poses":{"carry":[["dust-robe-carry",296,283,437,574]]},"layers":[["dust-robe-relaxed",302,283,431,612]],"wrist":[402,563]},
  "formal-skirt": {"layers":[["formal-skirt",247,511,530,929]]},
  "fujin": {"behind":[["fujin-piece",399,38,215,239]],"capped":true,"layers":[["fujin-piece-front",399,38,215,118]]},
  "fur-boots": {"layers":[["fur-boots-left-leg",370,1191,121,327],["fur-boots-right-leg",522,1191,123,327]],"overNarrow":[["fur-boots-left-leg-front",370,1298,121,220],["fur-boots-right-leg-front",522,1298,123,220]]},
  "gaiters": {"layers":[["gaiters",330,511,356,919]],"tucked":{"tall-boots":[["gaiters-in-tall-boots",330,511,356,919]],"ankle-boots":[["gaiters-in-ankle-boots",330,511,356,919]],"fur-boots":[["gaiters-in-fur-boots",330,511,356,919]]}},
  "gourd": {"pose":"carry","grip":["gourd-held",-7,-60,118,172]},
  "hemp-coat": {"poses":{"carry":[["hemp-coat-carry",298,283,436,617]]},"layers":[["hemp-coat-relaxed",303,283,430,617]],"wrist":[402,564]},
  "hood": {"capped":true,"layers":[["hood-piece",398,36,221,242]]},
  "jade-pin": {"layers":[["jade-pin-piece",401,76,190,34],["li-hair-lock",437,52,117,81]]},
  "letter": {"pose":"carry","grip":["letter-held",-3,-128,148,146]},
  "plum-sprig": {"pose":"carry","grip":["plum-sprig-held",-5,-142,105,160]},
  "quilt-pants": {"layers":[["quilt-pants",312,511,401,902]]},
  "rain-cape": {"poses":{"carry":[["rain-cape-carry",297,283,433,617]]},"layers":[["rain-cape-relaxed",304,283,423,604]],"wrist":[401,563]},
  "reed-basket": {"pose":"carry","grip":["reed-basket-held",-5,-52,150,160]},
  "ribbon": {"behind":[["ribbon-piece",379,52,136,229]],"layers":[["ribbon-piece-front",398,52,117,66]]},
  "rolled-hemp": {"layers":[["rolled-hemp",339,511,346,815]]},
  "round-robe": {"poses":{"carry":[["round-robe-carry",298,283,432,615]]},"layers":[["round-robe-relaxed",300,283,426,602]],"wrist":[414,564]},
  "silk-slippers": {"layers":[["silk-slippers-left-leg",387,1191,85,327],["silk-slippers-right-leg",541,1191,85,327]]},
  "socks": {"layers":[["socks-left-leg",386,1191,87,327],["socks-right-leg",541,1191,87,327]]},
  "staff": {"pose":"carry","grip":["staff-held",-8,-125,95,190],"continuation":["staff-shaft",60,63,16,889]},
  "straw-hat": {"behind":[["straw-hat-piece",313,31,398,181]],"capped":true,"layers":[["straw-hat-piece-front",313,31,398,154]]},
  "straw-shoes": {"layers":[["straw-shoes-left-leg",386,1191,89,327],["straw-shoes-right-leg",538,1191,91,327]]},
  "tall-boots": {"layers":[["tall-boots-left-leg",392,1191,76,327],["tall-boots-right-leg",546,1191,77,327]],"overNarrow":[["tall-boots-left-leg-front",392,1237,76,281],["tall-boots-right-leg-front",546,1237,76,281]]},
  "thin-robe": {"poses":{"carry":[["thin-robe-carry",291,283,434,574]]},"wrist":[402,564]},
  "travel-robe": {"poses":{"carry":[["travel-robe-carry",295,283,435,617]]},"layers":[["travel-robe-relaxed",301,283,428,602]],"wrist":[401,563]},
  "wide-pants": {"layers":[["wide-pants",230,511,563,926]]},
  "winged-hat": {"capped":true,"layers":[["winged-hat-piece",300,18,425,145]]},
  "wrap-skirt": {"layers":[["wrap-skirt",264,511,523,905]]},
  "wugou": {"pose":"carry","grip":["wugou-held",-54,-86,176,214]}
};
for (const [id, painting] of Object.entries(wardrobePaintings)) {
  const fit = wardrobeBodies.li.fits[id] || {};
  wardrobeBodies.li.fits[id] = { ...fit, ...painting, poses: { ...fit.poses, ...painting.poses } };
}

// W05. All boxes retain their position on the original 1024 × 1536 figure.
// Only the near-side sleeve, grip and case change when the hand changes.
const wardrobeStudy = wardrobeBodies.li.fits;
const thinCenter = ["w05-thin-center",540,284,205,610];
const coatCenter = ["w05-coat-center",540,284,230,748];
const wugouInRightHand = ["w05-wugou-in-hand",222,437,310,469];
wardrobeStudy.wugou.grip = ["w05-wugou-in-hand",-180,-127,310,469];
wardrobeStudy["thin-robe"].layers = [thinCenter,["w05-thin-side",280,284,260,610]];
wardrobeStudy["thin-robe"].poses.wugou = [thinCenter,["w05-thin-grip",218,284,322,324],wugouInRightHand];
wardrobeStudy["dust-robe"].layers = [coatCenter,["w05-coat-side",218,284,322,748]];
wardrobeStudy["dust-robe"].poses.wugou = [coatCenter,["w05-coat-grip",218,284,322,748],wugouInRightHand];
