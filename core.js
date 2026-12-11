/* 出生时刻性格地图 — 性格原型计算与文案核心（纯前端，零上传）
根据出生日期、时间段与性别，生成娱乐向人格探索报告。农历换算用浏览器/Node 内置 Intl 中国历。
简化说明：闰月按本月计；深夜时段不跨日；仅用 14 种性格原型。 */
(function (global) {
'use strict';
var BRANCH = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
var STEM = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
var PALACES = ['core','peers','love','create','wealth','body','explore','friends','career','home','inner','family'];
var PALACE_LABEL = {core:'核心性格',peers:'同伴关系',love:'亲密关系',create:'创造表达',wealth:'财富模式',body:'身心状态',explore:'探索世界',friends:'朋友圈子',career:'事业天赋',home:'生活根基',inner:'精神世界',family:'原生家庭'};
// 内部计算表（每两组一项，共30组）
var NAYIN = '金火木土金火水土金木水土火木水金火木土金火水土金木水土火木水'.split('');
var JU = { '水':2, '木':3, '金':4, '土':5, '火':6};
var SIHUA = { // 内部突出标记表
'甲':['lianzhen','pojun','wuqu','taiyang'], '乙':['tianji','tianliang','ziwei','taiyin'],
'丙':['tiantong','tianji',null,'lianzhen'], '丁':['taiyin','tiantong','tianji','jumen'],
'戊':['tanlang','taiyin','taiyang','tianji'], '己':['wuqu','tanlang','tianliang',null],
'庚':['taiyang','wuqu','taiyin','tiantong'], '辛':['jumen','taiyang',null,null],
'壬':['tianliang','ziwei',null,'wuqu'], '癸':['pojun','jumen','taiyin','tanlang']
};
var HUA_NAME = ['突出','突出','突出','突出'];

var STARS = {
'ziwei':{code:'定盘型',title:'天生的主心骨',kw:['领导力','自尊','格局'],persona:'你身上有一种天然的“定盘”气质：不慌不忙，却能让周围人自动靠拢。你在意体面与秩序，做决定时先看大局再看细节，自尊心强、不爱被指挥。独处时你其实比表面柔软，只是习惯把脆弱收起来。',career:'适合站在能拍板的位置：管理、统筹、品牌、独立负责一条线。越是需要担当和判断的场合，你越能发光；别被琐碎流程长期消耗。',wealth:'赚钱走“稳中求贵”路线：靠职位、口碑和资源整合赚钱，而不是快进快出。你花钱讲究质感，但要防为面子买单。',love:'你在感情里要的是被尊重和被崇拜，对方有主见、有能力才镇得住你。放下身段撒一次娇，关系反而更近。'},
'tianji':{code:'军师型',title:'脑子停不下来的军师',kw:['机敏','善变','好奇'],persona:'你的大脑像一台常开的雷达：反应快、点子多、对新鲜事物毫无抵抗力。你擅长分析利弊，却也容易想太多、改主意，情绪随信息起伏。给你一个新问题，你能兴奋一整天。',career:'适合策划、咨询、产品、技术、运营等动脑的活儿，越变化越有状态。重复性工作会把你耗干，记得给自己留出学习和试错的空间。',wealth:'赚钱靠信息差和灵活性：副业、技能变现、快节奏项目都适合你。但财来财去也快，强制储蓄比研究理财更管用。',love:'你喜欢能聊到一块去的人，精神共鸣比外表重要。别把伴侣当解题对象，少一点分析、多一点陪伴，关系更稳。'},
'taiyang':{code:'暖阳型',title:'自带光源的热心人',kw:['热情','担当','付出'],persona:'你是人群里的太阳：开朗、仗义、见不得别人难受，主动揽事是你的本能。你需要被需要，也享受被认可。缺点是太容易操心，自己的电量却常常没人帮你充。',career:'适合对外、公关、教育、销售、公益和一切与人打交道的工作，名气就是你的资产。注意别把所有功劳都让出去，该争取的要争取。',wealth:'财源多来自人脉与名声，越分享越有回报。但你花钱大方、爱请客，预算意识要刻意练。',love:'你爱得坦荡热烈，愿意为对方挡风遮雨。也要学会接受照顾，别总当那个“没事的人”。'},
'wuqu':{code:'行动型',title:'说到做到的行动派',kw:['果断','务实','执行力'],persona:'你不爱绕弯子：目标明确、执行力强、说干就干。你对数字和结果敏感，情绪不外露，给人可靠甚至有点“硬”的印象。其实你只是把温柔留给了真正重要的人。',career:'适合金融、工程、运营、销售攻坚和一切以结果论英雄的岗位。你是把计划变成现实的人，团队里缺不了你。',wealth:'你天生有理财意识，赚钱靠专业与勤奋，适合稳健积累和长期投资。防一点：别因固执错过转弯的机会。',love:'你表达爱的方式是行动：解决问题、给安全感。偶尔说句软话，对方会记很久。'},
'tiantong':{code:'福气型',title:'随和好相处的福气包',kw:['温和','享受','人缘'],persona:'你天生好脾气、知足常乐，不爱争抢，走到哪儿都招人喜欢。你对生活品质有要求，美食、旅行、舒服的氛围都能让你满血复活。只是安逸久了，容易缺一点冲劲。',career:'适合服务、设计、餐饮、文旅、客服等讲究体验感的行业，靠人缘和口碑吃饭。给自己设一个小目标，你的潜力比想象中大。',wealth:'收入平顺，多为“够用且有余”。你舍得为快乐花钱，记得先存后花，福气才能细水长流。',love:'你想要的是舒服、好玩、不吵架的陪伴。你很会哄人，也需要对方给你同样的温柔回应。'},
'lianzhen':{code:'魅力型',title:'魅力与原则并存',kw:['魅力','自律','好胜'],persona:'你外表有魅力、内里有原则，对自己要求高，好胜心藏在优雅底下。你做事讲究分寸，感情浓烈却不轻易示人。压力大时容易钻牛角尖，需要一个出口。',career:'适合公关、法律、艺术、管理、精密专业等既要形象又要实力的领域。你适合在规则内把事情做到极致。',wealth:'赚钱能力不弱，靠专业与人脉双线推进。投资别冲动上头，重大决定睡一觉再说。',love:'你爱得深也挑得严，占有欲不低。把规则说在前面、把情绪说出口，关系会少很多内耗。'},
'tianfu':{code:'守成型',title:'稳如泰山的守成者',kw:['稳重','包容','理财'],persona:'你是天生的“大管家”：稳重、包容、有耐心，再乱的局面到你手里都能理顺。你重视安全感和积累，不爱冒险，朋友有事第一个想到你。',career:'适合财务、行政、运营、仓储供应链、机构型组织等需要稳定与信任的岗位，越老越吃香。',wealth:'你是守财好手：储蓄、房产、长期配置都适合你。财富靠时间复利，别被短期暴利故事带偏。',love:'你给的爱是细水长流的安稳，顾家、靠谱。偶尔制造一点小惊喜，日子会更有滋味。'},
'taiyin':{code:'月光型',title:'细腻温柔的月光型',kw:['细腻','直觉','审美'],persona:'你感知力强、心思细腻，像月光一样温柔但有自己的光。你审美在线，喜欢安静和有质感的生活，情绪容易受环境影响，需要独处回血。',career:'适合设计、文案、心理、教育、美业、内容创作等需要感受力的领域。你的作品往往自带氛围感，这是天赋。',wealth:'收入细水长流，适合靠专业口碑和被动收入慢慢积累。情绪消费是你的漏斗，开心和难过时都先停一停再下单。',love:'你渴望被理解、被呵护，浪漫细胞发达。把需求说清楚，别让对方猜，你会幸福很多。'},
'tanlang':{code:'玩家型',title:'多才多艺的社交达人',kw:['多才','欲望','魅力'],persona:'你兴趣广泛、学什么都快，社交场上如鱼得水，天生带点“玩家”气质。你欲望强、目标多，人生信条是体验优先。专注是你一生的功课，选定一条路你能走得很远。',career:'适合市场、娱乐、销售、创业、跨界整合等需要资源与魅力的领域。多线并行可以，但要有一条主线。',wealth:'赚钱门路多，额外收入机会不少，也容易花在体验和人情上。把一部分收入锁进长期账户，你的底气会完全不同。',love:'你魅力四射、人缘很好，喜欢新鲜感。真正留住你的，是既好玩又能陪你成长的人。'},
'jumen':{code:'洞察型',title:'靠嘴吃饭的洞察者',kw:['口才','洞察','质疑'],persona:'你观察力毒辣、说话一针见血，天生适合靠表达吃饭。你不容易轻信，凡事要问个为什么，这让你显得有点“难搞”，却也让你很少被忽悠。',career:'适合律师、主播、教师、销售、评论、谈判等一切用嘴和脑子的工作。把锋芒对准问题而不是人，你会无往不利。',wealth:'财从口出：靠专业表达、咨询、内容变现赚钱。谨言慎行能帮你守住不少钱，合同细节多看一遍。',love:'你需要能接住你话的人，吵架也要吵得有水平。少翻旧账、多夸对方，感情温度立刻上升。'},
'tianxiang':{code:'协调型',title:'体贴周到的协调者',kw:['体贴','公正','形象'],persona:'你温文尔雅、处事公正，天生会照顾所有人的感受，是团队里的润滑剂。你重视形象与礼仪，做事有章法。只是太在意别人看法时，容易委屈自己。',career:'适合助理、人力、公关、法务、服务管理等需要协调与信任的岗位。你是老板最放心的那类人。',wealth:'收入平稳，靠稳定收入与好人缘积累。适合与人合伙，但账目一定要清清楚楚。',love:'你温柔体贴、仪式感足，是理想伴侣型。学会表达自己的需求，爱才能双向流动。'},
'tianliang':{code:'守护型',title:'少年老成的守护者',kw:['稳重','正义','可靠'],persona:'你比同龄人成熟，遇事沉得住气，天生有“老大哥/大姐姐”气场。你讲原则、护短，朋友遇到难处都来找你。你也容易把责任全扛自己肩上。',career:'适合医疗、教育、法律、公益、监察、传统行业等需要威望与责任感的领域，越资深越有价值。',wealth:'收入属“先难后易”：年轻时积累口碑，中年后回报集中到来。稳健投资、不碰杠杆是你的正道。',love:'你爱一个人就想护他周全，像家人一样可靠。别把伴侣当晚辈管教，平等相处更长久。'},
'qisha':{code:'开拓型',title:'敢闯敢拼的开拓者',kw:['果敢','独立','冲劲'],persona:'你骨子里有股不服输的劲：独立、果断、敢做别人不敢做的决定。你不爱被束缚，人生大起大落对你反而是燃料。学会收锋芒，你会从“猛将”变成“大将”。',career:'适合创业、开拓市场、军警、外科、竞技等需要魄力的领域。安稳的格子间会闷坏你，给你战场你就能赢。',wealth:'赚钱靠胆识与行动力，机会型收入多。务必留足安全垫，冲锋之前先想好退路。',love:'你爱得直接热烈，不喜欢黏腻和试探。能与你并肩作战、又给你自由的人最适合你。'},
'pojun':{code:'变革型',title:'破旧立新的变革者',kw:['变革','不羁','爆发力'],persona:'你天生不按常理出牌：讨厌一成不变，擅长推倒重来，爆发力惊人。你的人生常有几次大转弯，每次都能闯出新天地。稳定对你不是终点，成长才是。',career:'适合创业、转型项目、创意、技术革新等需要打破常规的领域。把破坏力用在旧模式上，你就是变革者。',wealth:'收入起伏大，适合靠项目与机会赚钱，不适合死工资。赚到大钱先落袋为安，再谈下一局。',love:'你需要空间和新鲜感，讨厌被管束。能陪你折腾、又不拖你后腿的人，会让你心甘情愿安定下来。'}
};

function lunarOf(dateStr) {
var d = new Date(dateStr + 'T12:00:00Z');
var parts = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { year:'numeric', month:'long', day:'numeric', timeZone:'UTC'}).formatToParts(d);
var o = {};
parts.forEach(function(p){ o[p.type] = p.value;});
var monthNames = {'正月':1,'二月':2,'三月':3,'四月':4,'五月':5,'六月':6,'七月':7,'八月':8,'九月':9,'十月':10,'十一月':11,'十二月':12,'冬月':11,'腊月':12};
var leap = /^闰/.test(o.month);
var month = monthNames[o.month.replace(/^闰/, '')];
return { year: parseInt(o.relatedYear, 10), yearName: o.yearName, month: month, leap: leap, day: parseInt(o.day, 10)};
}

// hourIndex: 0=子... 11=亥; gender: '男'|'女'
function chart(dateStr, hourIndex, gender) {
var L = lunarOf(dateStr);
var yearStem = STEM.indexOf(L.yearName[0]);
var ming = ((2 + (L.month - 1) - hourIndex) % 12 + 12) % 12; // 核心面向位置
var shen = (2 + (L.month - 1) + hourIndex) % 12; // 后天面向位置
var yinStem = [2,4,6,8,0][yearStem % 5]; // 内部换算
var stemOf = function(branch){ return (yinStem + ((branch - 2 + 12) % 12)) % 10;};
var mingStem = stemOf(ming);
// 内部序号换算
var gz = 0; for (var i = 0; i < 60; i++) { if (i % 10 === mingStem && i % 12 === ming) { gz = i; break;}}
var wuxing = NAYIN[Math.floor(gz / 2)];
var ju = JU[wuxing];
// 原型定位
var q = Math.ceil(L.day / ju), r = q * ju - L.day;
var ziwei = (2 + q - 1 + (r % 2 === 0? r: -r)) % 12; ziwei = (ziwei + 12) % 12;
var tianfu = ((4 - ziwei) % 12 + 12) % 12;
var starsAt = {}; // branch -> [starNames]
function put(branch, name){ branch = ((branch % 12) + 12) % 12; (starsAt[branch] = starsAt[branch] || []).push(name);}
put(ziwei,'ziwei'); put(ziwei-1,'tianji'); put(ziwei-3,'taiyang'); put(ziwei-4,'wuqu'); put(ziwei-5,'tiantong'); put(ziwei-8,'lianzhen');
put(tianfu,'tianfu'); put(tianfu+1,'taiyin'); put(tianfu+2,'tanlang'); put(tianfu+3,'jumen'); put(tianfu+4,'tianxiang'); put(tianfu+5,'tianliang'); put(tianfu+6,'qisha'); put(tianfu+10,'pojun');
// 突出标记
var hua = {};
(SIHUA[STEM[yearStem]] || []).forEach(function(s, idx){ if (STARS[s]) hua[s] = HUA_NAME[idx];});
// 十二个面向（自核心面向逆排）
var palaces = PALACES.map(function(name, idx){
var branch = ((ming - idx) % 12 + 12) % 12;
return { name:name, branch:branch, branchName:BRANCH[branch], stemName:STEM[stemOf(branch)], stars:(starsAt[branch]||[]).slice()};
});
// 人生阶段：按出生年与性别定方向
var yangYear = yearStem % 2 === 0;
var forward = (yangYear && gender === '男') || (!yangYear && gender === '女');
var daxian = palaces.map(function(p, idx){
var step = forward? idx: (12 - idx) % 12;
var start = ju + step * 10;
return { palace:p.name, start:start, end:start + 9};
}).sort(function(a,b){ return a.start - b.start;});
var birthYear = parseInt(dateStr.slice(0,4), 10);
var nominalAge = new Date().getFullYear() - birthYear + 1; // 约岁
var current = null;
daxian.forEach(function(d){ if (nominalAge >= d.start && nominalAge <= d.end) current = d;});
return { lunar:L, gender:gender, hourIndex:hourIndex, mingBranch:BRANCH[ming], shenBranch:BRANCH[shen],
ju:ju,
palaces:palaces, hua:hua, daxian:daxian, currentDaxian:current, nominalAge:nominalAge};
}

function palaceStars(c, name) {
var p = c.palaces.filter(function(x){ return x.name === name;})[0];
if (p.stars.length) return { stars:p.stars, borrowed:false, palace:p};
var opp = c.palaces.filter(function(x){ return x.branch === (p.branch + 6) % 12;})[0];
return { stars:opp.stars, borrowed:true, palace:p};
}

var WRAP = {
'core':['核心性格是你给人的第一印象，也是整张性格地图的底色。','了解自己的底色不是为了贴标签，而是知道劲该往哪儿使：顺着天赋走事半功倍，逆着性子硬撑往往事倍功半。'],
'career':['事业天赋看的是你的长处适合放在什么舞台上发挥。','选对赛道比盲目努力重要，把主要精力投在与天赋同频的方向上，成长速度会明显快于平均水平。'],
'wealth':['财富模式描述的是你与金钱相处的方式：钱从哪儿来，又容易从哪儿漏走。','看懂自己的财富模式比追热点更重要，适合别人的赚钱方式未必适合你。'],
'love':['亲密关系映照的是你在感情里的模式：你被什么样的人吸引，又习惯如何去爱。','关系里没有对错只有合不合拍，先看懂自己的模式，才更容易遇到对的人、处好对的关系。']
};
function sectionText(c, palaceName, field) {
var r = palaceStars(c, palaceName);
var names = r.stars;
var body = names.map(function(s){ return STARS[s][field];}).join('');
if (names.length > 1) body = names.map(function(s){return STARS[s].code;}).join(' + ') + '，两种特质互相加持。' + body;
if (r.borrowed) body = '这一面向没有单一主导原型，更多借' + names.map(function(s){return STARS[s].code;}).join('、') + '的特质，表现更受环境与身边人影响。' + body;
if (WRAP[palaceName]) body = WRAP[palaceName][0] + body + WRAP[palaceName][1];
names.forEach(function(s){ if (c.hua[s]) body += '（' + STARS[s].code + '在你身上格外突出。）';});
return { stars:names, borrowed:r.borrowed, text:body};
}

function report(dateStr, hourIndex, gender) {
var c = chart(dateStr, hourIndex, gender);
var ming = sectionText(c, 'core', 'persona');
var mainStar = ming.stars[0];
var cur = c.currentDaxian;
var curPalaceStars = cur? palaceStars(c, cur.palace): { stars:[]};
var daxianText = cur
? '你今年约 ' + c.nominalAge + ' 岁，正处在 ' + cur.start + '–' + cur.end + ' 岁这一人生阶段，这一阶段的主题偏向「' + PALACE_LABEL[cur.palace] + '」，主导原型是' + (curPalaceStars.stars.map(function(s){return STARS[s].code;}).join('、') || '核心性格') + '：' +
(curPalaceStars.stars[0]? STARS[curPalaceStars.stars[0]].persona: '') +
'把这十年的关键词记在心里，顺着自己的节奏走，比硬扛更省力。'
: '你的人生阶段主题更由核心性格本身决定。';
return {
chart:c,
archetype:{ star:mainStar, code:STARS[mainStar].code, title:STARS[mainStar].title, keywords:STARS[mainStar].kw, combo:ming.stars, comboLabel:ming.stars.map(function(s){return STARS[s].code;})},
sections:[
{ key:'persona', label:'核心性格', sub:ming.stars.map(function(s){return STARS[s].code;}).join(' + '), text:ming.text},
{ key:'career', label:'事业天赋', sub:'适合你的舞台', text:sectionText(c,'career','career').text},
{ key:'wealth', label:'财富模式', sub:'你与金钱的关系', text:sectionText(c,'wealth','wealth').text},
{ key:'love', label:'亲密关系', sub:'你爱与被爱的方式', text:sectionText(c,'love','love').text},
{ key:'daxian', label:'当前人生阶段', sub: cur? cur.start + '–' + cur.end + '岁 · ' + PALACE_LABEL[cur.palace]: '人生阶段', text:daxianText}
]
};
}

var api = { chart:chart, report:report, STARS:STARS, BRANCH:BRANCH, PALACE_LABEL:PALACE_LABEL};
if (typeof module!== 'undefined' && module.exports) module.exports = api;
global.ZiweiCore = api;
})(typeof window!== 'undefined'? window: globalThis);
