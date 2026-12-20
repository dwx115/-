import type { MonsterTheme, ZombieType } from '../types';

export interface MonsterThemeMeta {
  id: MonsterTheme;
  label: string;
  icon: string;
  subtitle: string;
  names: Record<ZombieType, string>;
  defeatMessage: string;
}

export const MONSTER_THEME_ORDER: MonsterTheme[] = ['classic', 'campus', 'mecha'];

export const MONSTER_THEMES: Record<MonsterTheme, MonsterThemeMeta> = {
  classic: {
    id: 'classic',
    label: '经典精细僵尸',
    icon: '🧟',
    subtitle: '破损西装 · 经典PvZ风',
    names: {
      normal: '普通僵尸',
      conehead: '路障僵尸',
      buckethead: '铁桶僵尸',
      newspaper: '读报僵尸',
      polevaulter: '撑杆跳僵尸',
      screendoor: '铁门僵尸',
      football: '橄榄球僵尸',
      boss: '期末僵王Boss',
    },
    defeatMessage: '僵尸冲进屋子啦，再接再厉！',
  },
  campus: {
    id: 'campus',
    label: '萌系校园错题怪',
    icon: '👾',
    subtitle: '错题墨怪 · 萌趣低龄友好',
    names: {
      normal: '粗心小墨怪',
      conehead: '铅笔帽小怪',
      buckethead: '书包重甲怪',
      newspaper: '试卷狂奔怪',
      polevaulter: '跳高尺子怪',
      screendoor: '黑板盾牌怪',
      football: '迟到闹钟怪',
      boss: '期末试卷大魔王',
    },
    defeatMessage: '错题怪兽冲进教室啦，再接再厉！',
  },
  mecha: {
    id: 'mecha',
    label: '机甲外星军团',
    icon: '🤖',
    subtitle: '科幻能量盾 · 喷气跃迁',
    names: {
      normal: '侦察小机器人',
      conehead: '雷达锥头机甲',
      buckethead: '钛合金重甲兵',
      newspaper: '全息盾外星人',
      polevaulter: '喷气跃迁机甲',
      screendoor: '能量壁垒重盾机',
      football: '超音速突击机',
      boss: '星际终极母舰王',
    },
    defeatMessage: '机甲军团突破防线啦，再接再厉！',
  },
};

export function getMonsterName(theme: MonsterTheme, type: ZombieType): string {
  return MONSTER_THEMES[theme].names[type] || MONSTER_THEMES.classic.names[type];
}
