// Text pairs are Chinese first. Measurements in cm (body excludes tail) and kg.
// The two annotated points are percentages of the original 3:2 habitat illustration.
export const cats = [
  {
    id: 'snow', name: ['雪豹', 'Snow Leopard'], latin: 'Panthera uncia',
    place: ['亚洲中部的高山', 'High mountains of Central Asia'], icon: 'mountain',
    body: [90,120], tail: [80,100], weight: [30,50], species: 'snowleopard',
    intro: ['岩壁上的灰影忽然动了。雪豹踏着宽厚的脚掌走过积雪，转身时，长尾巴在身后轻轻一摆。', 'A shadow moves on the cliff. Broad paws carry the snow leopard over deep snow. Its long tail steadies every turn.'],
    action: ['下场雪吧', 'Let it snow'], glyph: 'snow',
    title: ['尾巴当围巾', 'A scarf of fur'],
    record: ['天一冷，雪豹就能把蓬松的长尾巴围在身上，帮自己保暖。在陡坡上跳跃时，这条大尾巴还能帮它保持平衡。', 'A snow leopard curls its thick tail around its body for warmth. On a steep slope the same tail helps it balance as it leaps.'],
    points: [[79,43,'环形斑','Rosettes','深色的斑纹围着浅色中心，能把身体轮廓藏进斑驳的山岩里。','Dark rings around paler centres break up the outline of the cat against rocks.'],[38,65,'宽大的脚掌','Broad paws','大脚掌把身体的重量分散开，让雪豹在松软的雪地里不容易陷下去。','Wide paws spread the load, helping the cat stay on top of soft snow.']],
    ref: ['Snow Leopard Trust','https://snowleopard.org/snow-leopard-facts/physical-features/'],
    focus: [49,28], actionFocus: [50,50]
  },
  {
    id: 'manul', name: ['兔狲', "Pallas’s Cat"], latin: 'Otocolobus manul',
    place: ['亚洲内陆的岩石草原', 'Rocky steppes of inland Asia'], icon: 'mountain',
    body: [46,65], tail: [21,31], weight: [2,5], species: 'pallasscat',
    intro: ['一团圆滚滚的毛球蹲在草丛里。厚厚的冬毛藏住了短腿，连两只耳朵也几乎埋进了毛里。', 'A ball of fur sits in the grass. A dense winter coat hides four short legs and almost swallows two tiny ears.'],
    action: ['靠近岩缝', 'Step closer'], glyph: 'steps',
    title: ['藏进岩缝', 'Between the rocks'],
    record: ['兔狲常在岩缝、洞穴和旱獭留下的地洞里藏身。附近要是没有藏身处，它也会伏着不动，靠毛色躲过敌人的眼睛。', 'Rock crevices and old marmot burrows offer shelter. Far from cover, a Pallas’s cat can stay very still and let its camouflage do the work.'],
    points: [[75,23,'低低的圆耳','Low ears','耳朵长在脑袋两侧。伏在石头后面时，耳尖不容易露出来。','The ears sit far apart and low on the head, barely sticking up when the cat crouches.'],[47,58,'厚毛肚皮','Winter coat','腹部的毛几乎有背毛的两倍长，趴在冰冷的地面上也有一层厚垫子。','Fur underneath can be almost twice as long as the fur on top. It insulates the belly from cold ground.']],
    ref: null, focus: [55,32], actionFocus: [50,50]
  },
  {
    id: 'serval', name: ['薮猫', 'Serval'], latin: 'Leptailurus serval',
    place: ['非洲的高草地与湿地', 'African grasslands and wetlands'], icon: 'grass',
    body: [59,100], tail: [28,38], weight: [7,18], species: 'serval',
    intro: ['高草挡住了视线，却挡不住窸窸窣窣的声音。看这对大耳朵，它们正忙着寻找草丛里的小动物。', 'Tall grass hides a mouse, but it cannot hide the rustle. Watch those enormous ears turn towards the sound.'],
    action: ['拨动草丛', 'Rustle the grass'], glyph: 'grass',
    title: ['听声定位', 'A hunter by ear'],
    record: ['薮猫把大耳朵转向声源，听出小型啮齿动物藏在哪儿。等它听准位置，长腿一蹬，就能跳起来向下扑。', 'The serval turns its ears to pinpoint a rodent moving out of sight. Then its long legs power a high, precise pounce.'],
    points: [[51,13,'大耳廓','Large ears','宽大的耳廓可以转动，帮它收集草丛深处的细小声响。','Broad, mobile ears pick up faint sounds from deep in the grass.'],[53,72,'长腿','Long legs','高挑的身材让它能从高草上方张望，也方便它把前爪伸进鼠洞。','Long limbs help it peer over the grass and reach into rodent burrows.']],
    ref: ['Los Angeles Zoo','https://lazoo.org/explore-your-zoo/our-animals/mammals/serval/'],
    focus: [46,24], actionFocus: [45,50]
  },
  {
    id: 'fishing', name: ['渔猫', 'Fishing Cat'], latin: 'Prionailurus viverrinus',
    place: ['南亚和东南亚的湿地', 'Wetlands of South and Southeast Asia'], icon: 'waves',
    body: [65,85], tail: [25,30], weight: [7,16], species: 'fishingcat',
    intro: ['水边的渔猫放低身子，盯着水下一闪而过的银光。鱼儿游到岸边时，它的前爪已经准备好了。', 'A fishing cat crouches at the water’s edge. A silver flash passes below. As the fish comes closer, one paw is ready.'],
    action: ['轻点水面', 'Ripple the pond'], glyph: 'waves',
    title: ['探爪捞鱼', 'Fishing by paw'],
    record: ['渔猫常在岸边守候，等鱼游近再用前爪去捞。它也会潜入水中追鱼，偶尔还捕食鸟和小型哺乳动物。', 'Fishing cats wait at the bank and scoop at passing fish. They can dive after fish, too, and also hunt birds and small mammals.'],
    points: [[72,25,'斑点与条纹','Spots and stripes','沿着头顶往背上看，几道黑色纵纹逐渐断开，变成一排排深色斑点。','Follow the black stripes from the crown towards the back. They break into rows of dark spots.'],[54,61,'有力的前爪','Powerful paws','渔猫能用一只爪子，也能用两只前爪，把浅水里的鱼捞上岸。','A fishing cat may use one or both paws to scoop fish from shallow water.']],
    ref: ['Fishing Cat Conservation Alliance','https://fishingcat.org/the-fishing-cat/'],
    focus: [41,42], actionFocus: [45,52]
  },
  {
    id: 'tiger', name: ['虎', 'Tiger'], latin: 'Panthera tigris',
    place: ['亚洲的森林与河谷', 'Forests and river valleys of Asia'], icon: 'tree',
    body: [150,230], tail: [90,110], weight: [75,325], species: 'tiger',
    intro: ['林间的阳光落在虎背上，树影和条纹交织在一起。天气热了，它最爱去的地方就在脚下。', 'Sunlight falls through the canopy, mixing stripes with shadows. On a hot day, a cool retreat lies just below those paws.'],
    action: ['到河里去', 'Go for a swim'], glyph: 'waves',
    title: ['游泳消暑', 'A cooling swim'],
    record: ['虎是游泳好手。炎热的白天，它会在池塘或河里泡一泡，也能游过河流，继续寻找猎物。', 'Tigers are powerful swimmers. They rest in pools on hot days and can cross rivers in search of prey.'],
    points: [[78,33,'独一无二的条纹','Individual stripes','每只虎的条纹都不一样。研究人员对照相机拍下的体侧花纹，就能认出不同的虎。','Each tiger has a unique pattern. Researchers match stripes in camera-trap photos to identify individuals.'],[47,65,'伏击的前掌','Forepaws','伏击时，虎会用强壮的前肢和利爪抓住猎物。平时走路，爪子可以收起来。','Powerful forelimbs and claws help a tiger seize prey. The claws retract when it walks.']],
    ref: ['San Diego Zoo','https://animals.sandiegozoo.org/animals/tiger'],
    focus: [48,34], actionFocus: [50,50]
  },
  {
    id:'lion', name:['狮','Lion'], latin:'Panthera leo', species:'lion',
    body:[158,250],tail:[61,100],weight:[122,225], icon:'grass',
    place:['非洲草原与印度西部的林地','African savannas and western India'],
    intro:['暮色落在草原上。雄狮竖起耳朵，远处传来一阵低沉的呼声。它会怎样回答同伴？','Dusk falls on the savanna. A deep call rolls across the plain. How will this male answer?'],
    action:['回应同伴','Call back'],glyph:'sound',title:['隔空联络','A long-distance call'],
    record:['一声狮吼能传出好几千米。散开的狮群成员靠吼声互相联络，附近的其他狮子也能听到领地警告。','A roar carries for kilometres. It helps separated pride members stay in touch and warns other lions to keep their distance.'],
    points:[[32,44,'雄狮的鬃毛','A male’s mane','这圈长毛从头颈一直垂到胸口。不同雄狮的鬃毛，颜色和浓密程度都不一样。','The mane frames the head and neck and can reach the chest. Its colour and thickness vary between males.'],[57,24,'胡须斑点','Whisker spots','仔细看胡须根部的小黑点。研究人员能用这些排列各异的斑点辨认狮子。','The pattern of dark spots around the whisker roots helps researchers tell individual lions apart.']],
    ref:['San Diego Zoo','https://animals.sandiegozoo.org/animals/lion'],focus:[49,38]
  },
  {
    id:'leopard',name:['豹','Leopard'],latin:'Panthera pardus',species:'leopard',
    body:[91,191],tail:[51,101],weight:[17,90],icon:'tree',
    place:['非洲和亚洲的林地、草原与山地','Woodlands, grasslands and hills of Africa and Asia'],
    intro:['树下只有一串脚印。抬头找找，哪根树枝上垂下来一条带斑点的尾巴？','The tracks end at a tree. Look up. Can you spot a long tail hanging from a branch?'],
    action:['爬上树梢','Climb the tree'],glyph:'tree',title:['树上休息','Above the ground'],
    record:['豹也叫花豹。它会在粗树枝上休息，有时还会把猎物拖上树，躲开地面上争抢食物的其他动物。','A leopard rests on thick branches. It may haul a kill up a tree to keep it away from competitors on the ground.'],
    points:[[38,50,'玫瑰花斑','Rosettes','小黑斑围成一个个不规则的圈。和美洲豹相比，豹的花斑通常更小，中心也很少有黑点。','These broken rings tend to be smaller than those of jaguars and usually have no central dots.'],[53,70,'前肢','Forelimbs','强壮的前肢和弯曲的利爪能牢牢抓住树干。','Muscular forelimbs and curved claws give a firm grip on bark.']],
    focus:[46,33]
  },
  {
    id:'jaguar',name:['美洲豹','Jaguar'],latin:'Panthera onca',species:'jaguar',
    body:[110,170],tail:[44,80],weight:[36,148],icon:'waves',
    place:['美洲的热带雨林与湿地','Forests and wetlands of the Americas'],
    intro:['河水挡住了去路。岸边这只头大、肩宽的花斑大猫，低下头看了看水面。','A river cuts across the trail. A broad-headed, powerful cat pauses at the water’s edge.'],
    action:['游过河去','Cross the river'],glyph:'waves',title:['横渡河流','Crossing a river'],
    record:['美洲豹也叫美洲虎，能游过宽阔的河流。在季节性洪水淹没森林时，它也能在林间游动。','A jaguar can swim across wide rivers and move between trees when seasonal floods cover the forest floor.'],
    points:[[30,30,'花斑里的小黑点','Spots inside spots','许多大花斑的中央还藏着黑点，这是分辨美洲豹和豹的一个好线索。','Many of its large rosettes contain smaller dots. Look for them when comparing a jaguar with a leopard.'],[58,52,'宽厚的下颌','Broad jaws','头骨粗壮，咬合有力，美洲豹甚至能咬开坚硬的龟甲。','Its large skull and powerful jaws can break through the hard shell of a turtle.']],
    focus:[42,36]
  },
  {
    id:'cheetah',name:['猎豹','Cheetah'],latin:'Acinonyx jubatus',species:'cheetah',
    body:[113,140],tail:[60,84],weight:[23,65],icon:'grass',
    place:['非洲的开阔地带与伊朗中部','Open country in Africa and central Iran'],
    intro:['眼角两道黑线，身上一粒粒黑点，长腿撑着纤细的腰。跑起来时，留意它的后腿能伸到多远。','Black lines run down its cheeks. Dots cover its coat. Watch how far the long hind legs reach when it runs.'],
    action:['开始冲刺','Start a sprint'],glyph:'steps',title:['短途冲刺','Built to sprint'],
    record:['猎豹奔跑时，脊柱一弓一伸，后脚能越过前脚刚踩过的位置。急转弯时，长尾巴能帮它稳住身体。','The flexible spine bends and extends so the hind feet reach past the previous front footprints. The tail steadies sharp turns.'],
    points:[[35,19,'泪痕','Tear marks','两道黑纹从内眼角延伸到嘴边，是辨认猎豹的好线索。','Two black stripes extend from the inner corners of the eyes down towards the mouth.'],[38,85,'抓地的爪','Traction','猎豹的爪子不能完全收回，奔跑和转弯时能抓紧地面。','Claws that do not fully retract help grip the ground during sprints and turns.']],
    focus:[44,32]
  },
  {
    id:'puma',name:['美洲狮','Puma'],latin:'Puma concolor',species:'puma',
    body:[100,150],tail:[60,90],weight:[30,80],icon:'mountain',
    place:['从加拿大到南美洲南部','From Canada to southern South America'],
    intro:['两块岩石之间留着一道缝。美洲狮压低身体，后腿折起来，眼睛盯住对面的落脚点。','A gap opens between two rocks. The puma lowers its body, folds its hind legs and fixes its eyes on the landing.'],
    action:['跃上岩台','Leap up'],glyph:'mountain',title:['后腿发力','A powerful leap'],
    record:['美洲狮的后腿比前腿长。起跳时两条后腿用力蹬地，落地时前腿先接住身体。','A puma’s hind legs are longer than its front legs. The hind limbs drive the leap and the front paws take the landing.'],
    points:[[20,40,'有力的后腿','Powerful hind legs','美洲狮能从很低的伏身姿势突然跃起，越过山坡上的障碍。','Powerful hind limbs launch a puma from a crouch and over obstacles.'],[55,43,'浅色的嘴边','Pale muzzle','成年的美洲狮通常通身颜色均匀，嘴边和下巴的毛色更浅。幼崽身上却有斑点。','Adults have a mostly plain coat with a pale muzzle and chin. Cubs are born spotted.']],
    focus:[45,36]
  },
  {
    id:'lynx',name:['欧亚猞猁','Eurasian Lynx'],latin:'Lynx lynx',species:'eurasianlynx',
    body:[90,120],tail:[19,23],weight:[17,25],icon:'tree',
    place:['欧洲与亚洲北部的森林','Forests of Europe and northern Asia'],
    intro:['雪地上留着几枚宽宽的脚印。顺着脚印望去，灌木后面露出两撮黑色的耳毛。','Broad tracks cross the snow. Beyond a shrub, two black ear tufts give away their owner.'],
    action:['踏雪前行','Step into snow'],glyph:'snow',title:['踏过积雪','Snowshoe paws'],
    record:['猞猁宽阔的脚掌上长着厚毛。迈步时脚趾张开，身体的重量就能分散到更大一片雪面上。','Wide, furry paws spread out as the lynx walks, distributing its weight over a larger patch of snow.'],
    points:[[48,7,'耳尖毛簇','Ear tufts','耳尖长着一撮直立的黑毛。耳朵转向声源时，毛簇也跟着转动。','Each ear ends in an upright tuft of black hair that moves as the ear turns.'],[46,77,'雪地大脚','Broad feet','脚底浓密的毛能隔开冰冷的雪面。','Thick fur under the paws insulates them from the snow.']],
    focus:[48,32]
  },
  {
    id:'caracal',name:['狞猫','Caracal'],latin:'Caracal caracal',species:'caracal',
    body:[80,100],tail:[20,34],weight:[6,18],icon:'grass',
    place:['非洲与亚洲西南部的干旱地带','Dry country in Africa and southwest Asia'],
    intro:['一片羽毛从空中飘过。狞猫抬头，盯住它。猜猜这双前爪能不能够到羽毛？','A feather drifts overhead. The caracal looks up. Can it reach the feather with its front paws?'],
    action:['追逐羽毛','Catch a feather'],glyph:'steps',title:['向上跃起','A vertical jump'],
    record:['狞猫能从地面高高跃起，用前爪拍向刚起飞的鸟。这里用一片飘动的羽毛演示这项本领。','A caracal can spring high off the ground and swat at birds as they take flight. Here a drifting feather stands in for a bird.'],
    points:[[52,12,'黑色耳穗','Black tassels','耳背是黑色的，耳尖上还拖着一束细长的黑毛。','The backs of the ears are black and end in long black tassels.'],[21,40,'起跳的后腿','Springing legs','后腿屈起再迅速伸直，身体就能一下子弹离地面。','The hind limbs fold and then straighten quickly to propel the body up.']],
    focus:[47,34]
  },
  {
    id:'clouded',name:['云豹','Clouded Leopard'],latin:'Neofelis nebulosa',species:'cloudedleopard',
    body:[69,108],tail:[61,91],weight:[16,23],icon:'tree',
    place:['亚洲南部和东南部的森林','Forests of South and Southeast Asia'],
    intro:['云豹正沿着树干往下走。瞧，它的脑袋朝下，后脚却牢牢扣在上方。','A clouded leopard sets off down a trunk. Its head points down while the hind feet grip from above.'],
    action:['倒挂下树','Climb down'],glyph:'tree',title:['头朝下爬树','Headfirst descent'],
    record:['云豹的踝关节非常灵活，后脚能向后转。头朝下爬树时，后爪仍然能勾住树皮。','Flexible ankles let the hind feet turn backwards. Their claws can keep gripping the bark as the cat climbs down headfirst.'],
    points:[[36,36,'云形花斑','Cloud marks','大块斑纹边缘深、中心浅，像一朵朵轮廓清晰的云。','The dark edges and paler centres of its large markings resemble clouds.'],[66,39,'抓握的脚掌','Gripping paws','宽大的爪子和尖锐的弯爪让云豹能稳稳攀在树枝上。','Large paws and curved claws grip branches tightly.']],
    ref:['PBS Nature','https://www.pbs.org/wnet/nature/blog/clouded-leopard-fact-sheet/'],focus:[45,38]
  },
  {
    id:'domestic',name:['家猫','Domestic Cat'],latin:'Felis catus',species:null,
    body:[46],tail:[30],weight:[4.1,5.4],icon:'paw',
    place:['世界各地的人类聚居区','Human settlements worldwide'],
    intro:['窗台上的小猫举起一只前爪。先舔一舔，再往脸上抹，它要给自己洗脸了。','A cat on the windowsill lifts a paw. First a lick, then a sweep across the face. Time for a wash.'],
    action:['洗洗脸','Wash up'],glyph:'paw',title:['舔爪理毛','Grooming'],
    record:['脸上有些地方舌头够不着。家猫会先舔湿前爪，再用它擦拭额头、眼周和耳朵附近的毛。','A cat moistens a forepaw with its tongue, then wipes the fur on the forehead, around the eyes and near the ears.'],
    points:[[63,37,'胡须','Whiskers','胡须根部很敏感，碰到物体时能为猫提供近处的触觉信息。','Sensitive follicles at the base of each whisker help a cat feel nearby objects.'],[43,82,'灵巧的前爪','Front paws','前爪可以洗脸，也能拨弄、按住和检查眼前的小东西。','A cat washes with its paws and also uses them to tap, hold and explore objects.']],
    ref:['Animal Diversity Web','https://www.animaldiversity.org/accounts/Felis_catus/'],focus:[48,36]
  },
];

// Representative shoulder heights in cm for the illustration, not population means.
const scales = {
  lion: [112, 'https://ielc.libguides.com/sdzg/factsheets/lions/characteristics'],
  tiger: [100, 'https://ielc.libguides.com/sdzg/factsheets/tiger/characteristics/'],
  jaguar: [75, 'https://eazawebsite-prod.s3.nl-ams.scw.cloud/uploads/Panthera_Onca_BP_Gs_2022_DOI_e601d75e8a.pdf#page=7'],
  leopard: [66, 'https://eol.org/pages/328673/articles'],
  cheetah: [80, 'https://animals.sandiegozoo.org/animals/cheetah'],
  puma: [73, 'https://www.tierart.de/en-us/interesting-facts-about-animals/about-pumas'],
  snow: [65, 'https://pub.epsilon.slu.se/30309/1/johansson-o-et-al-20230222.pdf#page=5'],
  lynx: [62, 'https://www.zoocheck.com/wp-content/uploads/2024/01/Husbandry-Guidelines-for-Lynx.pdf#page=10'],
  caracal: [46, 'https://nationalzoo.si.edu/animals/caracal-lynx'],
  serval: [54, 'https://animals.sandiegozoo.org/animals/serval?qt-animals_page_content_tabs=1'],
  fishing: [41, 'https://nationalzoo.si.edu/animals/fishing-cat?tab=1'],
  manul: [32, 'https://wildcatconservation.org/wild-cats/eurasia/pallas-cat/'],
  domestic: [25, 'https://nsojournals.onlinelibrary.wiley.com/doi/full/10.1002/ece3.11612'],
  clouded: [40, 'https://www.pbs.org/wnet/nature/blog/clouded-leopard-fact-sheet/']
};
for(const c of cats) [c.height,c.heightRef]=scales[c.id];
