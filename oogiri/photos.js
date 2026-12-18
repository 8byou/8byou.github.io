// 8秒大喜利の写真の一覧。
// すべて出典ページ（page）で、パブリックドメインと確かめたもの（2026-12-18）。
//   org: "fws" = 米国魚類野生生物局（USFWS）。各ページに「Media Usage Rights/License: Public Domain」
//        "ars" = 米国農務省 農業研究局（USDA ARS）。画像ギャラリーは「特に書いていなければパブリックドメイン」で、
//                ARSのクレジットを入れるよう求めている（https://www.ars.usda.gov/oc/images/copyright/）
//   credit は出典ページの「Photo By/Credit」の名前。共有画像の右下にも入る。
// 写真ファイルは photos/<id>.jpg（960x720）。作り方は tools/oogiri/crop.py。
// 写真を足すときは、人の顔が写っていないことも確かめる。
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
  { id: "fruits", alt: "色とりどりの果物", credit: "Steve Ausmus, USDA ARS", page: "https://www.ars.usda.gov/oc/images/photos/featuredphoto/jul24/assortedfruits/", org: "ars" },
  { id: "watermelon", alt: "切ったスイカ", credit: "Scott Bauer, USDA ARS", page: "https://www.ars.usda.gov/oc/images/photos/k7241-7", org: "ars" },
  { id: "corn", alt: "いろいろな色のトウモロコシ", credit: "Keith Weller, USDA ARS", page: "https://www.ars.usda.gov/oc/images/photos/jan00/k8712-1", org: "ars" },
  { id: "veggies", alt: "にんじん・きゅうり・にんにく", credit: "Scott Bauer, USDA ARS", page: "https://www.ars.usda.gov/oc/images/photos/k7246-9", org: "ars" },
  { id: "carambola", alt: "木になったスターフルーツ", credit: "Scott Bauer, USDA ARS", page: "https://www.ars.usda.gov/oc/images/photos/k5735-7", org: "ars" },
  { id: "lettuce", alt: "畑のレタス", credit: "Scott Bauer, USDA ARS", page: "https://www.ars.usda.gov/oc/images/photos/k7228-49", org: "ars" },
  { id: "goats", alt: "囲いの中のヤギたち", credit: "Nathan Hurner/USFWS", page: "https://www.fws.gov/media/goats-conservation", org: "fws" },
  { id: "dogbox", alt: "段ボールをかぐ黒い犬", credit: "USFWS", page: "https://www.fws.gov/media/dog-detects-wildlife", org: "fws" },
  { id: "dogcar", alt: "車の中で外を見る黒い犬", credit: "Kris Pacheco/USFWS", page: "https://www.fws.gov/media/wildlife-inspector-canine-dock-1", org: "fws" },
  { id: "otters", alt: "海にぷかぷか浮かぶラッコの群れ", credit: "Lilian Carswell/USFWS", page: "https://www.fws.gov/media/sea-otter-float", org: "fws" },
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
  { id: "sunset", alt: "北極圏の夕焼け", credit: "Steve Hillebrand/USFWS", page: "https://www.fws.gov/media/colorful-sunset", org: "fws" },
];
