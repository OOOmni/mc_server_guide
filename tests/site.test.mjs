import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const root = new URL('../dist/', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const index = read('index.html');

// 按 HTML 中的顺序逐个加载脚本，让路径错误和未声明的依赖在测试时暴露。
function loadSite() {
  const elements = { '#head': {}, '#main': {}, '#foot': {} };
  const context = vm.createContext({
    document: {
      documentElement: { dataset: {} },
      querySelector: selector => elements[selector] ?? null,
      querySelectorAll: () => [],
      addEventListener() {}
    },
    window: { addEventListener() {}, scrollTo() {} },
    localStorage: { getItem: () => null, setItem() {} },
    location: { hash: '' },
    history: {}
  });
  for (const [, path] of index.matchAll(/<script src="([^"]+)"/g)) {
    vm.runInContext(read(path), context, { filename: path });
  }
  assert.match(elements['#main'].innerHTML, /学习路线/);
  return vm.runInContext(`({
    chapters, groups, ref, state, partsOf, complete, finished, home, guide, library,
    toolDefs, toolPage, issues, tasks, searchIndex, generateProps, recommendedHeap
  })`, context);
}

test('首页、脚本、样式和插图可从网站根目录加载', () => {
  const site = loadSite();
  const html = index + site.home();
  for (const [, path] of html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)) {
    assert.ok(read(path).trim(), path);
  }
});

test('教程目录、资料来源和两条路线的学习进度一致', () => {
  const site = loadSite();
  assert.equal(site.groups.length, 4);
  assert.equal(site.chapters.length, 16);
  for (const route of ['cmd', 'panel']) {
    site.state.route = route;
    site.state.done = {};
    assert.equal(site.finished(), 0);
    for (const [index, chapter] of site.chapters.entries()) {
      assert.equal(chapter.id, index + 1);
      for (const source of chapter.sources) assert.ok(Object.hasOwn(site.ref, source), source);
      const parts = site.partsOf(chapter);
      assert.ok(parts.length >= 3);
      const html = site.guide(chapter);
      assert.equal([...html.matchAll(/data-step="/g)].length, parts.length);
      for (const part of parts) {
        assert.ok(part.check && part.blocks.length);
        assert.ok(html.includes(`data-step="${part.key}"`));
        site.state.done[part.key] = true;
      }
      assert.ok(site.complete(chapter));
    }
    assert.equal(site.finished(), 16);
    assert.doesNotMatch(site.home(), /undefined|NaN/);
    site.state.route = route === 'cmd' ? 'panel' : 'cmd';
    assert.ok(site.finished() < 16);
  }
});

test('页面和搜索结果指向有效的章节、小节、工具与故障条目', () => {
  const site = loadSite();
  assert.equal(site.toolDefs.length, 8);
  assert.equal(site.issues.length, 10);
  assert.equal(site.tasks.length, 12);
  const links = new Set();
  function check(html) {
    assert.doesNotMatch(html, /\[object Object\]|undefined|NaN|\]\((#guide|https:\/\/)/);
    for (const [, url] of html.matchAll(/href="(#[^"]*)"/g)) links.add(url);
    for (const [, path] of html.matchAll(/src="(\.\/[^"]+)"/g)) assert.ok(read(path), path);
  }
  for (const route of ['cmd', 'panel']) {
    site.state.route = route;
    check(site.home());
    for (const chapter of site.chapters) check(site.guide(chapter));
  }
  for (const topic of ['0', '1', '2', '3', '4', 'sources']) check(site.library(topic));
  check(site.toolPage());
  for (const item of site.toolDefs) check(site.toolPage(item));
  for (const [title, description, url] of site.searchIndex()) {
    assert.ok(title && description);
    links.add(url);
  }
  for (const url of links) {
    const [page, id, part] = url.slice(1).split('/');
    if (page === 'guide') {
      const chapter = site.chapters[Number(id) - 1];
      assert.ok(chapter, url);
      if (part) assert.ok(chapter.parts[Number(part) - 1], url);
    } else if (page === 'tools' && id) {
      assert.ok(site.toolDefs.some(([key]) => key === id), url);
    } else if (page === 'trouble' && id) {
      assert.ok(site.issues.some(([key]) => key === id), url);
    } else {
      assert.ok(['home', 'trouble', 'tools', 'ref'].includes(page), url);
    }
  }
});

test('命令块标明执行位置，Shell 示例通过 Bash 语法检查', () => {
  for (const chapter of loadSite().chapters) {
    for (const block of chapter.parts.flatMap(part => part.blocks)) {
      if (block.type !== 'code') continue;
      assert.ok(block.place && block.body, chapter.title);
      if (/云服务器终端|本地电脑 · 终端|^面板 · .*命令$/.test(block.place) || block.body.startsWith('#!')) {
        // -n 只解析脚本，不在本机运行教程命令。
        const result = spawnSync('bash', ['-n'], { input: block.body, encoding: 'utf8' });
        if (result.error) throw result.error;
        assert.equal(result.status, 0, chapter.title + '\n' + result.stderr + block.body);
      }
    }
  }
});

test('堆内存建议和 server.properties 的默认值有效', () => {
  const site = loadSite();
  assert.equal(site.recommendedHeap(8), 4);
  assert.equal(site.recommendedHeap(12), 7);
  const file = site.generateProps({
    motd: '工坊', port: 25565, players: 4, view: 7, sim: 6, world: 'world', seed: '',
    spawn: 16, difficulty: 'normal', pvp: 'false', mode: 'survival'
  });
  for (const line of [
    'max-players=4', 'white-list=true', 'online-mode=true', 'enable-rcon=false',
    'server-port=25565', 'motd=\\u5de5\\u574a'
  ]) assert.ok(file.split('\n').includes(line), line);
  assert.doesNotMatch(file, /undefined/);
});
