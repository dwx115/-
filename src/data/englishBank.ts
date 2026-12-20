import type { Grade, Question } from '../types';

function enQ(
  id: string,
  grade: Grade,
  semester: 1 | 2,
  unit: string,
  prompt: string,
  speakText: string,
  correct: string,
  wrongs: [string, string, string],
  explanation: string,
  difficulty: 1 | 2 | 3 = 1
): Question {
  const textbook =
    grade <= 2
      ? `外研版英语(2026新课标·一起) ${grade}年级${semester === 1 ? '上册' : '下册'}`
      : `外研版英语(2026新课标·三起) ${grade}年级${semester === 1 ? '上册' : '下册'}`;
  const slot = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 4;
  const arr = [...wrongs];
  arr.splice(slot, 0, correct);
  return {
    id,
    subject: 'english',
    grade,
    semester,
    textbook,
    unit,
    prompt,
    speakText,
    options: arr as [string, string, string, string],
    answerIndex: slot as 0 | 1 | 2 | 3,
    explanation,
    difficulty,
  };
}

export const ENGLISH_BANK: Question[] = [
  // ======================== GRADE 1 · SEMESTER 1 (12) ========================
  enQ('en26_1_1_01', 1, 1, 'Unit 1 Hello, friends!', '早上走进校门见到老师，用英语怎么问好？', 'Good morning!', 'Good morning!', ['Good night!', 'Goodbye!', 'Thank you!'], 'Good morning! 意思是“早上好！”，是新学期见面的礼貌问候。'),
  enQ('en26_1_1_02', 1, 1, 'Unit 1 Hello, friends!', '别人用英语问你 "How are you?"，怎么回答“我很好”？', "I'm fine, thank you.", "I'm fine, thank you.", ["I'm Sam.", 'Good morning.', "What's your name?"], 'How are you? 常用 I\'m fine, thank you.（我很好，谢谢。）回答。'),
  enQ('en26_1_1_03', 1, 1, 'Unit 2 My classroom', '老师说 "Stand up, please."，同学们应该？', 'Stand up, please.', '请起立', ['请坐下', '请打开书', '请看黑板'], 'stand up 是“起立”，sit down 是“坐下”。'),
  enQ('en26_1_1_04', 1, 1, 'Unit 2 My classroom', '"This is my schoolbag." 中的 schoolbag 是什么学习用品？', 'This is my schoolbag.', '书包', ['铅笔', '课桌', '尺子'], 'schoolbag 由 school + bag 组成，意思是“书包”。'),
  enQ('en26_1_1_05', 1, 1, 'Unit 3 Colours around us', '单词 "red" 表示下面哪种颜色？', 'red', '红色', ['蓝色', '黄色', '绿色'], 'red 红色，blue 蓝色，yellow 黄色，green 绿色。'),
  enQ('en26_1_1_06', 1, 1, 'Unit 3 Colours around us', '晴朗的天空和大海通常是哪种颜色的英语单词？', 'blue', 'blue', ['black', 'red', 'yellow'], 'blue 表示蓝色，晴朗天空是 blue。'),
  enQ('en26_1_1_07', 1, 1, 'Unit 4 Fun with numbers', '数字 5 用英语怎么说？', 'five', 'five', ['four', 'six', 'three'], '1 one, 2 two, 3 three, 4 four, 5 five, 6 six。'),
  enQ('en26_1_1_08', 1, 1, 'Unit 4 Fun with numbers', '"three + four = ?" 用英语选出正确答案：', 'three plus four equals seven', 'seven', ['six', 'eight', 'nine'], '3 + 4 = 7，英语是 seven。'),
  enQ('en26_1_1_09', 1, 1, 'Unit 5 My family', '英文单词 "mother" 对应中文的哪个家人？', 'mother', '妈妈', ['爸爸', '哥哥', '奶奶'], 'mother（mom/mum）是妈妈，father（dad）是爸爸。'),
  enQ('en26_1_1_10', 1, 1, 'Unit 5 My family', '想向朋友介绍“这是我的爸爸”，应该说？', 'This is my father.', 'This is my father.', ['This is my sister.', 'This is my mother.', 'Goodbye, Dad!'], 'This is my father. 表示“这是我的爸爸”。'),
  enQ('en26_1_1_11', 1, 1, 'Unit 6 Cute animals', '下面哪个单词表示“小猫”？', 'cat', 'cat', ['dog', 'bird', 'fish'], 'cat 是猫，dog 是狗，bird 是小鸟，fish 是鱼。'),
  enQ('en26_1_1_12', 1, 1, 'Unit 6 Cute animals', '在公园看到可爱的小狗，赞美它说 "It is a ___ dog!"', 'cute dog', 'cute', ['pen', 'red', 'five'], 'cute 意思是“可爱的”，可以用来夸小动物可爱。'),

  // ======================== GRADE 1 · SEMESTER 2 (12) ========================
  enQ('en26_1_2_01', 1, 2, 'Unit 1 Jobs around us', '想要表达“他是一名医生”，应该选？', 'He is a doctor.', 'He is a doctor.', ['She is a teacher.', 'He is a driver.', 'I am a pupil.'], 'doctor 医生，teacher 老师，driver 司机，pupil 小学生。'),
  enQ('en26_1_2_02', 1, 2, 'Unit 1 Jobs around us', '站在讲台教大家读书的 "teacher" 指的是？', 'teacher', '老师', ['护士', '农民', '警察'], 'teacher 是“老师”。'),
  enQ('en26_1_2_03', 1, 2, 'Unit 2 Where is it?', '"Where is the cat? It is in the bag." 中 in 表示？', 'It is in the bag.', '在……里面', ['在……上面', '在……下面', '在……旁边'], 'in 在……里面，on 在……上面，under 在……下面。'),
  enQ('en26_1_2_04', 1, 2, 'Unit 2 Where is it?', '"The ball is under the desk." 表示球在桌子？', 'under the desk', '下面', ['上面', '里面', '旁边'], 'under 表示“在……下面”。'),
  enQ('en26_1_2_05', 1, 2, 'Unit 3 On the farm', '农场里爱吃青草、咩咩叫的 "sheep" 是？', 'sheep', '绵羊', ['奶牛', '鸭子', '小鸡'], 'sheep 绵羊，cow 奶牛，duck 鸭子，chicken 小鸡。'),
  enQ('en26_1_2_06', 1, 2, 'Unit 3 On the farm', '农场里产牛奶的黑白花奶牛英语是？', 'cow', 'cow', ['pig', 'duck', 'horse'], 'cow 是奶牛，pig 猪，duck 鸭子，horse 马。'),
  enQ('en26_1_2_07', 1, 2, 'Unit 4 Know your body', '英语单词 "eyes" 指的是身体的哪个部位？', 'eyes', '眼睛', ['耳朵', '鼻子', '嘴巴'], 'eye 眼睛（复数 eyes），ear 耳朵，nose 鼻子，mouth 嘴巴。'),
  enQ('en26_1_2_08', 1, 2, 'Unit 4 Know your body', '"Touch your nose." 的中文意思是？', 'Touch your nose.', '摸摸你的鼻子', ['拍拍你的手', '张开你的嘴', '闭上你的眼'], 'touch 触摸，nose 鼻子。'),
  enQ('en26_1_2_09', 1, 2, 'Unit 5 At the zoo', '长着长鼻子的大象用英语怎么说？', 'elephant', 'elephant', ['tiger', 'lion', 'monkey'], 'elephant 大象，monkey 猴子，tiger 老虎，lion 狮子。'),
  enQ('en26_1_2_10', 1, 2, 'Unit 5 At the zoo', '"They are cute pandas." 中的 pandas 是指？', 'pandas', '大熊猫', ['长颈鹿', '斑马', '狮子'], 'panda 大熊猫，是我国国宝，复数加 s 为 pandas。'),
  enQ('en26_1_2_11', 1, 2, 'Unit 6 Yummy food & drinks', '单词 "milk" 和 "juice" 分别是？', 'milk and juice', '牛奶和果汁', ['米饭和水', '苹果和茶', '面包和鸡蛋'], 'milk 牛奶，juice 果汁，water 水，tea 茶。'),
  enQ('en26_1_2_12', 1, 2, 'Unit 6 Yummy food & drinks', '选出不是同一类的单词：', 'apple', 'apple', ['pen', 'pencil', 'ruler'], 'apple（苹果）是水果食物类，其余 pen、pencil、ruler 都是文具。'),

  // ======================== GRADE 2 · SEMESTER 1 (12) ========================
  enQ('en26_2_1_01', 2, 1, 'Unit 1 ABC & Phonics', '英文字母表一共有多少个字母？', 'Twenty-six letters', '26个', ['24个', '25个', '28个'], '英语共有 26 个字母，从 A 到 Z。'),
  enQ('en26_2_1_02', 2, 1, 'Unit 1 ABC & Phonics', '自然拼读：下面哪个单词中的字母 a 发短音 /æ/（如 cat）？', 'hat', 'hat', ['cake', 'name', 'make'], 'hat 中的 a 发短元音 /æ/，和 cat 一样；其余发 /eɪ/。'),
  enQ('en26_2_1_03', 2, 1, 'Unit 2 Yummy food', '问别人“你喜欢米饭吗？”，用英语怎么问？', 'Do you like rice?', 'Do you like rice?', ['Do you like meat?', 'Do you like fish?', 'Do you like noodles?'], 'rice 米饭，meat 肉，fish 鱼，noodles 面条。'),
  enQ('en26_2_1_04', 2, 1, 'Unit 2 Yummy food', '"I don\'t like tomatoes." 的意思是？', "I don't like tomatoes.", '我不喜欢西红柿', ['我喜欢土豆', '我不喜欢香蕉', '我想要西红柿'], "don't like 表示“不喜欢”，tomato 是西红柿。"),
  enQ('en26_2_1_05', 2, 1, 'Unit 3 Clothes & Weather', '天气冷了要穿的“外套”，英语单词是？', 'coat', 'coat', ['shirt', 'dress', 'shorts'], 'coat 外套，shirt 衬衫，dress 连衣裙，shorts 短裤。'),
  enQ('en26_2_1_06', 2, 1, 'Unit 3 Clothes & Weather', '天气暖和的时候穿连衣裙，英语怎么说 "a red ___"？', 'a red dress', 'dress', ['coat', 'sweater', 'cap'], 'dress 指连衣裙。'),
  enQ('en26_2_1_07', 2, 1, 'Unit 4 My day', '早上七点起床，说 "I get up at seven ___."', 'I get up at seven.', "o'clock", ['clock', 'time', 'watch'], "整点表达通常用“数字 + o'clock”。"),
  enQ('en26_2_1_08', 2, 1, 'Unit 4 My day', '晚上九点该睡觉了，"I go to ___ at nine."', 'go to bed', 'bed', ['school', 'home', 'lunch'], 'go to bed 是“上床睡觉”，go to school 是“去上学”。'),
  enQ('en26_2_1_09', 2, 1, 'Unit 5 Going places', '"I go to school by bike." 表示怎么去上学？', 'I go to school by bike.', '骑自行车', ['坐公交车', '步行', '坐小汽车'], 'by bike 骑自行车，by bus 坐公交车，walk 步行。'),
  enQ('en26_2_1_10', 2, 1, 'Unit 5 Going places', '乘公共汽车去公园，正确的介词搭配是 "___ bus"：', 'by bus', 'by', ['on', 'in', 'at'], 'by + 交通工具（中间不加冠词）表示交通方式，如 by bus / by bike。'),
  enQ('en26_2_1_11', 2, 1, 'Unit 6 Seasons & Chinese New Year', '一年有四个季节，其中 "spring" 是哪个季节？', 'spring', '春天', ['夏天', '秋天', '冬天'], 'spring 春天，summer 夏天，autumn 秋天，winter 冬天。'),
  enQ('en26_2_1_12', 2, 1, 'Unit 6 Seasons & Chinese New Year', '中国人最隆重的传统节日“春节”，向国际友人介绍常说：', 'Chinese New Year', 'Chinese New Year', ['Christmas', "Children's Day", "Teachers' Day"], 'Chinese New Year（Spring Festival）指中国春节。'),

  // ======================== GRADE 2 · SEMESTER 2 (12) ========================
  enQ('en26_2_2_01', 2, 2, 'Unit 1 Weather fun', '太阳高照、天气晴朗，用英语怎么说？', "It's sunny.", "It's sunny.", ["It's rainy.", "It's windy.", "It's snowy."], 'sunny 晴朗的，rainy 下雨的，windy 有风的，snowy 下雪的。'),
  enQ('en26_2_2_02', 2, 2, 'Unit 1 Weather fun', '堆雪人通常在冬天，雪天的英语形容词是？', 'snowy', 'snowy', ['sunny', 'hot', 'warm'], 'winter 冬天经常下雪，snowy 表示“下雪的”。'),
  enQ('en26_2_2_03', 2, 2, 'Unit 2 Free time', '"She is reading a book." 表示她正在做什么？', 'She is reading a book.', '正在看书', ['正在写字', '正在听音乐', '正在画画'], 'read a book 看书，be + 动词ing 表示“正在做某事”。'),
  enQ('en26_2_2_04', 2, 2, 'Unit 2 Free time', '"___ are you doing?" — "I\'m drawing a picture."', 'What are you doing?', 'What', ['Who', 'Where', 'How many'], '询问“正在做什么”用特殊疑问词 What。'),
  enQ('en26_2_2_05', 2, 2, 'Unit 3 Tidy up!', '"Look at the mess! Let\'s tidy up!" 中 tidy up 的意思是？', 'Tidy up your room.', '整理收拾', ['弄乱房间', '出去玩耍', '马上睡觉'], 'mess 表示“杂乱”，tidy up 是“整理、收拾好”。'),
  enQ('en26_2_2_06', 2, 2, 'Unit 3 Tidy up!', '在卧室里整理好小床，卧室的英语单词是？', 'bedroom', 'bedroom', ['kitchen', 'bathroom', 'classroom'], 'bedroom 卧室，kitchen 厨房，bathroom 浴室。'),
  enQ('en26_2_2_07', 2, 2, 'Unit 4 I can do it', '"Can you fly a kite?" 的肯定回答是？', 'Yes, I can.', 'Yes, I can.', ['Yes, I am.', 'Yes, I do.', 'No, I can.'], '用 Can you...? 提问，肯定回答用 Yes, I can.。'),
  enQ('en26_2_2_08', 2, 2, 'Unit 4 I can do it', '"They are playing hide-and-seek." 他们在玩什么游戏？', 'playing hide-and-seek', '捉迷藏', ['跳绳', '踢毽子', '荡秋千'], 'hide-and-seek 是“捉迷藏”。'),
  enQ('en26_2_2_09', 2, 2, 'Unit 5 Days of the week', '星期一到星期五中，“星期三”的正确拼写是？', 'Wednesday', 'Wednesday', ['Tuesday', 'Thursday', 'Friday'], 'Monday 周一, Tuesday 周二, Wednesday 周三, Thursday 周四, Friday 周五。'),
  enQ('en26_2_2_10', 2, 2, 'Unit 5 Days of the week', '"Happy Children\'s Day!" 是在哪个节日送上的祝福？', "Happy Children's Day!", '六一儿童节', ['教师节', '母亲节', '国庆节'], "Children's Day 是六一儿童节。"),
  enQ('en26_2_2_11', 2, 2, 'Unit 6 Helping hands', '妈妈做饭时我想主动“帮忙”，英语动词用？', 'Can I help you?', 'help', ['sleep', 'jump', 'cry'], 'help 意思是“帮助”，Can I help you? 我能帮你吗？'),
  enQ('en26_2_2_12', 2, 2, 'Unit 6 Helping hands', '下面哪个数字词与 "thirty, forty, fifty" 属于同一类（整十数）？', 'sixty', 'sixty', ['hungry', 'thirsty', 'happy'], 'sixty（60）是整十数词，其余都是形容感受的形容词。'),

  // ======================== GRADE 3 · SEMESTER 1 (12) ========================
  enQ('en26_3_1_01', 3, 1, "Unit 1 Let's be friends", '新课标外研三上第一课主题是交朋友：见到新同学介绍自己“我是大明”，可以说？', "Hello, I'm Daming.", "Hello, I'm Daming.", ['Goodbye, Daming.', 'Thank you, Daming.', 'Sit down, Daming.'], "自我介绍可以用 Hello, I'm... 或 My name is...，并说 Let's be friends!（让我们成为朋友吧！）。"),
  enQ('en26_3_1_02', 3, 1, "Unit 1 Let's be friends", '两个好朋友互相说“我们是朋友”，用英语怎么表达？', 'We are friends.', 'We are friends.', ['I am fine.', 'He is Sam.', 'You are welcome.'], 'We are friends.（We\'re friends.）表示“我们是朋友”。注意复数要用 friends。'),
  enQ('en26_3_1_03', 3, 1, 'Unit 2 My school things', '在 Unit 2 学习文具时，单词 "eraser" 指的是什么？', 'eraser', '橡皮', ['尺子', '铅笔盒', '书包'], 'eraser 橡皮，ruler 尺子，pencil case 铅笔盒，schoolbag 书包。'),
  enQ('en26_3_1_04', 3, 1, 'Unit 2 My school things', '拿着铅笔问同桌“这是什么？”，用英语应该问？', "What's this?", "What's this?", ["What's that?", 'Who is this?', 'Where is it?'], "指近处物品问“这是什么？”用 What's this?；指远处物品用 What's that?。"),
  enQ('en26_3_1_05', 3, 1, "Unit 3 It's a colourful world", '指着彩虹问“它是什么颜色的？”，正确的问句是？', 'What colour is it?', 'What colour is it?', ["What's your name?", 'How many balloons?', 'Is it a schoolbag?'], '询问颜色用固定句型 What colour is it?，回答 It\'s + 颜色词。'),
  enQ('en26_3_1_06', 3, 1, "Unit 3 It's a colourful world", '调色小实验：红色 (red) 和黄色 (yellow) 混合在一起会变成什么颜色？', 'orange', 'orange', ['green', 'purple', 'black'], 'red + yellow = orange（橙色）；blue + yellow = green（绿色）。', 2),
  enQ('en26_3_1_07', 3, 1, 'Unit 4 Fun with numbers', '想问小朋友“有多少只鸟？”，句子开头用？', 'How many birds?', 'How many', ['How old', 'How much', 'What colour'], '询问可数名词的数量（多少个）要用 How many + 可数名词复数！'),
  enQ('en26_3_1_08', 3, 1, 'Unit 4 Fun with numbers', '数一数有 11 朵花和 12 个气球，11 和 12 的英语分别是？', 'eleven and twelve', 'eleven; twelve', ['ten; eleven', 'twelve; eleven', 'nine; ten'], '10 ten, 11 eleven, 12 twelve，都要记牢哦。'),
  enQ('en26_3_1_09', 3, 1, "Unit 5 We're family", 'Unit 5 主题“我们是一家人”：爸爸的爸爸（爷爷或外公）英语是？', 'grandpa', 'grandpa', ['brother', 'uncle', 'sister'], 'grandpa（grandfather）爷爷/外公，grandma 奶奶/外婆，brother 哥哥/弟弟。'),
  enQ('en26_3_1_10', 3, 1, "Unit 5 We're family", '指着照片上远处的女孩问“那是谁？”，英语应该问？', 'Who is that?', 'Who is that?', ["What's that?", 'Where is she?', 'How is she?'], '询问“是谁”用疑问词 Who，Who is that?（那是谁？）。'),
  enQ('en26_3_1_11', 3, 1, 'Unit 6 Sweet home', 'Unit 6《甜蜜的家》学习房间词汇：全家人一起吃饭的“餐厅”或“厨房”中，做饭的“厨房”是？', 'kitchen', 'kitchen', ['living room', 'bedroom', 'bathroom'], 'kitchen 厨房，living room 客厅，bedroom 卧室，bathroom 浴室。'),
  enQ('en26_3_1_12', 3, 1, 'Unit 6 Sweet home', '"This is ___ English book. It is on the desk." 横线处填哪个冠词？', 'an English book', 'an', ['a', 'two', 'are'], 'English 以元音音素 /ɪ/ 开头，表示“一本英语书”要用 an。'),

  // ======================== GRADE 3 · SEMESTER 2 (12) ========================
  enQ('en26_3_2_01', 3, 2, 'Unit 1 Animal friends', '"What are they? They\'re ___." 表示“它们是猴子”，空格填？', "They're monkeys.", 'monkeys', ['monkey', 'pandas', 'tigers'], 'They\'re（它们是）后面要用名词复数形式，monkey 的复数是 monkeys。'),
  enQ('en26_3_2_02', 3, 2, 'Unit 1 Animal friends', '形容大象又大又壮，长颈鹿又高又瘦，大象是 "big and ___"：', 'strong', 'strong', ['short', 'thin', 'small'], 'strong 强壮的，big 大的；small 小的，short 矮的，thin 瘦的。'),
  enQ('en26_3_2_03', 3, 2, 'Unit 2 Know your body', '"He ___ two big eyes and a small mouth." 表示“他有……”，空格填？', 'He has got two big eyes.', 'has got', ['have got', 'is', 'are'], '主语 He 是第三人称单数，“拥有”要用 has got（I/you/they 用 have got）。', 2),
  enQ('en26_3_2_04', 3, 2, 'Unit 2 Know your body', '"Point to her arm and her leg." 中 arm 和 leg 分别是身体的什么部位？', 'arm and leg', '胳膊和腿', ['头和手', '脚和胳膊', '肩膀和耳朵'], 'arm 胳膊，leg 腿，head 头，hand 手，foot 脚。'),
  enQ('en26_3_2_05', 3, 2, 'Unit 3 Yummy food', '中外美食：中国传统美食“饺子”在英语里常称为？', 'dumplings', 'dumplings', ['hamburgers', 'sandwiches', 'hot dogs'], 'dumplings 饺子，noodles 面条；中华美食走向世界！'),
  enQ('en26_3_2_06', 3, 2, 'Unit 3 Yummy food', '"I like strawberries, ___ I don\'t like grapes." 表示“但是我不喜欢葡萄”，空格填？', 'but', 'but', ['and', 'or', 'so'], '前句肯定“喜欢”，后句否定“不喜欢”，表示转折用 but（但是）。'),
  enQ('en26_3_2_07', 3, 2, "Unit 4 What's your hobby?", 'Unit 4 谈论兴趣爱好："Does Lingling like painting?" 的肯定回答是？', 'Yes, she does.', 'Yes, she does.', ['Yes, he does.', 'Yes, she is.', 'Yes, I do.'], 'Lingling 是女孩用 she 代替；Does 开头的一般疑问句要用 does 回答。'),
  enQ('en26_3_2_08', 3, 2, "Unit 4 What's your hobby?", '"She likes ___ pictures and swimming." like 后面接动词常用什么形式？', 'likes drawing pictures', 'drawing', ['draw', 'draws', 'drew'], 'like doing sth. 表示“喜欢做某事（兴趣爱好）”，draw 要加 -ing。', 2),
  enQ('en26_3_2_09', 3, 2, 'Unit 5 What time is it?', '现在是早上 7:30，该吃早饭了："It\'s seven thirty. It\'s time ___ breakfast."', "It's time for breakfast.", 'for', ['to', 'at', 'in'], "It's time for + 名词（breakfast）；It's time to + 动词原形（have breakfast）。", 2),
  enQ('en26_3_2_10', 3, 2, 'Unit 5 What time is it?', '询问别人“现在几点了？”，最常用的英语句子是？', 'What time is it?', 'What time is it?', ['What day is it?', 'How old is it?', 'Where is it?'], 'What time is it? 问几点了；What day is it? 问星期几。'),
  enQ('en26_3_2_11', 3, 2, 'Unit 6 A great week', '"My mum goes to work on Saturdays, and I ___ a piano lesson."', 'on Saturdays', 'have', ['has', 'having', 'do'], '主语 I 后面一般现在时用动词原形 have，“上钢琴课”是 have a piano lesson。'),
  enQ('en26_3_2_12', 3, 2, 'Unit 6 A great week', '一个星期一共有七天，其中“星期日（周日）”是？', 'Sunday', 'Sunday', ['Saturday', 'Monday', 'Friday'], 'Sunday 星期日，Saturday 星期六；在星期几前用介词 on。'),

  // ======================== GRADE 4 · SEMESTER 1 (12) ========================
  enQ('en26_4_1_01', 4, 1, 'Unit 1 I love sports', '2026新版四上 Unit 1《我爱运动》：问朋友“你能跳得高吗？”，应该问？', 'Can you jump high?', 'Can you jump high?', ['Can you run fast?', 'Can you swim far?', 'Do you like football?'], 'jump high 跳得高，run fast 跑得快，play ping-pong 打乒乓球。'),
  enQ('en26_4_1_02', 4, 1, 'Unit 1 I love sports', '中国国球“乒乓球”，在英语中常说？', 'ping-pong', 'ping-pong', ['volleyball', 'basketball', 'football'], 'ping-pong（table tennis）乒乓球；play 后直接加球类名词，不加 the！'),
  enQ('en26_4_1_03', 4, 1, 'Unit 2 Helping at home', 'Unit 2《在家帮忙》弘扬劳动精神：“扫地”和“洗碗”分别是？', 'sweep the floor and wash the dishes', 'sweep the floor; wash the dishes', ['make the bed; feed the dog', 'water the flowers; cook dinner', 'clean the desk; read a book'], 'sweep the floor 扫地，wash the dishes 洗碗，feed the dog 喂狗。'),
  enQ('en26_4_1_04', 4, 1, 'Unit 2 Helping at home', '想请求妈妈允许“我可以帮忙把垃圾倒掉吗？”，礼貌地问：', 'May I help take out the rubbish?', 'May I help take out the rubbish?', ['Do you wash dishes?', 'Where is the floor?', 'I am tired today.'], 'May I...? / Can I...? 用于礼貌请求许可或主动提供帮助。'),
  enQ('en26_4_1_05', 4, 1, "Unit 3 What's the weather like?", 'Unit 3《天气怎么样》：询问“今天哈尔滨天气如何？”，句型是？', "What's the weather like in Harbin today?", "What's the weather like in Harbin today?", ['How many days in Harbin?', 'Where is Harbin today?', 'What colour is Harbin?'], "What's the weather like (in + 地点)? 用来询问天气状况。"),
  enQ('en26_4_1_06', 4, 1, "Unit 3 What's the weather like?", '外面刮着大风又有厚云朵，“多风又多云的”英语是？', 'windy and cloudy', 'windy and cloudy', ['sunny and hot', 'rainy and snowy', 'warm and dry'], 'wind（风）→ windy，cloud（云）→ cloudy，rain（雨）→ rainy，snow（雪）→ snowy。'),
  enQ('en26_4_1_07', 4, 1, 'Unit 4 Wonderful seasons', 'Unit 4《美好的四季》：树叶变黄、天气凉爽的秋天是？', 'autumn', 'autumn', ['spring', 'summer', 'winter'], 'autumn（美式也称 fall）指秋天，天气特征是 cool（凉爽的）。'),
  enQ('en26_4_1_08', 4, 1, 'Unit 4 Wonderful seasons', '"It\'s warm in spring. We can ___."（放风筝）', 'fly a kite', 'fly a kite', ['go skating', 'make a snowman', 'eat ice cream'], '春天温暖可以放风筝（fly a kite），冬天寒冷可以堆雪人（make a snowman）。'),
  enQ('en26_4_1_09', 4, 1, "Unit 5 Let's go!", 'Unit 5《我们出发吧》：环保绿色出行，“乘地铁”用英语怎么说？', 'by subway', 'by subway', ['by plane', 'by ship', 'by truck'], 'subway 地铁，train 火车，plane 飞机，ship 轮船；by + 交通工具表示出行方式。'),
  enQ('en26_4_1_10', 4, 1, "Unit 5 Let's go!", '提议周末“一起坐火车去北京玩吧！”，应该说？', "Let's go to Beijing by train!", "Let's go to Beijing by train!", ["Let's goes to Beijing!", 'We went to Beijing tomorrow.', 'Going to Beijing by train.'], "Let's 后面必须接动词原形，表达热情邀约。"),
  enQ('en26_4_1_11', 4, 1, 'Unit 6 Find your way', 'Unit 6《找对路》：问路时礼貌开口并问“请问电影院在哪里？”：', 'Excuse me. Where is the cinema?', 'Excuse me. Where is the cinema?', ['Thank you. Go away.', 'Turn left is cinema.', 'How much is the cinema?'], '问路前先说 Excuse me.（打扰一下），cinema 电影院，supermarket 超市，hospital 医院。'),
  enQ('en26_4_1_12', 4, 1, 'Unit 6 Find your way', '给迷路的游客指路“直走，然后在第一个路口左转”：', 'Go straight on, and turn left.', 'Go straight on; turn left', ['Turn right; go back', 'Stop here; sit down', 'Jump high; turn right'], 'go straight on 直走，turn left 向左转，turn right 向右转。'),

  // ======================== GRADE 4 · SEMESTER 2 (12) ========================
  enQ('en26_4_2_01', 4, 2, 'Unit 1 Nice people', '"This is Maomao. She\'s very nice, but she\'s a bit ___."（有点害羞）', 'She is a bit shy.', 'shy', ['clever', 'naughty', 'cool'], 'shy 害羞的，clever 聪明的，naughty 淘气的，helpful 乐于助人的。'),
  enQ('en26_4_2_02', 4, 2, 'Unit 1 Nice people', '夸赞同学们在实验室里聪明又勤奋，可以用形容词？', 'clever', 'clever', ['heavy', 'windy', 'old'], 'clever 表示“聪明的”，形容人的品格和能力。'),
  enQ('en26_4_2_03', 4, 2, 'Unit 2 Around the world', '跨文化认知：英国伦敦有 Big Ben（大本钟），中国北京最著名的古代建筑奇观是？', 'The Great Wall', 'The Great Wall', ['Tower Bridge', 'Hyde Park', 'Big Ben'], 'The Great Wall 是中国万里长城；Tower Bridge 伦敦塔桥，Big Ben 大本钟。'),
  enQ('en26_4_2_04', 4, 2, 'Unit 2 Around the world', '"Beijing is an old ___ with many modern buildings."（城市）', 'Beijing is an old city.', 'city', ['village', 'river', 'mountain'], 'city 城市，capital 首都；Beijing is the capital of China.。'),
  enQ('en26_4_2_05', 4, 2, 'Unit 3 Future life', '"One day, robots will help people do ___."（家务劳动）', 'Robots will do housework.', 'housework', ['homework', 'nothing', 'mistakes'], 'housework 家务活；机器人可以帮忙做家务，但作业 homework 还是要自己写哦！'),
  enQ('en26_4_2_06', 4, 2, 'Unit 3 Future life', '用一般将来时表示“下周一我将去游泳”：', 'On Monday I will go swimming.', 'will go', ['went', 'goes', 'going'], 'will + 动词原形构成一般将来时，表示将要发生的事。'),
  enQ('en26_4_2_07', 4, 2, 'Unit 4 Holiday plans', '一般将来时询问“明天海口会很热吗？”：', 'Will it be hot in Haikou tomorrow?', 'Will it be hot in Haikou tomorrow?', ['Does it hot tomorrow?', 'Did it hot tomorrow?', 'Is it will hot tomorrow?'], 'hot 是形容词，will 后面必须加上 be 动词原形：Will it be hot...?'),
  enQ('en26_4_2_08', 4, 2, 'Unit 4 Holiday plans', '计划去郊游，“你打算带上你的风筝吗？”英语怎么问？', 'Will you take your kite?', 'Will you take your kite?', ['Did you take your kite?', 'Are you take your kite?', 'Does he take a kite?'], 'Will you + 动词原形...? 用来询问将来的打算。'),
  enQ('en26_4_2_09', 4, 2, 'Unit 5 Then and now', '"They were young then. Now they ___ old."', 'They were young then.', 'are', ['were', 'was', 'is'], '前半句 then（那时）用过去式 were；后半句 Now（现在）且主语为 they，用 are。'),
  enQ('en26_4_2_10', 4, 2, 'Unit 5 Then and now', '"Were you at the library yesterday afternoon?" — "Yes, I ___."', 'Yes, I was.', 'was', ['were', 'am', 'did'], '问句主语是 you，回答转为第一人称 I，一般过去时配 was。', 2),
  enQ('en26_4_2_11', 4, 2, 'Unit 6 Fun memories', '不规则动词过去式：go — went，那么 see 和 sing 的过去式分别是？', 'saw and sang', 'saw; sang', ['seed; singed', 'sees; sings', 'ate; drank'], 'see 的过去式是 saw，sing 的过去式是 sang。', 2),
  enQ('en26_4_2_12', 4, 2, 'Unit 6 Fun memories', '"Did he visit the science museum last Sunday?" 的否定回答是：', "No, he didn't.", "No, he didn't.", ["No, he wasn't.", "No, he doesn't.", "Yes, he didn't."], "Did 开头的一般疑问句，否定回答固定用 No, 主语 + didn't.。"),

  // ======================== GRADE 5 · SEMESTER 1 (12) ========================
  enQ('en26_5_1_01', 5, 1, 'Unit 1 Travel memories', '"When did you come back from Chengdu?" — "We ___ back last Sunday."', 'We came back last Sunday.', 'came', ['come', 'comes', 'coming'], 'last Sunday（上周日）提示用一般过去时，come 的不规则过去式是 came。'),
  enQ('en26_5_1_02', 5, 1, 'Unit 1 Travel memories', '"Where did you go at the weekend?" — "We ___ the National Museum."', 'We visited the museum.', 'visited', ['visit', 'visiting', 'will visit'], '回答 did 提问的过去动作，动词 visit 用过去式 visited。'),
  enQ('en26_5_1_03', 5, 1, 'Unit 2 Smart shopping', '"How ___ cheese did Mum buy?" — "Half a kilo."', 'How much cheese?', 'much', ['many', 'long', 'old'], 'cheese（奶酪）是不可数名词，询问多少用 How much。'),
  enQ('en26_5_1_04', 5, 1, 'Unit 2 Smart shopping', '"How ___ pears do we need for the picnic?" — "Six pears."', 'How many pears?', 'many', ['much', 'heavy', 'often'], 'pears（梨）是可数名词复数，询问数量用 How many。'),
  enQ('en26_5_1_05', 5, 1, 'Unit 3 Lost and found', '"Whose T-shirt is it?" — "It\'s ___."（我的）', "It's mine.", 'mine', ['my', 'me', 'I'], '名词性物主代词 mine = my T-shirt；形容词性物主代词 my 后面必须接名词。', 2),
  enQ('en26_5_1_06', 5, 1, 'Unit 3 Lost and found', '"Where did you find your lost cap?" — "I ___ it under the chair."', 'I found it.', 'found', ['find', 'finds', 'finding'], '问句用了 did，答句动词 find 用过去式 found。'),
  enQ('en26_5_1_07', 5, 1, 'Unit 4 Helping & Caring', '"This kind dog helps a blind man. The man can\'t ___."', "He can't see.", 'see', ['hear', 'walk', 'speak'], 'blind 失明的，看不见（can\'t see）；deaf 失聪的，听不见（can\'t hear）。'),
  enQ('en26_5_1_08', 5, 1, 'Unit 4 Helping & Caring', '"Can you pass the basketball well?" — "Yes, I can ___ it well."', 'pass it well', 'pass', ['passing', 'passed', 'passes'], '情态动词 can 后面永远接动词原形 pass。'),
  enQ('en26_5_1_09', 5, 1, 'Unit 5 School life & Feelings', '"What time does your school start?" — "My school ___ at eight o\'clock."', 'starts at eight', 'starts', ['start', 'started', 'starting'], 'My school 是第三人称单数，一般现在时动词 start 加 s。'),
  enQ('en26_5_1_10', 5, 1, 'Unit 5 School life & Feelings', '连续下雨不能出去踢球感到无聊："Are you feeling ___?"', 'feeling bored', 'bored', ['angry', 'excited', 'proud'], 'bored 无聊的，angry 生气的，excited 兴奋的，proud 自豪的。'),
  enQ('en26_5_1_11', 5, 1, 'Unit 6 Rules around us', '在图书馆自习时看到警示牌：“禁止大声喧哗！”英语是？', "Don't shout in the library!", "Don't shout in the library!", ['Not shout here!', 'No to shout!', 'Can shout loudly!'], "否定祈使句结构为 Don't + 动词原形，用于表达公共场所规则。"),
  enQ('en26_5_1_12', 5, 1, 'Unit 6 Rules around us', '"There ___ only nineteen crayons in the art box."', 'nineteen crayons', 'are', ['is', 'was', 'be'], 'nineteen crayons 为可数复数，There be 句型现在时用 are。'),

  // ======================== GRADE 5 · SEMESTER 2 (12) ========================
  enQ('en26_5_2_01', 5, 2, 'Unit 1 Great changes', '"Thirty years ago, we ___ in a small house. Now we live in a bright flat."', 'lived in a small house', 'lived', ['live', 'lives', 'will live'], 'Thirty years ago（三十年前）提示用一般过去时 lived。'),
  enQ('en26_5_2_02', 5, 2, 'Unit 1 Great changes', '"Twenty years ago, Mr Li was a teacher. He ___ Chinese."（教语文）', 'He taught Chinese.', 'taught', ['teach', 'teaches', 'learned'], 'teach（教）的过去式是不规则变化 taught。'),
  enQ('en26_5_2_03', 5, 2, 'Unit 2 Food & Culture', '"What did she have for dinner?" — "She ___ Beijing Roast Duck."', 'had dinner', 'had', ['has', 'have', 'eating'], '问句有 did，回答用 have 的过去式 had。'),
  enQ('en26_5_2_04', 5, 2, 'Unit 2 Food & Culture', '"She didn\'t ___ a smartphone ten years ago."', "She didn't have it.", 'have', ['had', 'has', 'having'], "助动词 didn't 后面的实义动词必须恢复原形 have。"),
  enQ('en26_5_2_05', 5, 2, 'Unit 3 Science & Library', '"Let\'s make a class library! These e-books are ___ space science."（关于太空科学的）', 'books about science', 'about', ['for', 'with', 'at'], 'books about... 表示“关于……的书”。'),
  enQ('en26_5_2_06', 5, 2, 'Unit 3 Science & Library', '"Thank you for ___ our science project!" 横线处应填？', 'Thank you for helping us!', 'helping', ['help', 'helped', 'to help'], '介词 for 后面接动词时要用动名词 -ing 形式（thank you for doing）。', 2),
  enQ('en26_5_2_07', 5, 2, 'Unit 4 China is wonderful', '"Xinjiang is in the ___ of China. It\'s famous for sweet grapes."（西部）', 'in the west of China', 'west', ['east', 'south', 'north'], 'east 东，west 西，south 南，north 北；新疆位于中国西部。'),
  enQ('en26_5_2_08', 5, 2, 'Unit 4 China is wonderful', '"This backpack is nice, and it\'s very ___ to carry on a trip."（轻便的）', 'light to carry', 'light', ['heavy', 'broken', 'hard'], 'light 轻便的，heavy 沉重的，broken 破损的。'),
  enQ('en26_5_2_09', 5, 2, 'Unit 5 Jobs & Dreams', '"My aunt works in a hospital and helps sick people. She\'s a ___."（医生）', 'She is a doctor.', 'doctor', ['postman', 'worker', 'driver'], '在医院救死扶伤的职业是 doctor（医生）或 nurse（护士）。'),
  enQ('en26_5_2_10', 5, 2, 'Unit 5 Jobs & Dreams', '"I\'ll make a paper dragon for my friend." 这里 I\'ll 是什么的缩写？', "I'll make a paper dragon.", 'I will', ['I am', 'I have', 'I would'], "I'll = I will，表示“我将要”。"),
  enQ('en26_5_2_11', 5, 2, 'Unit 6 Ready for a trip', '出发前关心队友行李，问“你准备好去旅行了吗？”：', 'Are you ready for your trip?', 'Are you ready for your trip?', ['Where are you going?', 'When are you leaving?', 'Who is going with you?'], 'be ready for... 表示“为……做好准备”。'),
  enQ('en26_5_2_12', 5, 2, 'Unit 6 Ready for a trip', '"The children watched a funny show and ___ a lot."（笑了很多）', 'We laughed a lot.', 'laughed', ['cried', 'shouted', 'slept'], 'watched 和 and 后面并列，都用一般过去时 laughed。'),

  // ======================== GRADE 6 · SEMESTER 1 (12) ========================
  enQ('en26_6_1_01', 6, 1, 'Unit 1 Amazing China', '"How ___ is the Great Wall?" — "It\'s more than twenty thousand kilometres long."', 'How long is the Great Wall?', 'long', ['big', 'tall', 'old'], '回答有长度（kilometres long），用 How long（多长）提问。'),
  enQ('en26_6_1_02', 6, 1, 'Unit 1 Amazing China', '"___ millions of visitors come to visit Beijing every year." 表达“成百上千万的”，用？', 'Millions of people', 'Millions of', ['Million of', 'Millions', 'Two millions'], 'millions of 表示概数“数百万的”；具体数字后才用 two million（不加 s 和 of）。', 2),
  enQ('en26_6_1_03', 6, 1, 'Unit 2 Hobbies & Sharing', '"Collecting Chinese stamps is my ___."（爱好）', 'Collecting stamps is my hobby.', 'hobby', ['habit', 'letter', 'postcard'], 'hobby 兴趣爱好；动词短语作主语要用动名词 Collecting。'),
  enQ('en26_6_1_04', 6, 1, 'Unit 2 Hobbies & Sharing', '"Have you got ___ picture books about Chinese Kung Fu?"', 'Have you got any books?', 'any', ['some', 'a', 'much'], 'some 常用于肯定句，疑问句和否定句中通常改用 any。'),
  enQ('en26_6_1_05', 6, 1, 'Unit 3 Chinese festivals', '用英语向外国朋友介绍中秋节：“人们一起赏月并吃月饼。”', 'People watch the moon and eat moon cakes.', 'eat moon cakes', ['eat zongzi', 'eat dumplings', 'eat turkey'], 'Mid-Autumn Festival 中秋节吃月饼（moon cakes）；端午节吃粽子（zongzi）。'),
  enQ('en26_6_1_06', 6, 1, 'Unit 3 Chinese festivals', '“春节、元宵节、端午节、中秋节”中，在农历正月十五吃汤圆看花灯的是？', 'The Lantern Festival', 'The Lantern Festival', ['The Dragon Boat Festival', 'Thanksgiving', 'Flag Day'], 'The Lantern Festival 元宵节，有看花灯、猜灯谜、吃元宵/汤圆习俗。'),
  enQ('en26_6_1_07', 6, 1, 'Unit 4 Pen friends worldwide', '"Can you ___ my pen friend? I can write to you in Chinese and English."', 'be my pen friend', 'be', ['am', 'is', 'are'], '情态动词 Can 后必须接动词原形，be 动词的原形就是 be。'),
  enQ('en26_6_1_08', 6, 1, 'Unit 4 Pen friends worldwide', '"Daming has got a Chinese dragon kite, ___ we often fly it in the park."', 'and we often fly it', 'and', ['but', 'or', 'because'], '前后两句是顺承关系，用 and 连接；转折才用 but。'),
  enQ('en26_6_1_09', 6, 1, 'Unit 5 Protect animals', '"Giant pandas love bamboo. They eat ___ twelve hours a day."', 'for twelve hours a day', 'for', ['in', 'at', 'on'], 'for + 一段时间，表示动作持续的时长。'),
  enQ('en26_6_1_10', 6, 1, 'Unit 5 Protect animals', '呼吁保护濒危野生动物：“让我们一起爱护自然、保护动物！”', "Let's protect wild animals together!", 'protect', ['hurt', 'hunt', 'forget'], 'protect 保护（名词 protection）。'),
  enQ('en26_6_1_11', 6, 1, 'Unit 6 Good habits & Rules', '"I ___ tidy my desk after school, and I ___ go to bed too late."（经常；从不）', 'often; never', 'often; never', ['never; always', 'always; often', 'sometimes; always'], '频度副词：always(总是) > often(经常) > sometimes(有时) > never(从不)。'),
  enQ('en26_6_1_12', 6, 1, 'Unit 6 Good habits & Rules', '"There ___ some fresh milk and two apples on the table."', 'There is some milk.', 'is', ['are', 'were', 'have'], 'There be 句型遵循就近原则：靠近 be 动词的是不可数名词 some milk，所以用 is。', 2),

  // ======================== GRADE 6 · SEMESTER 2 (12) ========================
  enQ('en26_6_2_01', 6, 2, 'Unit 1 Healthy eating', '合理膳食很关键：水果和蔬菜能让我们保持健康，"keep us ___"：', 'keep us healthy', 'healthy', ['hungry', 'thirsty', 'sleepy'], 'healthy 健康的（名词 health），keep + 宾语 + 形容词 表示“使……保持某种状态”。'),
  enQ('en26_6_2_02', 6, 2, 'Unit 1 Healthy eating', '在餐厅点餐时礼貌说出想要的食物：“我想要一份面条和一杯果汁，谢谢。”', 'I want some noodles and a glass of juice, please.', 'I want some noodles and a glass of juice, please.', ['How much are they?', 'Enjoy your meal!', 'No, thank you.'], '礼貌点餐常用 I want / I\'d like ..., please.。'),
  enQ('en26_6_2_03', 6, 2, 'Unit 2 Weather & Nature', '天气预报说明天北京将下雪："It will ___ in Beijing tomorrow."', 'It will snow.', 'snow', ['snowy', 'raining', 'sunny'], 'will 后接动词原形，snow 既可作名词“雪”也可作动词“下雪”。'),
  enQ('en26_6_2_04', 6, 2, 'Unit 2 Weather & Nature', '"In this photo, the sun is ___ warmly and the birds are singing."', 'The sun is shining.', 'shining', ['shine', 'shines', 'shone'], '现在进行时 be + doing；shine 去末尾不发音的 e 加 ing 为 shining。'),
  enQ('en26_6_2_05', 6, 2, 'Unit 3 Helping & Teamwork', '"The bags are heavy. Who can help me? I can\'t ___ them all."', "I can't carry them.", 'carry', ['drop', 'fly', 'blow'], 'carry 搬运、拿动；drop 掉落。'),
  enQ('en26_6_2_06', 6, 2, 'Unit 3 Helping & Teamwork', '"He\'s playing the suona loudly, ___ the telephone rings."', 'but the phone rings', 'but', ['and', 'so', 'or'], '正在做一件事时突然被另一件事打断，用 but 连接。'),
  enQ('en26_6_2_07', 6, 2, 'Unit 4 Space exploration', '"Chinese taikonauts ___ into space in Shenzhou spaceships and did science lessons!"', 'flew into space', 'flew', ['fly', 'flies', 'flying'], '讲述过去已完成的航天壮举，用 fly 的不规则过去式 flew（taikonaut 特指中国航天员）。', 2),
  enQ('en26_6_2_08', 6, 2, 'Unit 4 Space exploration', '"Yang Liwei ___ about 21 hours in space in Shenzhou V in 2003."', 'spent 21 hours', 'spent', ['spend', 'took', 'cost'], '人作主语“花费（度过）时间”用 spend，过去式是 spent。'),
  enQ('en26_6_2_09', 6, 2, 'Unit 5 Our role models', '向楷模学习："Why do you admire Yuan Longping?" — "___ he helped feed millions of people."', 'Because he helped people.', 'Because', ['So', 'But', 'When'], 'Why 提问原因，固定用 Because 回答；英语中 because 和 so 不能在同句中连用。'),
  enQ('en26_6_2_10', 6, 2, 'Unit 5 Our role models', '"Helen Keller couldn\'t see or hear, ___ she became a great role model for us all."', 'a role model', 'role model', ['spaceship', 'weather', 'dictionary'], 'role model 意思是“榜样、楷模”。'),
  enQ('en26_6_2_11', 6, 2, 'Unit 6 Hello, middle school!', '"We\'re going to start ___ school this September. Let\'s keep on learning!"（中学）', 'middle school', 'middle', ['primary', 'high', 'kindergarten'], 'primary school 小学，middle school 中学；keep on + 动词-ing 表示“坚持做……”。'),
  enQ('en26_6_2_12', 6, 2, 'Unit 6 Hello, middle school!', '毕业留言写下“祝你每天都快乐！Best wishes ___ you!”：', 'Best wishes to you!', 'to', ['for', 'at', 'of'], 'Best wishes to you! 和 Wishing you happiness every day! 是毕业最美好的祝福。'),
];
