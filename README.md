# 开服工坊 · Minecraft 服务器搭建指南

面向 2–5 人好友联机的中文教程。跟着 16 章指南，用命令行或 MCSManager 面板搭建机械动力生存服，学习联机、备份和排错。

示例环境为 Ubuntu 24.04 LTS、Minecraft Java 版 1.21.1、Java 21、NeoForge 21.1.262 和 Create 6.0.10。

## 开始使用

[下载项目 ZIP](https://github.com/OOOmni/mc_server_guide/archive/refs/heads/main.zip) 并解压，用浏览器打开 `dist/index.html`。无需构建，学习进度保存在当前浏览器。

网站提供 8 个工具，可估算费用、生成 `server.properties`、查询命令和诊断故障。部署到静态托管平台时，将 `dist/` 设为网站根目录。

## 维护

- [教程与知识库](dist/content/) 按章节范围分组，`guide-config.js` 维护目录和资料来源。
- [交互脚本](dist/scripts/)、[样式](dist/styles/) 和 [SVG 插图](dist/images/) 分目录存放。
- 在仓库根目录运行 `node --test` 检查页面、链接和命令示例。需要 Node.js 18+ 和 Bash。

[MIT 许可证](LICENSE)
