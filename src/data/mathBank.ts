import type { Grade, Question } from '../types';

function mathQ(
  id: string,
  grade: Grade,
  semester: 1 | 2,
  unit: string,
  prompt: string,
  correct: string,
  wrongs: [string, string, string],
  explanation: string,
  difficulty: 1 | 2 | 3 = 1
): Question {
  const textbook = `北京师大版数学(2026新版) ${grade}年级${semester === 1 ? '上册' : '下册'}`;
  const slot = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 4;
  const arr = [...wrongs];
  arr.splice(slot, 0, correct);
  return {
    id,
    subject: 'math',
    grade,
    semester,
    textbook,
    unit,
    prompt,
    options: arr as [string, string, string, string],
    answerIndex: slot as 0 | 1 | 2 | 3,
    explanation,
    difficulty,
  };
}

export const MATH_CURATED_BANK: Question[] = [
  // ======================== GRADE 1 · SEMESTER 1 (7) ========================
  mathQ('ma26_1_1_01', 1, 1, '我上学啦', '开学整理书包准备上学，下列哪个数字表示“没有”（如文具盒里一支铅笔也没有）？', '0', ['1', '5', '10'], '“0”不仅可以表示什么都没有，还可以作为尺子上的起点。'),
  mathQ('ma26_1_1_02', 1, 1, '第一单元 生活中的数', '比 7 大、比 10 小的整数有哪些？', '8 和 9', ['6 和 7', '9 和 10', '7 和 8'], '按数的顺序 7 < 8 < 9 < 10，所以比 7 大又比 10 小的整数是 8 和 9。'),
  mathQ('ma26_1_1_03', 1, 1, '第二单元 5以内数加与减', '盘子里原来有 5 颗草莓，淘气吃掉了 2 颗，还剩几颗？', '3颗', ['2颗', '4颗', '7颗'], '从总数 5 里面去掉 2 用减法：5 - 2 = 3（颗）。'),
  mathQ('ma26_1_1_04', 1, 1, '第三单元 整理与分类', '整理书包时，把“铅笔、尺子、橡皮”放在一起，把“苹果、香蕉”放在一起，这是按什么标准分类？', '按用途（文具和水果）', ['按颜色', '按大小', '按数字顺序'], '同一类物品有相同用途，文具用于学习，水果用于食用。'),
  mathQ('ma26_1_1_05', 1, 1, '第四单元 10以内数加与减', '小朋友排队做操，小明前面有 4 人，后面有 3 人，这一队一共有多少人？', '8人', ['7人', '6人', '9人'], '别忘了加上小明自己：4 + 1 + 3 = 8（人）。', 2),
  mathQ('ma26_1_1_06', 1, 1, '综合实践 介绍我的教室', '向新同学介绍我的教室时，黑板通常在讲桌的（ ），天花板在我们的（ ）面。', '前面；上', ['后面；下', '左面；前', '上面；后'], '运用“上、下、前、后、左、右”方位词可以清楚介绍教室空间布局。'),
  mathQ('ma26_1_1_07', 1, 1, '第五单元 有趣的立体图形', '下面哪个立体图形最容易在桌面上向任意方向滚动，每个面都是曲的？', '球', ['正方体', '长方体', '圆柱'], '球没有平平的面，最容易向各个方向滚动。'),

  // ======================== GRADE 1 · SEMESTER 2 (7) ========================
  mathQ('ma26_1_2_01', 1, 2, '第一单元 20以内数与加减法', '16 里面有（ ）个十和（ ）个一。', '1；6', ['6；1', '10；6', '1；16'], '十位上是 1 表示 1 个十，个位上是 6 表示 6 个一。'),
  mathQ('ma26_1_2_02', 1, 2, '第一单元 20以内数与加减法', '树上有 15 个苹果，摘走了 7 个，树上还剩几个苹果？', '8个', ['7个', '9个', '22个'], '15 - 7 = 8（个），可以用“破十法”：10 - 7 = 3，3 + 5 = 8。'),
  mathQ('ma26_1_2_03', 1, 2, '第二单元 图形大变身(一)', '用 2 个完全一样的正方形并排拼在一起，一定能拼成一个？', '长方形', ['大正方形', '三角形', '圆'], '2 个同样大小的正方形并排拼起来是长方形（需要 4 个才能拼成大正方形）。'),
  mathQ('ma26_1_2_04', 1, 2, '第二单元 图形大变身(一)', '传统智力玩具“七巧板”中，一共有多少块三角形？', '5块', ['3块', '4块', '7块'], '七巧板共有 7 块：5 块三角形、1 块正方形、1 块平行四边形。'),
  mathQ('ma26_1_2_05', 1, 2, '第三单元 100以内数的认识', '从右边起，第一位是个位，第二位是十位，第三位是什么位？', '百位', ['千位', '万位', '高位'], '整数数位顺序（从右往左）：个位、十位、百位……'),
  mathQ('ma26_1_2_06', 1, 2, '第四单元 100以内数加与减(一)', '用竖式计算两位数加减法时，一定要注意？', '相同数位对齐', ['从十位算起', '数字从大到小排', '不需要进位'], '笔算加减法要做到：相同数位对齐，从个位算起。'),
  mathQ('ma26_1_2_07', 1, 2, '综合实践 数学连环画', '淘气在数学连环画里画了 24 颗星星，笑笑比淘气多画 8 颗，笑笑画了多少颗？', '32颗', ['16颗', '28颗', '34颗'], '求比一个数多几用加法：24 + 8 = 32（颗）。'),

  // ======================== GRADE 2 · SEMESTER 1 (7) ========================
  mathQ('ma26_2_1_01', 2, 1, '第一单元 100以内数加与减(二)', '学校花园有 38 盆红花，45 盆黄花，搬走 20 盆后还剩多少盆？', '63盆', ['83盆', '53盆', '73盆'], '先求一共：38 + 45 = 83（盆），再减搬走的：83 - 20 = 63（盆）。'),
  mathQ('ma26_2_1_02', 2, 1, '第二单元 测量(一)', '教室门的高度大约是 2（ ）。', '米', ['厘米', '毫米', '千米'], '小朋友身高约 1 米多，教室门高大约 2 米。'),
  mathQ('ma26_2_1_03', 2, 1, '第二单元 测量(一)', '用断了一截的直尺量铅笔，一端对准刻度 2 厘米，另一端对准刻度 9 厘米，铅笔长？', '7厘米', ['9厘米', '11厘米', '6厘米'], '9 - 2 = 7（厘米）。起点不是 0 时，要用终点刻度减去起点刻度！', 2),
  mathQ('ma26_2_1_04', 2, 1, '第三单元 数一数与乘法', '把加法算式“6 + 6 + 6 + 6”改写成乘法算式是？', '6 × 4', ['6 + 4', '6 × 6', '4 × 4'], '4 个 6 相加，可以写作 6 × 4 或 4 × 6。'),
  mathQ('ma26_2_1_05', 2, 1, '第四单元 乘法口诀(一)', '根据口诀“七八五十六”不能写出的算式是？', '56 - 7 = 49', ['7 × 8 = 56', '8 × 7 = 56', '56 ÷ 8 = 7'], '乘法口诀通常对应乘法和除法算式，不对应减法。'),
  mathQ('ma26_2_1_06', 2, 1, '第六单元 分一分与除法', '把 24 颗糖平均分给 6 个小朋友，每人分到几颗？', '4颗', ['3颗', '5颗', '6颗'], '平均分用除法：24 ÷ 6 = 4（颗）。'),
  mathQ('ma26_2_1_07', 2, 1, '综合实践 欢乐购物街', '在“欢乐购物街”实践活动中，奇思买了一支 8 角的铅笔和一块 7 角的橡皮，付了 2 元，应找回？', '5角', ['1元5角', '3角', '8角'], '共花费 8 角 + 7 角 = 15 角（1元5角）；2 元 = 20 角，找回 20 - 15 = 5（角）。', 2),

  // ======================== GRADE 2 · SEMESTER 2 (7) ========================
  mathQ('ma26_2_2_01', 2, 2, '第一单元 除法', '在有余数的除法算式“□ ÷ 6 = 4 …… △”中，余数△最大只能是几？', '5', ['6', '4', '7'], '余数必须比除数小！除数是 6，所以余数最大是 5。', 2),
  mathQ('ma26_2_2_02', 2, 2, '第一单元 除法·租船', '25 个同学去划船，每条船最多坐 4 人，至少需要租几条船？', '7条', ['6条', '5条', '8条'], '25 ÷ 4 = 6（条）……1（人），剩下的 1 人也要坐 1 条船，6 + 1 = 7（条）。', 2),
  mathQ('ma26_2_2_03', 2, 2, '第二单元 方向与位置', '面向早晨升起的太阳时，你的前面是东，后面是西，那么左面是？', '北', ['南', '东', '西'], '方位口诀：面东背西，左北右南。'),
  mathQ('ma26_2_2_04', 2, 2, '第三单元 生活中的大数', '由 3 个千、5 个百和 8 个一组成的数是？', '3508', ['3580', '3058', '358'], '千位是 3，百位是 5，十位一个也没有写 0 占位，个位是 8，写作 3508。'),
  mathQ('ma26_2_2_05', 2, 2, '第四单元 测量(二)', '高铁和高速公路上计量城市之间的较长路程常用什么长度单位？', '千米', ['米', '分米', '毫米'], '计量较长路程常用千米（km），1 千米 = 1000 米。'),
  mathQ('ma26_2_2_06', 2, 2, '第六单元 认识图形', '长方形的对边相等，四个角都是什么角？', '直角', ['锐角', '钝角', '平角'], '长方形和正方形的四个角都是 90° 的直角。'),
  mathQ('ma26_2_2_07', 2, 2, '第七单元 时、分、秒', '时针走一大格是 1 时，分针走一小格是 1 分。分针走一圈是多少分？', '60分', ['12分', '30分', '100分'], '钟面共 60 个小格，分针走一圈是 60 分 = 1 时。'),

  // ======================== GRADE 3 · SEMESTER 1 (7) ========================
  mathQ('ma26_3_1_01', 3, 1, '第一单元 混合运算', '计算“24 + 16 ÷ 4”时，应该先算什么？', '先算 16 ÷ 4', ['先算 24 + 16', '从左到右随便算', '先算 24 ÷ 4'], '没有括号的混合运算，先算乘除法，后算加减法：24 + 4 = 28。'),
  mathQ('ma26_3_1_02', 3, 1, '第一单元 混合运算', '把“18 + 12 = 30”和“30 ÷ 5 = 6”合并成一个综合算式是？', '(18 + 12) ÷ 5 = 6', ['18 + 12 ÷ 5 = 6', '18 ÷ 5 + 12 = 6', '30 ÷ (18 + 12) = 6'], '需要先算加法，必须给 18 + 12 加上小括号改变运算顺序。', 2),
  mathQ('ma26_3_1_03', 3, 1, '第四单元 我们生活的空间·周长', '一个正方形的周长是 36 厘米，它的边长是多少厘米？', '9厘米', ['6厘米', '12厘米', '18厘米'], '正方形周长 = 边长 × 4，所以边长 = 36 ÷ 4 = 9（厘米）。'),
  mathQ('ma26_3_1_04', 3, 1, '第四单元 我们生活的空间·周长', '两个边长都是 3 厘米的正方形拼成一个长方形，这个长方形的周长是？', '18厘米', ['24厘米', '12厘米', '15厘米'], '拼成的长方形长 6 厘米、宽 3 厘米，周长 = (6 + 3) × 2 = 18（厘米）（合并处少了 2 条边）。', 3),
  mathQ('ma26_3_1_05', 3, 1, '第五单元 乘与除', '0 乘任何数都得（ ）。', '0', ['1', '那个数本身', '不一定'], '0 × 任何数 = 0。'),
  mathQ('ma26_3_1_06', 3, 1, '综合实践 年月日的秘密', '2026年是平年还是闰年？紧接着2026年之后的下一个闰年是哪一年？', '2026年是平年，下一个闰年是2028年', ['2026年是闰年，下一个是2030年', '2026年是平年，下一个闰年是2027年', '2026年是平年，下一个闰年是2100年'], '2026 ÷ 4 有余数，所以 2026 年是平年（全年365天）；2028 ÷ 4 = 507 整除，2028年是下一个闰年；注意2100不能被400整除不是闰年。', 2),
  mathQ('ma26_3_1_07', 3, 1, '第六单元 认识小数', '3.05 元表示的是多少钱？', '3元5分', ['3元5角', '3元50分', '30元5角'], '小数点前是元，第一位是角（0角），第二位是分（5分）。'),

  // ======================== GRADE 3 · SEMESTER 2 (7) ========================
  mathQ('ma26_3_2_01', 3, 2, '第一单元 除法', '三位数除以一位数“□36 ÷ 5”，要使商是三位数，□里最小可以填？', '5', ['4', '6', '1'], '被除数百位上的数要大于或等于除数 5，商才是三位数，最小填 5。', 2),
  mathQ('ma26_3_2_02', 3, 2, '第二单元 图形的运动', '推拉教室的铝合金窗户属于什么现象？', '平移', ['旋转', '对称', '放大'], '窗户沿直线滑动，位置变化但方向不变，是平移现象。'),
  mathQ('ma26_3_2_03', 3, 2, '第三单元 乘法', '计算“25 × 40”的结果末尾有几个 0？', '3个0', ['1个0', '2个0', '4个0'], '25 × 40 = 1000，末尾一共有 3 个 0，不能只看 40 后面的 1 个 0！', 2),
  mathQ('ma26_3_2_04', 3, 2, '综合实践 曹冲称象的故事', '在“曹冲称象”活动中，船上装满和刻线同样重的石头后，共称得石头重 2 吨 500 千克。这头大象重多少千克？', '2500千克', ['2050千克', '700千克', '25000千克'], '运用等量代换思想：大象重量 = 石头总重 = 2 × 1000 + 500 = 2500（千克）。', 2),
  mathQ('ma26_3_2_05', 3, 2, '第五单元 面积', '边长是 1 分米的正方形，面积是 1 平方分米，它等于多少平方厘米？', '100平方厘米', ['10平方厘米', '1000平方厘米', '40平方厘米'], '1 分米 = 10 厘米，面积 = 10 × 10 = 100 平方厘米。'),
  mathQ('ma26_3_2_06', 3, 2, '第五单元 面积', '一个长方形花坛面积是 48 平方米，长是 8 米，它的宽是多少米？', '6米', ['4米', '8米', '40米'], '宽 = 长方形面积 ÷ 长 = 48 ÷ 8 = 6（米）。'),
  mathQ('ma26_3_2_07', 3, 2, '第六单元 认识分数', '把一个西瓜平均切成 8 块，小明吃了 3 块，他吃了这个西瓜的？', '3/8', ['1/8', '5/8', '3/5'], '平均分成 8 份取其中 3 份，用分数表示为 3/8。'),

  // ======================== GRADE 4 · SEMESTER 1 (7) ========================
  mathQ('ma26_4_1_01', 4, 1, '第一单元 认识更大的数', '把 4980000 改写成用“万”作单位的数是？', '498万', ['4980万', '500万', '49.8万'], '去掉末尾 4 个 0 加上“万”字：4980000 = 498 万。'),
  mathQ('ma26_4_1_02', 4, 1, '第二单元 线与角', '把一个半圆平均分成 180 份，1 份所对的角是 1°。1 个平角等于几个直角？', '2个', ['1个', '3个', '4个'], '平角 = 180°，直角 = 90°，180° ÷ 90° = 2；在同一平面内永不相交的两条直线是平行线。'),
  mathQ('ma26_4_1_03', 4, 1, '第四单元 运算律', '算式“101 × 45 = 100 × 45 + 45”运用了什么运算律？', '乘法分配律', ['乘法交换律', '乘法结合律', '加法结合律'], '把 101 拆成 (100 + 1) 分别与 45 相乘再相加，是乘法分配律：(a + b) × c = a × c + b × c。'),
  mathQ('ma26_4_1_04', 4, 1, '第五单元 方向与位置', '教室里小明坐在第 3 列第 5 行，用数对表示为（ ）。', '(3, 5)', ['(5, 3)', '(3 + 5)', '(5, 5)'], '数对规定先写列数，再写行数，中间用逗号隔开。'),
  mathQ('ma26_4_1_05', 4, 1, '第六单元 除法', '已知路程和速度，求“时间”的数量关系式是？', '时间 = 路程 ÷ 速度', ['时间 = 路程 × 速度', '时间 = 速度 ÷ 路程', '时间 = 路程 + 速度'], '路程 = 速度 × 时间，因此 时间 = 路程 ÷ 速度。'),
  mathQ('ma26_4_1_06', 4, 1, '第七单元 生活中的负数', '北京某天早晨气温 -6℃，沈阳早晨气温 -12℃，哪个城市早晨更冷？', '沈阳', ['北京', '一样冷', '无法判断'], '零下温度数字越大越冷，-12 < -6，沈阳更冷。'),
  mathQ('ma26_4_1_07', 4, 1, '综合实践 制定研学旅行预算', '四(1)班去科技馆研学，36名同学每人车费15元、门票25元，估算一共需要准备大约多少元？', '1440元', ['720元', '1080元', '1800元'], '每人费用 15 + 25 = 40 元，运用乘法估算与简算：36 × 40 = 1440（元）。', 2),

  // ======================== GRADE 4 · SEMESTER 2 (7) ========================
  mathQ('ma26_4_2_01', 4, 2, '第一单元 小数的意义和加减法', '0.35 的计数单位是（ ），它有 35 个这样的计数单位。', '0.01', ['0.1', '0.001', '1'], '两位小数的计数单位是百分之一，即 0.01。'),
  mathQ('ma26_4_2_02', 4, 2, '第二单元 认识三角形和四边形', '一个三角形的两条边长度分别是 4 厘米、7 厘米，第三条边（整厘米）最长可能是？', '10厘米', ['11厘米', '12厘米', '3厘米'], '三角形任意两边之和大于第三边：4 + 7 = 11，所以第三边必须小于 11，最长为 10 厘米。', 3),
  mathQ('ma26_4_2_03', 4, 2, '第二单元 认识三角形和四边形', '一个等腰三角形的顶角是 80°，它的一个底角是多少度？', '50°', ['80°', '100°', '40°'], '三角形内角和 180°，两个底角相等：(180° - 80°) ÷ 2 = 50°。', 2),
  mathQ('ma26_4_2_04', 4, 2, '第三单元 小数乘法', '根据 24 × 15 = 360，直接判断 2.4 × 0.15 的积是？', '0.36', ['3.6', '0.036', '36'], '两个乘数一共有 1 + 2 = 3 位小数，从 360 末尾向左数 3 位得 0.360 = 0.36。'),
  mathQ('ma26_4_2_05', 4, 2, '第五单元 认识方程', '下面式子中，哪个是真正的方程？', '3x - 7 = 20', ['4x + 5', '8 + 12 = 20', '5x > 15'], '方程必须同时满足两个条件：①含有未知数；②是等式。'),
  mathQ('ma26_4_2_06', 4, 2, '第五单元 认识方程', '每本笔记本 a 元，买 4 本笔记本付了 50 元，应找回多少元？', '50 - 4a', ['4a - 50', '50 - a', '50 ÷ 4a'], '4 本花费 4a 元，找回 50 - 4a 元。'),
  mathQ('ma26_4_2_07', 4, 2, '第六单元 数据的表示和分析', '想要清楚地看出一个星期每天气温的增减变化趋势，最好选用什么统计图？', '折线统计图', ['条形统计图', '统计表', '画正字'], '条形统计图看出数量多少，折线统计图最能清晰反映增减变化趋势。'),

  // ======================== GRADE 5 · SEMESTER 1 (7) ========================
  mathQ('ma26_5_1_01', 5, 1, '第一单元 小数除法', '计算“3.6 ÷ 0.12”时，为了变成除数是整数的除法，被除数和除数要同时扩大到原来的多少倍？', '100倍', ['10倍', '1000倍', '不用变化'], '除数 0.12 有两位小数，根据商不变规律同时乘 100，变为 360 ÷ 12 = 30。'),
  mathQ('ma26_5_1_02', 5, 1, '第三单元 倍数与因数', '在 1~20 的自然数中，既是偶数又是质数的数是？', '2', ['1', '4', '9'], '2 是唯一一个既是偶数又是质数的数；注意 1 既不是质数也不是合数！', 2),
  mathQ('ma26_5_1_03', 5, 1, '第三单元 倍数与因数', '三位数“45□”同时是 2、3、5 的倍数，□里应该填？', '0', ['5', '2', '6'], '同时是 2 和 5 的倍数个位必须是 0；4 + 5 + 0 = 9 是 3 的倍数，满足条件！', 2),
  mathQ('ma26_5_1_04', 5, 1, '第四单元 多边形的面积', '把一个长方形木框拉成一个平行四边形，它的周长和面积分别怎么变化？', '周长不变，面积变小', ['周长和面积都不变', '周长变小，面积不变', '周长不变，面积变大'], '四条边长度没变所以周长不变；高变矮了所以面积变小。', 3),
  mathQ('ma26_5_1_05', 5, 1, '第四单元 多边形的面积', '一个三角形和一个平行四边形等底等高，如果平行四边形面积是 36 cm²，三角形面积是？', '18 cm²', ['36 cm²', '72 cm²', '9 cm²'], '等底等高时，三角形面积是平行四边形面积的一半：36 ÷ 2 = 18 cm²。'),
  mathQ('ma26_5_1_06', 5, 1, '第五单元 分数的意义', '把 3 米长的绳子平均剪成 5 段，每段长多少米？每段占全长的几分之几？', '3/5 米；1/5', ['1/5 米；3/5', '5/3 米；1/5', '3/5 米；3/5'], '具体长度 = 3 ÷ 5 = 3/5（米）；占全长几分之几 = 1 ÷ 5 = 1/5。', 3),
  mathQ('ma26_5_1_07', 5, 1, '第六单元 组合图形的面积', '测量北京市或一个省的面积，通常用哪个较大的土地面积单位？', '平方千米', ['平方米', '平方分米', '平方厘米'], '测量城市、省份或国家面积常用平方千米（km²），校园/公园常用公顷。'),

  // ======================== GRADE 5 · SEMESTER 2 (7) ========================
  mathQ('ma26_5_2_01', 5, 2, '第一单元 分数加减法', '异分母分数（如 1/3 + 1/4）不能直接相加减，是因为它们的什么不同？', '分数单位不同', ['分子不同', '大小不同', '写法不同'], '分母不同即分数单位不同，必须先通分再加减：4/12 + 3/12 = 7/12。'),
  mathQ('ma26_5_2_02', 5, 2, '第二单元 长方体(一)', '用一根 60 厘米长的铁丝焊接成一个正方体框架，这个正方体的棱长是？', '5厘米', ['10厘米', '12厘米', '15厘米'], '正方体有 12 条相等的棱，棱长 = 60 ÷ 12 = 5（厘米）。'),
  mathQ('ma26_5_2_03', 5, 2, '第二单元 长方体(一)', '把 2 个棱长为 1 分米的正方体拼成一个长方体，表面积比原来减少了多少？', '2平方分米', ['1平方分米', '4平方分米', '6平方分米'], '拼接处遮住了 2 个正方形面，每个面面积 1×1=1，共减少 2 平方分米。', 2),
  mathQ('ma26_5_2_04', 5, 2, '第三单元 分数乘法', '下面哪组两个数互为倒数？', '5/4 和 0.8', ['0 和 1', '1/2 和 2/3', '0.25 和 2.5'], '乘积为 1 的两个数互为倒数：0.8 = 4/5，(5/4) × (4/5) = 1。'),
  mathQ('ma26_5_2_05', 5, 2, '第四单元 长方体(二)', '一个正方体的棱长扩大到原来的 2 倍，它的体积扩大到原来的几倍？', '8倍', ['2倍', '4倍', '6倍'], '体积 = 棱长³，2 × 2 × 2 = 8 倍（表面积扩大 4 倍）。', 2),
  mathQ('ma26_5_2_06', 5, 2, '第五单元 分数除法', '一桶油的 3/4 重 12 千克，这桶油一共重多少千克？', '16千克', ['9千克', '15千克', '36千克'], '已知部分求整体用除法：12 ÷ (3/4) = 12 × (4/3) = 16（千克）。', 2),
  mathQ('ma26_5_2_07', 5, 2, '第七单元 用方程解决问题', '甲、乙两人同时从相距 450 米的两地相向而行，甲每分走 50 米，乙每分走 40 米，几分相遇？', '5分钟', ['4分钟', '9分钟', '10分钟'], '相遇时间 = 总路程 ÷ 速度和 = 450 ÷ (50 + 40) = 5（分钟）。'),

  // ======================== GRADE 6 · SEMESTER 1 (7) ========================
  mathQ('ma26_6_1_01', 6, 1, '第一单元 圆', '一个圆的半径扩大到原来的 3 倍，它的周长和面积分别扩大到原来的多少倍？', '周长3倍，面积9倍', ['周长3倍，面积3倍', '周长6倍，面积9倍', '周长9倍，面积9倍'], '周长 C = 2πr 与 r 成正比（3倍）；面积 S = πr² 与 r² 成正比（3²=9倍）。', 2),
  mathQ('ma26_6_1_02', 6, 1, '第一单元 圆', '把一个圆沿着直径剪成两个半圆，这两个半圆的周长之和比原来圆的周长增加了？', '2条直径的长度', ['1条直径的长度', '1条半径的长度', '没有增加'], '剪开后多了两个半圆各自的直径底边，一共多出 2 条直径。', 3),
  mathQ('ma26_6_1_03', 6, 1, '第二单元 分数混合运算', '一件衣服原价 200 元，先涨价 1/10，再降价 1/10，现价和原价相比？', '现价更低（198元）', ['和原价一样（200元）', '现价更高（202元）', '无法确定'], '200×(1+0.1)=220元，再降价 1/10：220×(1-0.1)=198元，因为两次的单位“1”变了！', 3),
  mathQ('ma26_6_1_04', 6, 1, '第四单元 百分数', '绿色校园植树活动种了 105 棵树苗，全部成活，这批树苗的成活率是？', '100%', ['105%', '95%', '100棵'], '成活率 = 成活棵数 ÷ 总棵数 × 100% = 105 ÷ 105 × 100% = 100%（不可能超过 100%）。'),
  mathQ('ma26_6_1_05', 6, 1, '第五单元 数据处理', '要表示学校图书馆里故事书、科技书、文艺书各占总数的百分比，最好用？', '扇形统计图', ['条形统计图', '折线统计图', '复式统计表'], '扇形统计图可以直观看出各部分量占总数的百分比。'),
  mathQ('ma26_6_1_06', 6, 1, '第六单元 比的认识', '把“0.4 : 0.16”化成最简整数比是？', '5 : 2', ['40 : 16', '2 : 5', '10 : 4'], '先同乘 100 得 40 : 16，再同除以最大公因数 8 得 5 : 2。'),
  mathQ('ma26_6_1_07', 6, 1, '第六单元 比的应用', '一个直角三角形两个锐角的度数比是 1 : 2，其中较大的锐角是多少度？', '60°', ['30°', '45°', '90°'], '两锐角之和为 90°，90° × 2/(1+2) = 60°。', 2),

  // ======================== GRADE 6 · SEMESTER 2 (7) ========================
  mathQ('ma26_6_2_01', 6, 2, '第一单元 圆柱与圆锥', '一个圆柱的侧面沿高展开后正好是一个正方形，说明这个圆柱的底面周长等于？', '圆柱的高', ['圆柱的直径', '圆柱的半径', '底面积'], '圆柱侧面展开长方形的长是底面周长、宽是高；若为正方形，则底面周长 = 高。', 2),
  mathQ('ma26_6_2_02', 6, 2, '第一单元 圆柱与圆锥', '等底等高的圆柱和圆锥，如果圆锥体积是 15 cm³，那么圆柱的体积比圆锥多多少？', '30 cm³', ['45 cm³', '15 cm³', '10 cm³'], '圆柱体积 = 3 × 15 = 45 cm³，多出 45 - 15 = 30 cm³（即 2 倍圆锥体积）。', 2),
  mathQ('ma26_6_2_03', 6, 2, '第二单元 比例', '下面哪两个比能组成比例？', '6 : 9 和 12 : 18', ['4 : 5 和 5 : 4', '2 : 3 和 4 : 9', '1/2 : 1/3 和 2 : 3'], '比值相等的两个比才能组成比例：6:9 = 2/3，12:18 = 2/3。'),
  mathQ('ma26_6_2_04', 6, 2, '第二单元 比例', '在一幅比例尺是 20 : 1 的精密零件图纸上，量得零件长 4 厘米，实际长度是？', '2毫米', ['80厘米', '0.5厘米', '2厘米'], '20 : 1 是放大比例尺！实际长度 = 图上距离 ÷ 比例尺 = 4 cm ÷ 20 = 0.2 cm = 2 毫米。', 3),
  mathQ('ma26_6_2_05', 6, 2, '第三单元 图形的运动', '把一个三角形按 2 : 1 的比放大后，变化的是边长，不变的是？', '三个内角的度数', ['三角形的周长', '三角形的面积', '各边长度'], '图形按比例放大或缩小，只改变大小（边长），不改变形状（角度）。'),
  mathQ('ma26_6_2_06', 6, 2, '第四单元 正比例与反比例', '当总价一定时，购买笔记本的单价和数量成什么比例关系？', '反比例', ['正比例', '不成比例', '平方比例'], '单价 × 数量 = 总价（积一定），所以单价和数量成反比例。'),
  mathQ('ma26_6_2_07', 6, 2, '总复习 综合与实践', '8 名同学进行乒乓球单循环赛，每两人之间都要赛一场，一共要赛几场？', '28场', ['56场', '16场', '64场'], '8 × 7 ÷ 2 = 28（场）。', 2),
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

function formatFrac(num: number, den: number): string {
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  if (d === 1) return String(n);
  return `${n}/${d}`;
}

function formatNum(n: number): string {
  return Number(n.toFixed(2)).toString();
}

function isValidStr(s: string): boolean {
  return Boolean(s) && !s.includes('NaN') && !s.includes('Infinity') && !s.includes('undefined');
}

function makeUniqueOptions(
  correct: string,
  candidates: string[]
): { options: [string, string, string, string]; answerIndex: 0 | 1 | 2 | 3 } {
  const seen = new Set<string>([correct]);
  const wrongs: string[] = [];

  for (const cand of candidates) {
    if (!isValidStr(cand)) continue;
    if (seen.has(cand)) continue;
    seen.add(cand);
    wrongs.push(cand);
    if (wrongs.length === 3) break;
  }

  let guard = 1;
  const numericMatch = correct.match(/^-?\d+(\.\d+)?$/);
  while (wrongs.length < 3 && guard < 20) {
    const fallback = numericMatch
      ? formatNum(Number(correct) + (guard % 2 === 0 ? guard : -guard))
      : `${correct}(${guard})`;
    if (!seen.has(fallback) && isValidStr(fallback) && !fallback.startsWith('-')) {
      seen.add(fallback);
      wrongs.push(fallback);
    }
    guard++;
  }

  const all = [correct, wrongs[0], wrongs[1], wrongs[2]];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  const answerIndex = all.indexOf(correct) as 0 | 1 | 2 | 3;
  return {
    options: all as [string, string, string, string],
    answerIndex,
  };
}

let genSeq = 0;

export function generateMathQuestion(grade: Grade, semester: 1 | 2): Question {
  genSeq += 1;
  const id = `ma26_gen_${grade}_${semester}_${Date.now()}_${genSeq}`;
  const textbook = `北京师大版数学(2026新版) ${grade}年级${semester === 1 ? '上册' : '下册'}`;

  let unit = '同步计算训练';
  let prompt = '';
  let correct = '';
  let candidates: string[] = [];
  let explanation = '';
  let difficulty: 1 | 2 | 3 = 1;

  if (grade === 1 && semester === 1) {
    // 2026新版1上严格控制在 5以内加减 + 10以内加减（20以内进位加法已移至1下）
    const t = randInt(0, 2);
    if (t === 0) {
      unit = '第二单元 5以内数加与减';
      const a = randInt(1, 4);
      const b = randInt(1, 5 - a);
      const ans = a + b;
      prompt = `算一算：${a} + ${b} = （ ）`;
      correct = String(ans);
      candidates = [String(ans + 1), String(Math.max(0, ans - 1)), String(ans + 2), String(Math.max(0, ans + 3))];
      explanation = `${a} 和 ${b} 合起来是 ${ans}。`;
    } else if (t === 1) {
      unit = '第四单元 10以内数加与减';
      const a = randInt(2, 8);
      const b = randInt(1, 10 - a);
      const ans = a + b;
      prompt = `算一算：${a} + ${b} = （ ）`;
      correct = String(ans);
      candidates = [String(ans + 1), String(Math.max(1, ans - 1)), String(ans + 2), String(Math.max(1, ans - 2))];
      explanation = `${a} 加上 ${b} 等于 ${ans}。`;
    } else {
      unit = '第四单元 10以内减法应用';
      const total = randInt(6, 10);
      const sub = randInt(2, total - 1);
      const ans = total - sub;
      prompt = `草坪上有 ${total} 颗阳光，收集了 ${sub} 颗，还剩几颗？`;
      correct = `${ans}颗`;
      candidates = [`${ans + 1}颗`, `${Math.max(1, ans - 1)}颗`, `${ans + 2}颗`, `${total}颗`];
      explanation = `${total} - ${sub} = ${ans}（颗）。`;
    }
  } else if (grade === 1 && semester === 2) {
    // 2026新版1下包含 20以内进位加法(凑十法)、20以内退位减(破十法)、100以内加减
    const t = randInt(0, 2);
    if (t === 0) {
      unit = '第一单元 20以内数与加减法(凑十法)';
      const a = randInt(6, 9);
      const b = randInt(11 - a, 9);
      const ans = a + b;
      prompt = `凑十法计算：${a} + ${b} = （ ）`;
      correct = String(ans);
      candidates = [String(ans + 1), String(ans - 1), String(ans + 2), String(ans - 10)];
      explanation = `把 ${b} 分成 ${10 - a} 和 ${b - (10 - a)}，先算 ${a} + ${10 - a} = 10，再加 ${b - (10 - a)} 得 ${ans}。`;
    } else if (t === 1) {
      unit = '第一单元 20以内退位减(破十法)';
      const total = randInt(11, 18);
      const sub = randInt(total - 9, 9);
      const ans = total - sub;
      prompt = `算一算：${total} - ${sub} = （ ）`;
      correct = String(ans);
      candidates = [String(ans + 1), String(Math.max(1, ans - 1)), String(ans + 2), String(ans + 10)];
      explanation = `10 - ${sub} = ${10 - sub}，${10 - sub} + ${total - 10} = ${ans}。`;
    } else {
      unit = '第四单元 100以内数加与减(一)';
      const a = randInt(12, 58);
      const b = randInt(1, 4) * 10;
      const ans = a + b;
      prompt = `口算：${a} + ${b} = （ ）`;
      correct = String(ans);
      candidates = [String(ans + 10), String(ans - 10), String(ans + 1), String(a + b / 10)];
      explanation = `十位相加：${Math.floor(a / 10)} 个十加 ${b / 10} 个十，个位不变，得 ${ans}。`;
    }
  } else if (grade === 2 && semester === 1) {
    const t = randInt(0, 2);
    if (t === 0) {
      unit = '乘法口诀';
      const a = randInt(3, 9);
      const b = randInt(3, 9);
      const ans = a * b;
      prompt = `乘法口诀算一算：${a} × ${b} = （ ）`;
      correct = String(ans);
      candidates = [String(ans + a), String(ans - b), String(a + b), String(ans + 2), String(ans - 2)];
      explanation = `用乘法口诀得出：${a} × ${b} = ${ans}。`;
    } else if (t === 1) {
      unit = '综合实践 欢乐购物街';
      const yuan = randInt(2, 9);
      const jiao = randInt(1, 9);
      const ans = yuan * 10 + jiao;
      prompt = `在“欢乐购物街”中，一件文具标价 ${yuan} 元 ${jiao} 角，合起来是多少角？`;
      correct = `${ans}角`;
      candidates = [`${yuan + jiao}角`, `${yuan * 100 + jiao}角`, `${ans + 10}角`, `${jiao * 10 + yuan}角`];
      explanation = `1 元 = 10 角，所以 ${yuan} 元 ${jiao} 角 = ${yuan * 10} + ${jiao} = ${ans} 角。`;
    } else {
      unit = '乘加混合情境';
      const a = randInt(3, 8);
      const b = randInt(2, 7);
      const c = randInt(3, 12);
      const ans = a * b + c;
      prompt = `每排种 ${a} 棵向日葵，种了 ${b} 排，又多栽了 ${c} 棵，一共种了几棵？`;
      correct = `${ans}棵`;
      candidates = [`${ans + 2}棵`, `${ans - 2}棵`, `${a + b + c}棵`, `${a * (b + 1)}棵`];
      explanation = `先算乘法再算加法：${a} × ${b} + ${c} = ${a * b} + ${c} = ${ans}（棵）。`;
      difficulty = 2;
    }
  } else if (grade === 2 && semester === 2) {
    const t = randInt(0, 2);
    if (t === 0) {
      unit = '第一单元 有余数的除法';
      const divisor = randInt(4, 9);
      const q = randInt(3, 8);
      const rem = randInt(1, divisor - 1);
      const dividend = divisor * q + rem;
      prompt = `计算有余数的除法：${dividend} ÷ ${divisor} = （ ）`;
      correct = `${q}……${rem}`;
      candidates = [
        `${q - 1}……${rem + divisor}`,
        `${q + 1}……${rem}`,
        `${q}……${rem === 1 ? 2 : rem - 1}`,
        `${q - 1}……${rem}`,
      ];
      explanation = `${divisor} × ${q} = ${divisor * q}，${dividend} - ${divisor * q} = ${rem}（余数 ${rem} < 除数 ${divisor}）。`;
      difficulty = 2;
    } else if (t === 1) {
      unit = '第五单元 加与减(三位数)';
      const a = randInt(120, 480);
      const b = randInt(110, 420);
      const ans = a + b;
      prompt = `算一算：${a} + ${b} = （ ）`;
      correct = String(ans);
      candidates = [String(ans + 10), String(ans - 10), String(ans + 100), String(ans - 100)];
      explanation = `相同数位对齐相加：${a} + ${b} = ${ans}。`;
    } else {
      unit = '第七单元 时、分、秒';
      const h = randInt(1, 3);
      const m = randInt(5, 45);
      const ans = h * 60 + m;
      prompt = `${h} 时 ${m} 分 = （ ）分`;
      correct = `${ans}分`;
      candidates = [`${h * 100 + m}分`, `${ans + 10}分`, `${ans - 10}分`, `${h * 30 + m}分`];
      explanation = `1 时 = 60 分，${h} 时 = ${h * 60} 分，再加 ${m} 分等于 ${ans} 分。`;
    }
  } else if (grade === 3 && semester === 1) {
    const t = randInt(0, 3);
    if (t === 0) {
      unit = '第一单元 混合运算';
      const a = randInt(4, 9);
      const b = randInt(3, 9);
      const c = randInt(10, 35);
      const ans = c + a * b;
      prompt = `计算：${c} + ${a} × ${b} = （ ）`;
      correct = String(ans);
      candidates = [String((c + a) * b), String(ans + 10), String(ans - 4), String(c + a + b)];
      explanation = `先算乘法 ${a} × ${b} = ${a * b}，再算 ${c} + ${a * b} = ${ans}。`;
    } else if (t === 1) {
      unit = '第四单元 我们生活的空间·周长';
      const l = randInt(6, 18);
      const w = randInt(3, l - 1);
      const ans = (l + w) * 2;
      prompt = `一个长方形草坪长 ${l} 米、宽 ${w} 米，它的周长是多少米？`;
      correct = `${ans}米`;
      candidates = [`${l + w}米`, `${l * w}米`, `${ans + 2}米`, `${ans - 2}米`];
      explanation = `长方形周长 = (长 + 宽) × 2 = (${l} + ${w}) × 2 = ${ans}（米）。`;
    } else if (t === 2) {
      unit = '第五单元 乘与除(三位数乘一位数)';
      const a = randInt(105, 240);
      const b = randInt(3, 6);
      const ans = a * b;
      prompt = `列竖式计算：${a} × ${b} = （ ）`;
      correct = String(ans);
      candidates = [String(ans + b), String(ans - 10), String(ans + 100), String(ans - b)];
      explanation = `${a} × ${b} = ${ans}。`;
      difficulty = 2;
    } else {
      unit = '第六单元 认识小数';
      const a1 = randInt(12, 48);
      const b1 = randInt(11, 39);
      const ans = (a1 + b1) / 10;
      prompt = `小数加法：${(a1 / 10).toFixed(1)} + ${(b1 / 10).toFixed(1)} = （ ）`;
      correct = ans.toFixed(1);
      candidates = [(ans + 1).toFixed(1), (ans - 0.5).toFixed(1), (ans + 0.1).toFixed(1), (ans - 1).toFixed(1)];
      explanation = `小数点对齐，元角分别相加：${(a1 / 10).toFixed(1)} + ${(b1 / 10).toFixed(1)} = ${ans.toFixed(1)}。`;
    }
  } else if (grade === 3 && semester === 2) {
    const t = randInt(0, 3);
    if (t === 0) {
      unit = '第三单元 两位数乘两位数';
      const a = randInt(12, 34);
      const b = randInt(11, 25);
      const ans = a * b;
      prompt = `计算：${a} × ${b} = （ ）`;
      correct = String(ans);
      candidates = [String(ans + a), String(ans - b), String(ans + 10), String(ans - 10)];
      explanation = `${a} × ${b} = ${ans}。`;
      difficulty = 2;
    } else if (t === 1) {
      unit = '第五单元 面积';
      const l = randInt(6, 15);
      const w = randInt(4, l - 1);
      const area = l * w;
      prompt = `长方形菜园长 ${l} 米、宽 ${w} 米，它的面积是多少平方米？`;
      correct = `${area}平方米`;
      candidates = [`${(l + w) * 2}平方米`, `${area + l}平方米`, `${Math.max(4, area - w)}平方米`, `${l + w}平方米`];
      explanation = `长方形面积 = 长 × 宽 = ${l} × ${w} = ${area}（平方米）。注意别和周长混淆哦！`;
    } else if (t === 2) {
      unit = '综合实践 曹冲称象的故事';
      const tons = randInt(2, 5);
      const kgPerStone = 200;
      const count = (tons * 1000) / kgPerStone;
      prompt = `在“曹冲称象”实践中，一头大象重 ${tons} 吨，如果每块大石头重 ${kgPerStone} 千克，需要多少块石头才能达到同等重量？`;
      correct = `${count}块`;
      candidates = [`${count + 5}块`, `${Math.max(2, count - 2)}块`, `${tons * 100}块`, `${count * 2}块`];
      explanation = `1 吨 = 1000 千克，${tons} 吨 = ${tons * 1000} 千克；${tons * 1000} ÷ ${kgPerStone} = ${count}（块）。`;
      difficulty = 2;
    } else {
      unit = '第六单元 认识分数';
      const den = randInt(5, 9);
      const n1 = randInt(1, den - 3);
      const n2 = randInt(1, den - n1 - 1);
      const sum = n1 + n2;
      prompt = `同分母分数相加：${n1}/${den} + ${n2}/${den} = （ ）`;
      correct = `${sum}/${den}`;
      candidates = [`${sum}/${den * 2}`, `${sum + 1}/${den}`, `${Math.max(1, sum - 1)}/${den}`, `${n1 * n2}/${den}`];
      explanation = `同分母分数相加，分母不变，分子相加：(${n1} + ${n2})/${den} = ${sum}/${den}。`;
    }
  } else if (grade === 4 && semester === 1) {
    const t = randInt(0, 2);
    if (t === 0) {
      unit = '第四单元 运算律巧算';
      const k = randInt(3, 9);
      const b = 4 * k;
      const ans = 25 * b;
      prompt = `用乘法结合律巧算：25 × ${b} = （ ）`;
      correct = String(ans);
      candidates = [String(ans + 100), String(ans - 100), String(ans + 25), String(ans / 2)];
      explanation = `把 ${b} 拆成 4 × ${k}：25 × 4 × ${k} = 100 × ${k} = ${ans}。`;
      difficulty = 2;
    } else if (t === 1) {
      unit = '第四单元 乘法分配律';
      const a = randInt(14, 38);
      const b = 100 - a;
      const c = randInt(13, 39);
      const ans = 100 * c;
      prompt = `用简便方法计算：${a} × ${c} + ${b} × ${c} = （ ）`;
      correct = String(ans);
      candidates = [String(ans + c), String(ans - c), String(10 * c), String(ans + 100)];
      explanation = `逆用乘法分配律：(${a} + ${b}) × ${c} = 100 × ${c} = ${ans}。`;
      difficulty = 2;
    } else {
      unit = '第七单元 生活中的负数';
      const high = randInt(3, 12);
      const low = randInt(2, 9);
      const diff = high + low;
      prompt = `某天最高气温是 +${high}℃，最低气温是 -${low}℃，这一天温差是多少摄氏度？`;
      correct = `${diff}℃`;
      candidates = [`${Math.abs(high - low)}℃`, `${diff + 2}℃`, `${Math.max(1, diff - 2)}℃`, `${low}℃`];
      explanation = `从 -${low}℃ 到 0℃ 差 ${low}℃，再到 +${high}℃ 又差 ${high}℃，温差为 ${low} + ${high} = ${diff}℃。`;
      difficulty = 2;
    }
  } else if (grade === 4 && semester === 2) {
    const t = randInt(0, 2);
    if (t === 0) {
      unit = '第二单元 三角形内角和';
      const a = randInt(35, 75);
      const b = randInt(35, 75);
      const c = 180 - a - b;
      prompt = `在一个三角形中，∠1 = ${a}°，∠2 = ${b}°，那么 ∠3 = （ ）`;
      correct = `${c}°`;
      candidates = [`${c + 10}°`, `${Math.max(10, c - 10)}°`, `${180 - a}°`, `${a + b}°`];
      explanation = `三角形内角和是 180°，∠3 = 180° - ${a}° - ${b}° = ${c}°。`;
    } else if (t === 1) {
      unit = '第五单元 认识方程·解方程';
      const a = randInt(2, 6);
      const x = randInt(3, 12);
      const b = randInt(4, 18);
      const total = a * x + b;
      prompt = `解方程：${a}x + ${b} = ${total}，求 x = （ ）`;
      correct = String(x);
      candidates = [String(x + 1), String(Math.max(1, x - 1)), String(x + 2), String(total - b)];
      explanation = `${a}x = ${total} - ${b} = ${a * x}，所以 x = ${a * x} ÷ ${a} = ${x}。`;
      difficulty = 2;
    } else {
      unit = '第六单元 数据的表示和分析·平均数';
      const base = randInt(82, 94);
      const s1 = base - 4;
      const s2 = base;
      const s3 = base + 4;
      prompt = `三次单元测验成绩分别是 ${s1} 分、${s2} 分、${s3} 分，平均分是多少分？`;
      correct = `${base}分`;
      candidates = [`${base + 2}分`, `${base - 2}分`, `${base + 4}分`, `${s1 + s2 + s3}分`];
      explanation = `(${s1} + ${s2} + ${s3}) ÷ 3 = ${base * 3} ÷ 3 = ${base}（分）。`;
    }
  } else if (grade === 5 && semester === 1) {
    const t = randInt(0, 2);
    if (t === 0) {
      unit = '第四单元 多边形的面积';
      const base = randInt(6, 16) * 2;
      const h = randInt(5, 13);
      const area = (base * h) / 2;
      prompt = `一个三角形的底是 ${base} 厘米，对应的高是 ${h} 厘米，它的面积是多少平方厘米？`;
      correct = `${area}平方厘米`;
      candidates = [`${base * h}平方厘米`, `${area + base}平方厘米`, `${Math.max(5, area - h)}平方厘米`, `${base + h}平方厘米`];
      explanation = `三角形面积 = 底 × 高 ÷ 2 = ${base} × ${h} ÷ 2 = ${area}（平方厘米）。记得除以 2！`;
      difficulty = 2;
    } else if (t === 1) {
      unit = '第五单元 分数的意义·最小公倍数';
      const pairs: Array<[number, number]> = [
        [4, 6],
        [6, 8],
        [6, 9],
        [8, 12],
        [9, 12],
        [10, 15],
      ];
      const [a, b] = pairs[randInt(0, pairs.length - 1)];
      const ans = lcm(a, b);
      prompt = `${a} 和 ${b} 的最小公倍数是（ ）。`;
      correct = String(ans);
      candidates = [String(a * b), String(gcd(a, b)), String(ans + a), String(ans * 2)];
      explanation = `用短除法求得 ${a} 和 ${b} 的最小公倍数是 ${ans}。`;
      difficulty = 2;
    } else {
      unit = '第一单元 小数除法';
      const divisor = randInt(3, 8);
      const q = randInt(12, 35);
      const dividend = (divisor * q) / 10;
      prompt = `小数除法计算：${dividend.toFixed(1)} ÷ ${divisor} = （ ）`;
      correct = (q / 10).toFixed(1);
      candidates = [
        ((q + 10) / 10).toFixed(1),
        (q / 100).toFixed(2),
        String(q),
        ((q + 2) / 10).toFixed(1),
      ];
      explanation = `商的小数点要与被除数的小数点对齐，得 ${(q / 10).toFixed(1)}。`;
    }
  } else if (grade === 5 && semester === 2) {
    const t = randInt(0, 2);
    if (t === 0) {
      unit = '第四单元 长方体(二)·体积';
      const l = randInt(5, 10);
      const w = randInt(3, 6);
      const h = randInt(2, 5);
      const vol = l * w * h;
      prompt = `一个长方体鱼缸长 ${l} dm、宽 ${w} dm、高 ${h} dm，它的容积（体积）是多少立方分米？`;
      correct = `${vol} dm³`;
      candidates = [
        `${2 * (l * w + w * h + l * h)} dm³`,
        `${vol + l * w} dm³`,
        `${Math.max(6, vol - w * h)} dm³`,
        `${l + w + h} dm³`,
      ];
      explanation = `长方体体积 = 长 × 宽 × 高 = ${l} × ${w} × ${h} = ${vol}（dm³）。`;
    } else if (t === 1) {
      unit = '第一单元 异分母分数加法';
      const dens: Array<[number, number]> = [
        [2, 3],
        [3, 4],
        [2, 5],
        [4, 5],
        [3, 5],
      ];
      const [d1, d2] = dens[randInt(0, dens.length - 1)];
      const ans = formatFrac(d1 + d2, d1 * d2);
      prompt = `异分母分数相加：1/${d1} + 1/${d2} = （ ）`;
      correct = ans;
      candidates = [
        `2/${d1 + d2}`,
        `1/${d1 + d2}`,
        formatFrac(d1 + d2 + 1, d1 * d2),
        formatFrac(Math.max(1, Math.abs(d1 - d2)), d1 * d2),
      ];
      explanation = `先通分：1/${d1} = ${d2}/${d1 * d2}，1/${d2} = ${d1}/${d1 * d2}，相加得 ${ans}。`;
      difficulty = 2;
    } else {
      unit = '第二单元 长方体(一)·表面积';
      const a = randInt(3, 7);
      const sa = 6 * a * a;
      prompt = `棱长为 ${a} 厘米的正方体，它的表面积是多少平方厘米？`;
      correct = `${sa} cm²`;
      candidates = [`${a * a * a} cm²`, `${4 * a * a} cm²`, `${a * a} cm²`, `${12 * a} cm²`];
      explanation = `正方体有 6 个相同的正方形面，表面积 = 6 × ${a} × ${a} = ${sa}（cm²）。`;
      difficulty = 2;
    }
  } else if (grade === 6 && semester === 1) {
    const t = randInt(0, 2);
    if (t === 0) {
      unit = '第一单元 圆的面积';
      const r = randInt(2, 6);
      const area = 3.14 * r * r;
      const circ = 2 * 3.14 * r;
      prompt = `已知一个圆的半径 r = ${r} 厘米（π 取 3.14），这个圆的面积是多少平方厘米？`;
      correct = `${formatNum(area)} cm²`;
      candidates = [
        `${formatNum(circ)} cm²`,
        `${formatNum(3.14 * r)} cm²`,
        `${formatNum(area + 3.14)} cm²`,
        `${formatNum(area * 2)} cm²`,
      ];
      explanation = `圆的面积 S = πr² = 3.14 × ${r}² = 3.14 × ${r * r} = ${formatNum(area)}（cm²）。`;
      difficulty = 2;
    } else if (t === 1) {
      unit = '第四单元 百分数应用';
      const orig = randInt(2, 8) * 50;
      const disc = randInt(6, 9);
      const now = (orig * disc) / 10;
      prompt = `一款书包原价 ${orig} 元，现在打 ${disc} 折出售，现价是多少元？`;
      correct = `${now}元`;
      candidates = [
        `${orig - now}元`,
        `${now + 10}元`,
        `${Math.max(10, now - 10)}元`,
        `${orig - disc}元`,
      ];
      explanation = `打 ${disc} 折就是按原价的 ${disc * 10}% 出售：${orig} × ${disc * 10}% = ${now}（元）。`;
    } else {
      unit = '第六单元 比的认识·按比分配';
      const a = randInt(2, 4);
      const b = a + 1;
      const k = randInt(4, 10);
      const total = (a + b) * k;
      prompt = `把 ${total} 本图书按 ${a} : ${b} 分给甲、乙两班，甲班分得多少本？`;
      correct = `${a * k}本`;
      candidates = [`${b * k}本`, `${total / 2}本`, `${a * k + 2}本`, `${k}本`];
      explanation = `总份数 ${a} + ${b} = ${a + b} 份，每份 ${total} ÷ ${a + b} = ${k} 本，甲班占 ${a} 份即 ${a * k} 本。`;
      difficulty = 2;
    }
  } else {
    const t = randInt(0, 2);
    if (t === 0) {
      unit = '第一单元 圆柱与圆锥';
      const r = randInt(2, 4);
      const h = randInt(1, 3) * 3;
      const vol = (3.14 * r * r * h) / 3;
      prompt = `一个圆锥底面半径是 ${r} cm，高是 ${h} cm（π 取 3.14），它的体积是？`;
      correct = `${formatNum(vol)} cm³`;
      candidates = [
        `${formatNum(vol * 3)} cm³`,
        `${formatNum(3.14 * r * h)} cm³`,
        `${formatNum(vol + 3.14)} cm³`,
        `${formatNum(vol * 2)} cm³`,
      ];
      explanation = `圆锥体积 V = (1/3)πr²h = (1/3) × 3.14 × ${r}² × ${h} = ${formatNum(vol)}（cm³）。`;
      difficulty = 3;
    } else if (t === 1) {
      unit = '第二单元 比例尺';
      const cm = randInt(3, 9);
      const kmPerCm = randInt(2, 6) * 10;
      const scale = kmPerCm * 100000;
      const ans = cm * kmPerCm;
      prompt = `在比例尺为 1 : ${scale} 的地图上，两地相距 ${cm} 厘米，实际距离是多少千米？`;
      correct = `${ans}千米`;
      candidates = [`${ans * 10}千米`, `${ans / 10}千米`, `${ans + kmPerCm}千米`, `${cm * 10}千米`];
      explanation = `1 厘米代表 ${kmPerCm} 千米，${cm} 厘米代表 ${cm} × ${kmPerCm} = ${ans}（千米）。`;
      difficulty = 2;
    } else {
      unit = '第二单元 解比例';
      const a = randInt(2, 5);
      const b = randInt(3, 7);
      const k = randInt(2, 6);
      const c = a * k;
      const x = b * k;
      prompt = `解比例：${a} : ${b} = ${c} : x，求 x = （ ）`;
      correct = String(x);
      candidates = [String(x + 2), String(Math.max(1, x - 2)), String(c + b), String(a * b)];
      explanation = `两外项之积等于两内项之积：${a}x = ${b} × ${c} = ${b * c}，解得 x = ${x}。`;
      difficulty = 2;
    }
  }

  const { options, answerIndex } = makeUniqueOptions(correct, candidates);

  return {
    id,
    subject: 'math',
    grade,
    semester,
    textbook,
    unit,
    prompt,
    options,
    answerIndex,
    explanation,
    difficulty,
  };
}
