"use strict";

// A poet selects a scene and a set of rules. Art is indexed separately by body and item.
const wardrobeParts = [
  { key: "top", label: "상의·겉옷", zone: "몸통", items: [
    ["thin-robe", "땀이 밴 얇은 홑옷", "얇은 옷깃에 땀이 배어 색이 조금 짙다."],
    ["dust-robe", "마른 검은 먼지가 밴 흰 여행 겹포", "흰 바탕이 보이는 깊은 여밈. 주름 사이에 검은 모래가 끼었다."],
    ["travel-robe", "먼지와 술자국이 남은 길옷", "옆트임 위로 마른 술자국과 길 먼지, 어깨에는 방금 내린 비."],
    ["round-robe", "좁은 소매의 둥근깃 겹포", "손목에서 좁아지는 소매와 둥글게 닫히는 옷깃."],
    ["hemp-coat", "가벼운 삼베 맞깃옷", "성긴 삼실과 마주 여미는 두 옷깃."],
    ["clean-silk", "얼룩 없는 흰 비단 홑포", "얇고 매끈한 흰 비단에 옅은 윤기가 돈다."],
    ["rain-cape", "볏짚 도롱이", "층층이 엮은 짚 끝을 타고 빗물이 빠진다."],
  ]},
  { key: "bottom", label: "하의", zone: "허리와 다리", items: [
    ["fine-skirt", "가는 주름 홑치마", "가는 세로 주름이 가볍게 퍼진다."],
    ["wrap-skirt", "옆으로 여미는 넓은 홑치마", "넓은 한 겹의 폭을 겹쳐 옆에서 묶는다."],
    ["formal-skirt", "금실을 두른 무거운 의례용 겹치마", "여러 겹의 단에 금실 장식을 둘렀다."],
    ["rolled-hemp", "발목을 접어 올린 삼베 바지", "접어 올린 단 안에 삼실의 결이 보인다."],
    ["wide-pants", "통 넓은 천바지", "넉넉한 통과 부드러운 천 주름."],
    ["gaiters", "행전을 감은 바지", "종아리에 천을 감아 바짓단을 고정했다."],
    ["quilt-pants", "두꺼운 누비 바지", "솜을 넣고 누벼 바짓단까지 두껍다."],
  ]},
  { key: "feet", label: "신발·버선", zone: "발", items: [
    ["socks", "버선만 신은 발", "흰 천이 발등을 감싼다. 겉에 신을 덧대지 않았다."],
    ["straw-shoes", "엮은 풀신", "꼰 풀 줄기와 엮은 밑창의 결이 드러난다."],
    ["silk-slippers", "밑창이 얇은 실내용 자수 비단신", "꽃실이 놓인 갑피 아래로 얇은 밑창이 보인다."],
    ["clogs", "단단한 나막신", "나뭇결이 이어지는 굽 높은 통밑창."],
    ["ankle-boots", "발목 가죽신", "발목까지 감싸는 짧은 가죽 목."],
    ["tall-boots", "목 긴 장화", "종아리 위로 높이 올라오는 긴 신목."],
    ["fur-boots", "털 안감을 댄 방한신", "도톰한 털이 신목 안쪽으로 비친다."],
  ]},
  { key: "hair", label: "머리 장식", zone: "머리", items: [
    ["gold-pin", "두 갈래 금비녀", "금빛 두 갈래가 쪽진 머리를 가로지른다."],
    ["jade-pin", "봉오리 모양 옥비녀", "옥을 깎아 만든 매끈한 꽃봉오리."],
    ["ribbon", "천 댕기", "부드러운 천 끝이 머리 뒤로 떨어진다."],
    ["hood", "귀를 덮는 겹천 두건", "두 겹 천이 귀와 목 뒤까지 닿는다."],
    ["fujin", "각 잡힌 복건", "검은 천을 접어 반듯하게 세운 모서리."],
    ["straw-hat", "삿갓", "넓게 기운 챙 끝에 빗방울이 맺힌다."],
    ["winged-hat", "양옆에 긴 날개가 달린 관복용 복두", "관모 양옆으로 가늘고 긴 날개가 뻗었다."],
  ]},
  { key: "hand", label: "손에 드는 소품", zone: "손", items: [
    ["wugou", "오나라 보검(오구)", "손에 무게가 실리는 오나라의 검."],
    ["staff", "대나무 지팡이", "단단한 마디와 매끈하게 닳은 손잡이."],
    ["letter", "접은 서찰", "눌린 접힌 선과 얇은 종이의 모서리."],
    ["gourd", "술 호리병", "목에 끈을 두른, 손때 묻은 호리병."],
    ["plum-sprig", "푸른 매실 가지", "작은 푸른 열매가 잎 사이에 달렸다."],
    ["fan", "둥근 부채", "팽팽하게 당긴 비단과 가느다란 대나무 손잡이."],
    ["reed-basket", "어린 갈대순을 담은 대나무 바구니", "엮은 대 사이로 짧은 갈대순이 보인다."],
  ]},
];
// Product art is shared by every body. Wearing plates are registered per figure.
const wardrobeProducts = {
  "thin-robe": "w05-thin-product",
  "dust-robe": "w05-coat-product",
  "travel-robe": "travel-robe-preview",
  "round-robe": "round-robe-preview",
  "hemp-coat": "hemp-coat-preview",
  "rain-cape": "rain-cape-preview",
  "socks": "socks-pair",
  "gold-pin": "gold-pin",
  "fan": "fan",
  "straw-shoes": "straw-shoes-pair",
  "silk-slippers": "silk-slippers-pair",
  "clogs": "clogs-pair",
  "ankle-boots": "ankle-boots-pair",
  "tall-boots": "tall-boots-pair",
  "fur-boots": "fur-boots-pair",
  "jade-pin": "jade-pin-piece",
  "ribbon": "ribbon-piece",
  "hood": "hood-piece",
  "fujin": "fujin-piece",
  "straw-hat": "straw-hat-piece",
  "winged-hat": "winged-hat-piece",
  "wugou": "wugou-piece",
  "staff": "staff-piece",
  "letter": "letter-piece",
  "gourd": "gourd-piece",
  "plum-sprig": "plum-sprig-piece",
  "reed-basket": "reed-basket-piece"
};
const wardrobeItems = new Map(wardrobeParts.flatMap(part =>
  part.items.map(([id, name, texture]) => [id, { id, part: part.key, name, texture, product: wardrobeProducts[id] || id }])
));
const wardrobeScenes = {
  li: {
    poet: "이청조", title: "점강순", row: 29, role: "그네에서 막 내려온 젊은 이청조", body: "li",
    excerpt: "薄汗輕衣透。\n見客入來，襪剗金釵溜。",
    translation: "옅은 땀이 얇은 옷에 배어든다.\n손님이 들어오는 것을 보고, 버선발로 금비녀 흘리며 달아난다.",
    context: "금비녀가 미끄러지기 직전, 그네 곁에 선 모습입니다.",
    supplement: "옷의 색과 치마 주름은 게임의 복식 설정입니다. 매실은 다음 문가 장면에 등장합니다.",
    example: {top:"thin-robe", bottom:"fine-skirt", feet:"socks", hair:"gold-pin", hand:null},
    required: {"thin-robe":"「薄汗輕衣透」 옅은 땀이 밴 옷깃을 살펴보세요.", socks:"「襪剗」은 신발을 벗고 버선만 신은 발입니다.", "gold-pin":"「金釵溜」의 비녀가 아직 머리에 있는 순간입니다."},
    conflicts: {"formal-skirt":"금실을 두른 무거운 예복은 막 그네를 타고 내린 차림과 어울리지 않습니다.", "plum-sprig":"매실은 그네에서 내려온 뒤 문가에서 만납니다."},
  },
  qin: {
    poet:"진관", title:"어가오", row:8, role:"회하를 건넌 나그네", body:"qin",
    excerpt:"飛沙四面連天卷。\n素衣一任緇塵染。", translation:"사방에서 모래바람이 하늘까지 휘몰아친다.\n흰옷이 검은 먼지에 물드는 것도 그대로 내버려 둔다.",
    context:"회하 건너편에서 마른 모래가 휘몰아칩니다.", supplement:"겹포와 두건은 추위를 표현한 차림입니다. 접은 서찰은 진관의 기준 원화에서 가져왔습니다.",
    example:{top:"dust-robe",bottom:"wide-pants",feet:"ankle-boots",hair:"hood",hand:"letter"},
    required:{"dust-robe":"「素衣一任緇塵染」에서 흰옷에 남은 흔적을 찾아보세요."},
    conflicts:{"clean-silk":"흰 비단은 깨끗합니다. 회하의 검은 먼지가 낀 옷을 찾아보세요."},
  },
  lu: {
    poet:"육유",title:"검문도중우미우",row:18,role:"나귀를 타고 검문관에 드는 시인",body:"lu",
    excerpt:"衣上征塵雜酒痕，\n細雨騎驢入劍門。",translation:"옷에는 먼 길을 떠돌며 묻은 먼지와 술자국이 뒤섞여 있고,\n가랑비를 맞으며 나귀를 타고 검문관으로 들어간다.",
    context:"마른 여행 자국 위로 가랑비가 내립니다.", supplement:"행전과 삿갓은 산길을 표현한 설정입니다. 삿갓을 벗거나 호리병을 들 수 있습니다.",
    example:{top:"travel-robe",bottom:"gaiters",feet:"tall-boots",hair:"straw-hat",hand:null},
    required:{"travel-robe":"「衣上征塵雜酒痕」의 먼지와 술자국이 모두 옷에 남아 있어야 합니다."},
    conflicts:{"silk-slippers":"밑창이 얇은 실내용 비단신은 가랑비 내리는 산길에 맞지 않습니다."},
  },
  xin: {
    poet:"신기질",title:"수룡음",row:23,role:"해 질 무렵 누각에 오른 나그네",body:"xin",
    excerpt:"把吳鉤看了，欄干拍遍，",translation:"오나라 보검을 손에 쥐어 보고, 난간을 온통 손바닥으로 치건만,",
    context:"서풍이 부는 누각에서 손에 든 것을 살핍니다.",supplement:"좁은 소매 겹포는 나그네의 차림을 보충한 설정입니다. 옥비녀는 먼 산의 비유이고 붉은 수건은 눈물을 닦아 줄 이를 가리킵니다.",
    example:{top:"round-robe",bottom:"wide-pants",feet:"ankle-boots",hair:"fujin",hand:"wugou"},
    required:{wugou:"「把吳鉤看了」에서 화자가 손에 쥐고 바라보는 물건을 찾아보세요."},
    conflicts:{"jade-pin":"옥비녀는 멀리 보이는 산봉우리의 비유입니다."},
  },
  su: {
    poet:"소식",title:"혜숭춘강만경",row:13,role:"봄 강가를 걷는 시인",body:"su",
    excerpt:"春江水暖鴨先知 。",translation:"봄 강물 따뜻해진 줄은 오리가 먼저 안다네.",
    context:"따뜻해진 봄 강가를 가볍게 걸어갑니다.",supplement:"보조 단서 〈정풍파〉 · 竹杖芒鞋輕勝馬。 대나무 지팡이에 풀신을 신으니 말보다도 발걸음이 가볍다. 이 구절에서 강가를 걷는 풀신 차림을 가져왔습니다.",
    example:{top:"hemp-coat",bottom:"rolled-hemp",feet:"straw-shoes",hair:"fujin",hand:"staff"},
    required:{"straw-shoes":"〈정풍파〉의 「竹杖芒鞋輕勝馬」에서 芒鞋는 풀을 엮은 신입니다."},
    conflicts:{"fur-boots":"털 안감 방한신은 봄 강가의 가벼운 걸음과 맞지 않습니다."},
  },
};
function judgeWardrobe(sceneId, outfit) {
  const scene = wardrobeScenes[sceneId];
  const worn = wardrobeParts.map(part => outfit[part.key]).filter(id => wardrobeItems.has(id));
  for (const id of worn) {
    const owner = Object.values(wardrobeScenes).find(other => other !== scene && Object.hasOwn(other.required, id));
    if (owner) return {ok:false, kind:"foreign", id, hint:owner.poet + "의 〈" + owner.title + "〉에 쓰는 ‘" + wardrobeItems.get(id).name + "’ 대신 다른 아이템을 골라 보세요."};
  }
  for (const id of worn)
    if (scene.conflicts[id]) return {ok:false, kind:"conflict", id, hint:scene.conflicts[id]};
  for (const [id, hint] of Object.entries(scene.required))
    if (outfit[wardrobeItems.get(id).part] !== id) return {ok:false, kind:"missing", id, hint};
  return {ok:true};
}

const wardrobeMentors = {
  li: {
    success:"쉿. 신발 챙기다간 들켜. 비녀는… 나중에 찾지 뭐.",
    wearing:{fan:"부채도 챙겼네. 한 번만 부쳐 줘. 옷깃이 아직 축축해."},
    correction:{"plum-sprig":"매실은 문가에 가야 있어. 우리 아직 그네 옆이잖아.", "thin-robe":"옷깃 좀 봐. 그네 몇 번 탔다고 벌써 땀이 배었지?", "gold-pin":"머리에 손 좀 대 봐. 아까부터 비녀가 자꾸 미끄러지네.",socks:"그날 내 발이 어땠는지 다시 봐.", "winter-coat":"그걸 입고 그네를 타겠다고?"},
  },
  qin:{success:"회하가 내게 준 기념품이야. 털면 또 붙더군.",correction:{"clean-silk":"옷이 그렇게 깨끗해? 저 모래바람을 뚫고 왔는데?"}},
  lu:{success:"소맷자락 좀 보게. 어디서 한잔했는지 옷이 먼저 일러 주네.",wearing:{gourd:"호리병은 잘 닫았지? 옷깃에 자국이 하나 더 생기겠어."}},
  xin:{success:"그 검 맞네. 난간을 하도 두드려서 손바닥이 아직 얼얼해."},
  su:{success:"발이 한결 가볍지? 오리 있는 데까지만 더 걸어 보세.",wearing:{staff:"지팡이도 챙겼네. 천천히 가자. 오리보다 우리가 늦은 건 진작 알았으니.", "reed-basket":"벌써 갈대순을 봤어? 나는 오리만 보느라 발밑을 놓쳤네."}},
};
function wardrobeReaction(sceneId, outfit, verdict) {
  const mentor = wardrobeMentors[sceneId];
  if (verdict.ok) return mentor.wearing?.[outfit.hand] || mentor.success;
  if (sceneId === "xin" && verdict.id === "gold-pin" && outfit.hand === "wugou")
    return "그 비녀는 이청조가 찾고 있을걸. 내 머리에서 빼서 돌려주게.";
  return mentor.correction?.[verdict.id] || "";
}
