const concept=[
 ['原理与选型','客户端与服务端','客户端负责画面和输入，服务端维护所有人共享的世界状态。',1,1],
 ['原理与选型','公网、私网和端口','地址指向主机，端口区分这台主机上的服务。Java 版游戏默认走 TCP 25565。',1,3],
 ['原理与选型','选购与计费','区分共享核心、单核性能、出站带宽、月流量和续费。',3,1],
 ['原理与选型','插件、模组、数据包','根据玩法选择 Vanilla、Paper、Fabric、Forge 或 NeoForge。',4,1],
 ['环境与网络','SSH 密钥与指纹','公钥用于授权，私钥只放在本机。首次登录需要核对云主机身份。',5,1],
 ['环境与网络','安全组和 UFW','连接先经过云防火墙，再经过主机规则。管理入口和玩家入口分别设置。',5,6],
 ['环境与网络','MCSManager 面板与节点','面板处理登录，节点控制实例。浏览器需要同时连通这两个服务。',7,7],
 ['环境与网络','DNS 和 SRV','用自有域名指向主机，给 Java 版声明非默认服务端口。',16,2],
 ['模组与配置','JVM 和 Java 堆','Xms 控制初始堆，Xmx 控制上限。系统和非堆内存也需要空间。',6,3],
 ['模组与配置','机械动力与双端同步','检查 Create、MC、NeoForge 和前置依赖，最后用传动装置验证同步。',8,1],
 ['模组与配置','模组兼容性','区分仅服务端、仅客户端和双端模组，分组验证可选项。',9,2],
 ['模组与配置','server.properties 配置表','对照白名单、视距、难度和世界名称，了解哪些改动需要重启。',10,3],
 ['运维与安全','OP 与白名单','白名单控制准入，OP 赋予管理权限。普通玩家只需前者。',12,3],
 ['运维与安全','TPS、MSPT 与 FPS','游戏刻耗时与客户端帧率反映不同环节的性能。',13,1],
 ['运维与安全','备份、校验与恢复','用停服副本保留模组、配置和存档，在独立目录做恢复演练。',14,1],
 ['运维与安全','Docker、代理和群组服','容器要持久化，群组服要隔离后端，跨版本协议有适用范围。',16,1]
];
const commands=[
 ['Linux','当前路径与文件','pwd\nls -lah','云服务器终端'],['Linux','磁盘与内存','df -h /srv/mc\nfree -h','云服务器终端'],['Linux','检查游戏用户的 Java','sudo -u mc java -version','云服务器终端'],['Linux','检查监听和防火墙','sudo ss -lntp\nsudo ufw status numbered','云服务器终端'],['Linux','查看最新游戏日志','sudo -u mc tail -n 80 /srv/mc/server/logs/latest.log','云服务器终端'],
 ['游戏','在线玩家名单','list'],['游戏','查看和开启白名单','whitelist on\nwhitelist list'],['游戏','添加玩家，替换 PlayerName','whitelist add PlayerName'],['游戏','撤销准入，替换 PlayerName','whitelist remove PlayerName'],['游戏','撤销管理员权限，替换 PlayerName','deop PlayerName'],['游戏','查看当前游戏刻耗时','tick query'],['游戏','查看死亡保留物品规则','gamerule keepInventory'],['游戏','保存所有世界数据','save-all flush'],['游戏','通知维护','say 服务器将在 5 分钟后维护，请安全下线。'],['游戏','正常停止服务端','stop'],
 ['系统服务','查看游戏状态','sudo systemctl status mc --no-pager','云服务器终端 · 命令行路线'],['系统服务','开启已配置好的游戏服务','sudo systemctl start mc','云服务器终端 · 命令行路线'],['系统服务','维护前正常停服','sudo systemctl stop mc','云服务器终端 · 命令行路线'],['系统服务','查看游戏服务日志','sudo journalctl -u mc -n 80 --no-pager','云服务器终端 · 命令行路线'],['系统服务','面板和节点状态','sudo systemctl status mcsm-web mcsm-daemon --no-pager','云服务器终端 · 面板路线'],['系统服务','面板和节点日志','sudo journalctl -u mcsm-web -u mcsm-daemon -n 60 --no-pager','云服务器终端 · 面板路线']
];
const tasks=[
 ['环境与版本','云主机月费和流量上限已确认',3],['环境与版本','服务端使用对应版本的 Java，实例由普通用户运行',6],['环境与版本','所有玩家的 MC、加载器和双端模组版本一致',8],['环境与版本','日志显示 Done，只有一个游戏进程在运行',7],
 ['安全与联机','保留正版验证，白名单中只有受邀玩家，OP 已最小化',10],['安全与联机','只按需开放游戏端口，SSH 限制来源，面板和 RCON 未公开',5],['安全与联机','另一条网络的朋友已加入，未获授权的普通账号无法进入',11],['安全与联机','两位玩家都看到齿轮转动，重启后机器和背包保留',8],
 ['日常维护','断开 SSH 后仍能联机，已测试正常关服和自启',12],['日常维护','多人跑图和开机器时的游戏刻耗时可接受',13],['日常维护','定时备份已运行，异地副本通过校验',14],['日常维护','已在独立目录恢复存档并复查玩家数据',14]
];

const issues=[
 ['network','连接超时或被拒绝','Connection timed out / Connection refused / getsockopt','云端日志已显示 Done，并且 ss 看见游戏端口正在监听吗？','检查两层入站规则、玩家当前公网地址、游戏 TCP 端口和输入的地址。换一条网络测试。','先查进程、最近的启动异常和 server-ip。若服务在别的端口，统一配置、规则和客户端地址。','在允许的外部网络用实际 Java 客户端加入，确认服务端日志记录了玩家连接。',11],
 ['access','白名单或账号验证失败','You are not whitelisted / Failed to verify username / Invalid session','报错是否明确提到白名单？','在控制台执行 whitelist list，按正版游戏名重新添加，查看是否加载了另一份实例。','重启启动器并重新登录，检查系统时间、认证服务状态和云端 DNS、HTTPS。保持 online-mode=true。','用没有 OP 的已授权玩家测试，再核对未授权玩家无法进入。',12],
 ['java','Java 版本或安装异常','UnsupportedClassVersionError / java: command not found / class file version 65.0','在实际运行账户下 java -version 是否为本例的 21？','检查面板或脚本使用的绝对路径与模组要求。65 对应 Java 21，61 对应 Java 17。要求更高的文件可能选错了游戏版本。','安装对应 JRE，确认 PATH 和系统默认项，再重启服务。启动器自带的 Java 不等于云端 Java。','同一用户输出正确的大版本，启动不再出现类版本异常。',6],
 ['mods','模组冲突或缺少依赖','Missing dependencies / ModLoadingException / invalid dist DEDICATED_SERVER / Mixin apply failed','日志是否点名缺少某个模组或版本范围？','按 mod ID、版本范围和加载器查找 Required 前置，并检查是否误用 Forge、Fabric 文件或留下两个主版本。','检查是否混入仅客户端模组。用独立副本只保留原清单，再按依赖组分批恢复新增项，定位冲突。','两端都能加载到主菜单或 Done，新的测试世界能放置目标方块。',9],
 ['sync','玩家进入时提示模组不同','Incompatible mod set / mismatched mod channel list / registry data / incompatible version','客户端与服务端的游戏、加载器和双端模组散列是否一致？','检查启动器实际选择的实例、配置、数据包与附属模组。确认连接的地址指向目标服。','按清单重新下载不同的文件。客户端独有的渲染模组不必复制到云端。','新客户端可进入同一世界，物品正常显示。',8],
 ['memory','内存不足或进程突然消失','OutOfMemoryError / Java heap space / OOM Killed / exit code 137','系统日志中是否出现内核杀进程的记录？','整机或容器达到上限。降低 Xmx，关闭多余服务或升级内存，保留堆外空间。','区分堆不足、原生内存与模组泄漏。比较空服和满载的回收情况，有余量时再小幅增加堆上限。','复测相同负载，观察 available、最大堆和内核日志。',13],
 ['lag','挖方块回弹或机器卡顿','Can’t keep up! / running behind / TPS / MSPT / lag','是否所有人同时卡顿，游戏刻耗时持续超过 50 ms？','检查实体、常加载区块、漏斗、机械装置、新区块生成和 CPU 争用。逐项暂停后复测。','比较客户端 FPS、不同线路延迟和丢包。独自卡顿时先关闭光影或降低渲染距离。','用同样人数、区域和操作复测 5 分钟，记录改动前后差异。',13],
 ['panel','面板能打开却无法上传','WebSocket / failed to fetch / daemon offline / 节点离线','本地的 23333 与 24444 两条 SSH 转发都正常吗？','检查节点地址是否为 127.0.0.1，节点密钥、Web 和 daemon 状态、目录所有权、文件大小和磁盘余量。','重新建立双端口转发，保持终端打开。先解决本机端口被占用，再打开本地面板。','能看到实时日志并能上传一个无敏感内容的测试文件。',7],
 ['crash','无法启动、闪退或端口冲突','Failed to bind to port / Address already in use / Unable to access jarfile / EULA / crash-reports','日志是否出现 bind 或 Address already in use？','检查 ss 显示的监听进程、server-ip 和重复启动的实例。找准归属后从对应控制台正常停服。','从 latest.log 或最新崩溃报告查首条异常与 Caused by。检查 EULA、启动脚本路径、文件权限和实际工作目录。','只保留一个进程，观察 Done 后的日志以及一次正常重启。',7],
 ['world','重启后存档不见了','level-name / world / level.dat / Failed to load world','近期是否改过工作目录、存档名或面板实例？','立即停服，检查原目录与 level-name。先将两份世界分别备份，再把服务指向正确目录。','保留故障现场和日志，检查磁盘空间、权限与版本变更，使用最近校验成功的完整备份在新目录恢复。','让原玩家检查背包、坐标和机器，确认无误后再恢复开放。',14]
];
