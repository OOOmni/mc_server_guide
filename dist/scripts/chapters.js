const chapters = [];

// 章节号和小节序号同时用于网址与已保存的学习进度。
function chapter(id, title, time, summary, pre, sources, ...parts) {
  chapters[id - 1] = {
    id, title, time, summary, pre,
    sources: sources.split(' '),
    parts: parts.map((part, index) => ({
      ...part, i: index + 1, key: id + '.' + (index + 1)
    }))
  };
}

// 标题末尾可用 |cmd 或 |panel 指定路线，省略时两条路线共享。
function step(label, check, ...blocks) {
  const [title, route = ''] = label.split('|');
  return { title, route, check, blocks };
}

const code = (place, body) => ({ type: 'code', place, body });
const cloud = text => code('云服务器终端', text);
const local = text => code('本地电脑 · 终端', text);
const game = text => code('游戏内 · 聊天框', text);
const con = text => code('服务端控制台 · 命令行或面板', text);
const cfg = (file, text) => code('云端文件 · ' + file, text);
const tip = (body, warn = false) => ({ type: 'tip', body, warn });
const table = (...rows) => ({ type: 'table', rows: rows.map(row => row.split('|')) });
const fig = name => ({ type: 'fig', name });
