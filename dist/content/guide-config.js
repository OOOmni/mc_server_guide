const groups=[
 ['开服前的准备','cube','了解原理，选好机器和服务端'],
 ['搭建第一台服务器','server','从登录云主机到加载机械动力'],
 ['模组、配置与联机','gear','和朋友进入同一个世界'],
 ['维护与进阶','shield','优化、备份与故障排查']
];
const ref={
 mc:['Minecraft Java 版服务端','https://www.minecraft.net/zh-hans/download/server'],realms:['Minecraft Realms','https://www.minecraft.net/zh-hans/realms'],
 bd:['基岩版专用服务端','https://www.minecraft.net/zh-hans/download/server/bedrock'],
 eula:['Minecraft 最终用户许可协议','https://www.minecraft.net/zh-hans/eula'],
 neo:['NeoForge 官方服务端教程','https://docs.neoforged.net/user/docs/server/'],
 client:['NeoForge 客户端安装','https://docs.neoforged.net/user/docs/client/'],
 loader:['NeoForge 21.1.262 发布目录','https://maven.neoforged.net/releases/net/neoforged/neoforge/21.1.262/'],
 create:['机械动力 6.0.10 发布页','https://modrinth.com/mod/create/version/6.0.10%2Bmc1.21.1'],
 fabric:['Fabric 服务端','https://fabricmc.net/use/server/'],paper:['Paper 文档','https://docs.papermc.io/paper/'],forge:['Forge 下载','https://files.minecraftforge.net/'],
 firewall:['Ubuntu 防火墙','https://ubuntu.com/server/docs/security-firewall/'],ssh:['OpenSSH 客户端手册','https://man.openbsd.org/ssh.1'],
 java:['NeoForge 与 Java 版本','https://docs.neoforged.net/user/docs/'],j25:['Fabric 的 Java 25 安装说明','https://docs.fabricmc.net/players/installing-java/linux'],
 panel:['MCSManager 快速开始','https://docs.mcsmanager.com/zh_cn/'],panelNet:['面板网络架构','https://docs.mcsmanager.com/zh_cn/ops/mcsm_network.html'],panelConf:['节点与数据目录','https://docs.mcsmanager.com/zh_cn/ops/config_files.html'],
 panelService:['面板服务与运行账户','https://docs.mcsmanager.com/zh_cn/advanced/linux_systemctl.html'],
 props:['server.properties 字段参考','https://minecraft.wiki/w/Server.properties'],wiki:['Java 版服务器搭建参考','https://minecraft.wiki/w/Tutorials/Setting_up_a_server'],
 mods:['Modrinth 模组库','https://modrinth.com/mods'],cf:['CurseForge 模组库','https://www.curseforge.com/minecraft/search?class=mc-mods'],spark:['spark 性能分析','https://spark.lucko.me/docs/'],system:['systemd 服务手册','https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html'],
 backup:['Ubuntu 备份指南','https://documentation.ubuntu.com/server/how-to/backups/'],docker:['Docker 持久化卷','https://docs.docker.com/engine/storage/volumes/'],velocity:['Velocity 文档','https://docs.papermc.io/velocity/'],geyser:['Geyser 文档','https://geysermc.org/wiki/geyser/']
};

const defaultAccessSettings='online-mode=true\nwhite-list=true\nenforce-whitelist=true\nenable-rcon=false\nenable-query=false\nserver-ip=\nserver-port=25565\nmax-players=5';
