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
  }
];
