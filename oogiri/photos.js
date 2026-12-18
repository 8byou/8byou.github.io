// 8秒大喜利の写真の一覧。
// すべて出典ページ（page）で、パブリックドメインと確かめたもの（2026-12-18）。
//   org: "fws" = 米国魚類野生生物局（USFWS）。各ページに「Media Usage Rights/License: Public Domain」
//        "ars" = 米国農務省 農業研究局（USDA ARS）。画像ギャラリーは「特に書いていなければパブリックドメイン」で、
//                ARSのクレジットを入れるよう求めている（https://www.ars.usda.gov/oc/images/copyright/）
//        "met" = メトロポリタン美術館のオープンアクセス（CC0、パブリックドメイン）。浮世絵・絵画。2026-12-18に本人が選んだ12点
//   credit は出典ページの「Photo By/Credit」の名前（絵は作者名）。共有画像の右下にも入る。
// 写真ファイルは photos/<id>.jpg（960x720）。作り方は tools/oogiri/crop.py。
// 写真を足すときは、人の顔が写っていないことも確かめる（実在の人をからかう投稿にならないように）。人を入れるときは昔の絵にする。
window.PHOTOS = [
  { id: "fox", alt: "あくびをするキツネ", credit: "Lisa Hupp/USFWS", page: "https://www.fws.gov/media/red-fox-yawning", org: "fws" },
  { id: "ferret", alt: "クロアシイタチの子ども", credit: "Ryan Moehring/USFWS", page: "https://www.fws.gov/media/black-footed-ferret-kit-1", org: "fws" },
  { id: "duck", alt: "こちらを見るハシビロガモ", credit: "Steve Hillebrand/USFWS", page: "https://www.fws.gov/media/how-cute-am-i", org: "fws" },
  { id: "albatross", alt: "ひなにエサをあげるアホウドリ", credit: "Kristy Lapenta/USFWS", page: "https://www.fws.gov/media/laysan-lovesong-8", org: "fws" },
  { id: "owl", alt: "枝にとまるフクロウ", credit: "USFWS", page: "https://www.fws.gov/media/barred-owl-6", org: "fws" },
  { id: "bison", alt: "バイソンの子ども", credit: "Steve Hillebrand/USFWS", page: "https://www.fws.gov/media/bison-calf", org: "fws" },
  { id: "rat", alt: "手のひらにのるカンガルーネズミ", credit: "Joanna Gilkeson/USFWS", page: "https://www.fws.gov/media/stephens-kangaroo-rat-1", org: "fws" },
  { id: "moose", alt: "雪の中のヘラジカ", credit: "Tom Koerner/USFWS", page: "https://www.fws.gov/media/moose-snow-seedskadee-refuge", org: "fws" },
  { id: "pronghorn", alt: "草原のプロングホーン", credit: "Ryan Hagerty/USFWS", page: "https://www.fws.gov/media/peninsular-pronghorn", org: "fws" },
  { id: "goats", alt: "囲いの中のヤギたち", credit: "Nathan Hurner/USFWS", page: "https://www.fws.gov/media/goats-conservation", org: "fws" },
  { id: "dogbox", alt: "段ボールをかぐ黒い犬", credit: "USFWS", page: "https://www.fws.gov/media/dog-detects-wildlife", org: "fws" },
  { id: "dogcar", alt: "車の中で外を見る黒い犬", credit: "Kris Pacheco/USFWS", page: "https://www.fws.gov/media/wildlife-inspector-canine-dock-1", org: "fws" },
  { id: "hpuffin", alt: "正面からのツノメドリ", credit: "Lisa Hupp/USFWS", page: "https://www.fws.gov/media/horned-puffin-8", org: "fws" },
  { id: "tpuffin", alt: "魚をくわえたエトピリカ", credit: "Arthur Kettle/USFWS", page: "https://www.fws.gov/media/tufted-puffin-fish-its-beak", org: "fws" },
  { id: "pika", alt: "岩の上のナキウサギ", credit: "Chris Kennedy", page: "https://www.fws.gov/media/american-pika-0", org: "fws" },
  { id: "badgers", alt: "草むらのアナグマの子ども", credit: "Mary \"Karlie\" Carlson/USFWS", page: "https://www.fws.gov/media/pair-young-badgers", org: "fws" },
  { id: "prairiedog", alt: "立って食べるプレーリードッグ", credit: "Tom Koerner/USFWS", page: "https://www.fws.gov/media/standing-white-tailed-prairie-dog", org: "fws" },
  { id: "lynx", alt: "オオヤマネコの子ども", credit: "James Weliver/USFWS", page: "https://www.fws.gov/media/canada-lynx-kitten-4", org: "fws" },
  { id: "bobcat", alt: "暗がりのボブキャット", credit: "Steve Hillebrand/USFWS", page: "https://www.fws.gov/media/bobcat-laguna-atascosa-national-wildlife-refuge", org: "fws" },
  { id: "ponies", alt: "顔を寄せ合うポニー", credit: "Steve Hillebrand/USFWS", page: "https://www.fws.gov/media/horse-talk", org: "fws" },
  { id: "manatee", alt: "2頭のマナティー", credit: "Jim P. Reid", page: "https://www.fws.gov/media/west-indian-manatee-7", org: "fws" },
  { id: "cranes", alt: "夕焼けの水辺のツルたち", credit: "Ryan Hagerty/USFWS", page: "https://www.fws.gov/media/sunset-bosque-del-apache-national-wildlife-refuge", org: "fws" },
  { id: "fishmonger", alt: "キセルをくわえた男（写楽）", credit: "東洲斎写楽／メトロポリタン美術館", page: "https://www.metmuseum.org/art/collection/search/37182", org: "met" },
  { id: "stare", alt: "目をむく男（写楽）", credit: "東洲斎写楽／メトロポリタン美術館", page: "https://www.metmuseum.org/art/collection/search/37330", org: "met" },
  { id: "reader", alt: "大きな紙を読む男（写楽）", credit: "東洲斎写楽／メトロポリタン美術館", page: "https://www.metmuseum.org/art/collection/search/37365", org: "met" },
  { id: "pair", alt: "顔を寄せ合う2人（写楽）", credit: "東洲斎写楽／メトロポリタン美術館", page: "https://www.metmuseum.org/art/collection/search/37372", org: "met" },
  { id: "wrapping", alt: "うずくまって包みを作る男（国貞）", credit: "歌川国貞／メトロポリタン美術館", page: "https://www.metmuseum.org/art/collection/search/633302", org: "met" },
  { id: "bending", alt: "前かがみの男（豊国）", credit: "歌川豊国／メトロポリタン美術館", page: "https://www.metmuseum.org/art/collection/search/39584", org: "met" },
  { id: "connoisseurs", alt: "絵をのぞきこむ人たち（ボワイー）", credit: "ボワイー／メトロポリタン美術館", page: "https://www.metmuseum.org/art/collection/search/360119", org: "met" },
  { id: "beggars", alt: "寄り集まった人たち（ボワイー）", credit: "ボワイー／メトロポリタン美術館", page: "https://www.metmuseum.org/art/collection/search/394903", org: "met" },
  { id: "brawl", alt: "けんかする男たち（ブラウエル）", credit: "ブラウエル／メトロポリタン美術館", page: "https://www.metmuseum.org/art/collection/search/435808", org: "met" },
  { id: "lovesick", alt: "恋わずらいの娘（ステーン）", credit: "ヤン・ステーン／メトロポリタン美術館", page: "https://www.metmuseum.org/art/collection/search/437748", org: "met" },
  { id: "grapple", alt: "つかみ合う2人（ボワイー）", credit: "ボワイー／メトロポリタン美術館", page: "https://www.metmuseum.org/art/collection/search/394898", org: "met" },
  { id: "boxer", alt: "かまえるボクサー（ギルレイ）", credit: "ギルレイ／メトロポリタン美術館", page: "https://www.metmuseum.org/art/collection/search/391854", org: "met" },
];
