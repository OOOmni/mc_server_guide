ch(12,'日常管理与权限',9,'让游戏在断开 SSH 后继续运行，处理新玩家、停服通知和日常维护。','已成功联机。维护操作提前通知玩家，并确定谁负责管理员权限。','system panel props',
s('用 systemd 管理游戏|cmd','我能区分系统服务、日志窗口和前台游戏控制台',
cloud('sudo systemctl is-enabled mc\nsudo systemctl status mc --no-pager\nsudo journalctl -u mc --since "1 hour ago" -n 100 --no-pager'),
'~enabled~ 表示随系统启动，~active~ 表示进程正在运行。仍要从日志核对 Done。常用操作如下。每次只执行要做的那一条。',
table('云端操作|用途','~sudo systemctl stop mc~|停止服务，等待关闭的日志及磁盘写入完成','~sudo systemctl start mc~|开启已经停止的服务','~sudo systemctl restart mc~|正常停服后再次启动','~sudo journalctl -u mc -f~|跟踪输出，Ctrl+C 退出跟踪'),
'需要首次授权管理员时，先按[第 11 章的前台流程](#guide/11/1)停止后台服务，再前台运行。看到 Done 后执行下一节的 op 命令。结束输入 stop，退出后用 systemctl start mc 恢复。之后在游戏内用带斜线的指令管理。'),
s('从面板管理实例|panel','我能正常关服、查日志和设置自启',
'通过双端口隧道进入面板，点应用实例，打开 Create 的实例控制台。以普通管理账号做日常操作，只授权该实例。打开实例设置确认停止命令为 ~stop~，启用随节点自启，设置合理的启动失败重试次数。',
'用文件管理打开 logs/latest.log。需要重启整台云机时先停游戏，再重启系统。重新连 SSH 隧道，确认守护进程、Web 和游戏实例按顺序恢复。异常时分别检查 mcsm-daemon、mcsm-web 日志。'),
s('只给需要的人权限','我会管理普通玩家与管理员权限',
'普通玩家加入只需要白名单。首次将自己的游戏名换入下一条指令，只有确实需要管理员权限时才执行。管理员可直接影响存档与玩家，禁止共享登录凭据。',
con('op YourName'),
table('游戏内命令|用途','~/list~|查看在线玩家','~/whitelist add FriendName~|允许指定玩家加入','~/whitelist remove FriendName~|撤销白名单，必要时同时撤销 OP','~/deop PlayerName~|取消管理员身份','~/kick PlayerName 原因~|让指定玩家暂时离开','~/ban PlayerName 原因~|封禁指定玩家','~/pardon PlayerName~|解除封禁'),
'游戏内 Tab 可以补全指令。若提示权限不足，检查真实玩家名和 OP 状态。不要为解决普通玩家进服问题直接授予 OP。'),
s('制定维护流程','玩家知道维护时间，我确认过实际保存结果',
'提前在群内约定维护窗口。关闭新游戏活动，通知在线玩家下线。以下操作在游戏内逐条执行，第一条和第二条之间留足通知时间。',game('/say 服务器将在 5 分钟后维护，请安全下线。\n/save-all flush'),
'看到保存成功再执行正常停服。要改模组时先做完整备份，然后改动、启动、验收、通知。自动重启和备份在[第 14 章](#guide/14)一起设置，避免多个任务互相打断。'));
ch(13,'性能优化与卡顿定位',10,'分清电脑掉帧、网络延迟和服务器过载，并用同一组指标复测。','能进入游戏并查看系统与服务端日志。选一段能稳定复现问题的场景。','spark wiki props',
s('分清 FPS、延迟和 TPS','我能判断先检查客户端、网络还是服务端',
table('症状|更可能的方向|先做什么','只有自己转视角卡顿|客户端 FPS|降低渲染距离、关闭光影复测','画面流畅但操作延迟|网络时延或丢包|让另一条线路的朋友对照','所有人挖方块都回弹|服务端 Tick 耗时|记录 TPS、MSPT 和当时活动','快速飞行时才卡|新区块生成与传输|在已生成区块走同一段对比'),
'默认目标为每秒 20 个游戏刻，也就是每刻平均有 50 毫秒预算。MSPT 是每个游戏刻消耗的毫秒数。长期超过 50 ms 通常难以维持 20 TPS，偶发峰值也会带来粘滞感。20 TPS 不代表每位玩家的网络都流畅。'),
s('抓取有用的指标','我已记录相同场景下的耗时、内存和磁盘信息',
'先用原版管理员指令查看当前 Tick 数据。若被模组替换，检查命令补全。需要更细的分析时，按 [spark 文档](https://spark.lucko.me/docs/)选择支持当前加载器的服务端版本，在测试副本中安装。',
game('/tick query'),
cloud('uptime\nfree -h\ndf -h /srv/mc\nps -C java -o pid,pcpu,pmem,rss,etime,cmd\nsudo journalctl -k --since "2 hours ago" | grep -i -E "out of memory|killed process"'),
'观察 available、磁盘使用率和 CPU。多核平均空闲不等于主线程有余力。Java 堆上涨后回落是垃圾回收的预期行为；若每次回收后仍接近上限且频繁停顿，再分析常驻对象和模组。内核杀进程也可能是整机内存耗尽。',
tip('性能报告和日志中可能包含用户名、路径、地址及聊天内容。外发前先删去敏感信息。上传分析报告前确认该工具的分享范围。',true)),
s('对机械工厂做单变量测试','我已通过复测决定保留或撤销一次调整',
'记录相同人数、位置、机器状态下 5 分钟数据。每轮只变一个条件。先在测试世界关闭一条产线，对比空闲与满载；检查散落物品、过多实体、持续区块加载、复杂物流网络和大量运动装置。',
'如果主要是跑图卡顿，试把 view-distance 从 8 改为 6。模拟压力大时把 simulation-distance 从 6 改为 4，重启后复测农场和刷怪行为。不要同时改 JVM 和多个模组。没有收益就还原。持续 CPU 饱和再考虑更强单核，内存确实不足再扩容。'));
const backupScript=`#!/usr/bin/env bash
set -euo pipefail
umask 077
cd /srv/mc
mkdir -p backups
test -s server/server.properties
test -d server/world
stamp=$(date -u +%Y%m%d-%H%M%S)
dest="backups/world-$stamp.tar.gz"
test ! -e "$dest"
tar -czf "$dest.partial" server
tar -tzf "$dest.partial" > /dev/null
mv "$dest.partial" "$dest"
sha256sum "$dest" > "$dest.sha256"
echo "Backup OK: $dest"`;
ch(14,'自动备份、恢复与迁移',15,'把世界、模组和配置一起保留下来，在独立目录完成一次恢复演练。','已正常生成 world，确认磁盘能放下原目录、压缩包和解压测试副本。本例只有一个实例。','backup system panel neo',
s('先手动做一次停服备份','我知道备份包含哪些内容，且备份前游戏已完全停止',
fig('backup'),'先通知玩家，再在命令行执行 ~sudo systemctl stop mc~，或在面板实例控制台执行 ~stop~。确认日志显示保存完成、进程已退出。只在停服状态下执行本章备份脚本。',
'备份整个 server 目录，包括 world 下的玩家、维度和世界配置，以及 mods、config、defaultconfigs、脚本、白名单与启动参数。若你的 level-name 已变更，请将下方脚本中的 server/world 同步替换。外置数据库、符号链接指向的数据要用对应工具另备。',
cloud('sudo nano /usr/local/sbin/workshop-backup'),
'粘贴下面的脚本并保存。压缩文件放在游戏目录之外，先校验压缩包结构，再写入 SHA-256。失败保留 partial 文件用于排查，不会当成成功备份。',cfg('/usr/local/sbin/workshop-backup',backupScript),
cloud('sudo chmod 755 /usr/local/sbin/workshop-backup\nsudo -u mc /usr/local/sbin/workshop-backup\nsudo -u mc ls -lh /srv/mc/backups'),
'看到 Backup OK 以及同名 .tar.gz 和 .sha256 后才继续。首次压缩记下耗时，用来设定维护窗口。磁盘紧张时先把旧副本移到其他设备。'),
s('用 systemd 定时备份|cmd','我已做过一次自动化演练，并能查到下次运行时间',
'以下方案在服务每次启动前做备份，另用定时器只重启正在运行的游戏，避免误开维护中的实例。适合能够接受每天一次短暂停机的小服。先确保手动备份成功，再编辑服务覆盖项。',
cloud('sudo systemctl edit mc.service'),
cfg('mc.service 覆盖配置','[Service]\nExecStartPre=/usr/local/sbin/workshop-backup\nTimeoutStartSec=30min'),
'再分别创建下面两个文件。按玩家所在时区约定通知。每天北京时间 04:00 维护，UTC 为前一天 20:00。',cloud('sudo nano /etc/systemd/system/workshop-save.service'),
cfg('workshop-save.service','[Unit]\nDescription=Restart active Minecraft for cold backup\n[Service]\nType=oneshot\nExecStart=/usr/bin/systemctl try-restart mc.service'),
cloud('sudo nano /etc/systemd/system/workshop-save.timer'),
cfg('workshop-save.timer','[Unit]\nDescription=Daily Minecraft maintenance\n[Timer]\nOnCalendar=*-*-* 20:00:00 UTC\nPersistent=false\n[Install]\nWantedBy=timers.target'),
cloud('sudo systemctl daemon-reload\nsudo systemctl start mc\nsudo systemctl enable --now workshop-save.timer\nsystemctl list-timers workshop-save.timer\nsudo journalctl -u mc -n 50 --no-pager'),
'检查最新备份时间、服务状态和 Done。首次定时任务后再复核一次。备份失败会阻止启动，先停止服务并查权限与剩余空间。需要停用定时重启时执行 ~sudo systemctl disable --now workshop-save.timer~。'),
s('用面板计划任务自动备份|panel','我已人工触发一次重启，看到新备份和 Done',
'保留原来的工作目录和实例停止命令 stop。在面板文件管理中新建 ~launch-with-backup.sh~，采用 Linux LF 换行，内容如下。只有在上一游戏进程完全退出后才能重新启动。',cfg('launch-with-backup.sh','#!/usr/bin/env bash\nset -e\ncd /srv/mc/server\n/usr/local/sbin/workshop-backup\nexec bash ./run.sh nogui'),
'进入实例设置，把日常启动命令改为下方内容。先关闭崩溃自动重启，避免备份失败后连续写盘。',code('面板 · 启动命令','bash ./launch-with-backup.sh'),
'点击启动，检查控制台先显示 Backup OK，再显示 Done。进入实例的「计划任务」，创建每日维护。先设提前 5 分钟执行游戏命令 ~say 服务器将在 5 分钟后维护~，再设每天在维护窗口执行「重启实例」。确保使用正常停止命令，等待时间大于实测保存耗时。',
'先把任务安排到几分钟后试跑，对照面板时区、最新压缩包和重启后世界。通过后改为日常时间。若所用版本只有指令任务，采用计划 stop，待人工确认停服后点击启动触发备份，或升级到支持重启任务的版本。'),
s('复制到另一台设备并验证','我有一份不依赖这台云主机的备份',
'下面示例的时间戳需要换成实际生成值。先复制到登录用户有权限的家目录，再在本机下载。保管好备份，里面有玩家数据、地址和可能的模组密钥。',
cloud(`file=world-20261214-100000.tar.gz
sudo install -m 600 -o "$(id -un)" "/srv/mc/backups/$file" "$HOME/$file"
sudo install -m 600 -o "$(id -un)" "/srv/mc/backups/$file.sha256" "$HOME/$file.sha256"`),
local('scp -i ./mc_key -P 22 ubuntu@203.0.113.10:world-20261214-100000.tar.gz .\nscp -i ./mc_key -P 22 ubuntu@203.0.113.10:world-20261214-100000.tar.gz.sha256 .'),
'在本地用第 7 章的散列命令对比校验文件第一列。保留多代副本，例如每天 7 份、每周 4 份，按磁盘容量调整。该脚本不自动删除备份。定期检查剩余空间，对已校验的旧备份执行人工轮换。'),
s('恢复演练、升级与回滚','在空目录验证过备份，清楚如何回到升级前',
'只从可信来源恢复。以下命令使用云端已有的压缩包，替换文件名后，在新建临时目录中解压。跨机恢复要先按前几章准备兼容的 Java 和 mc 用户，将压缩包及校验文件传到新机器相同的 backups 目录。',
cloud(`sudo -u mc bash -e <<'RESTORE'
cd /srv/mc
file=world-20261214-100000.tar.gz
sha256sum -c "backups/$file.sha256"
target=$(mktemp -d /srv/mc/restore.XXXXXX)
tar -xzf "backups/$file" -C "$target"
ls "$target/server"
echo "$target"
RESTORE`),
'在解压副本中确认 world、玩家数据和 mods 都在。用隔离主机演练，或让原服保持关闭、只让测试来源访问，手动在解压出的 server 下运行 bash run.sh nogui。检查出生点、背包、机器、白名单和重启结果。面板备份里的 launch-with-backup.sh 使用绝对路径，测试时不要执行它。',
'正式切换时先关服并另备当前状态，给原 server 目录改个带日期的名字，再把验证好的副本恢复成 /srv/mc/server，核对 mc 所有权。原路径、端口与工作目录一致后再启动。跨机迁移最后更新地址、DNS 和防火墙，旧服务器保留到验收结束。',
tip('升级前复制完整实例，用副本验证加载器、模组、配置和世界。回滚时同时恢复旧程序和旧存档，不要让旧版本直接打开升级后的世界。',true)));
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
ch(15,'故障排查手册',12,'从玩家看到的症状定位到正确的日志和操作层，逐项验证修复结果。','记录出错时间、最近一次改动、当前路线和完整报错。先备份再改动。','neo props panelNet firewall',
s('先保留现场','我能找到首条异常和对应版本信息',
'打开[交互式故障诊断](#trouble)，或在下方对照英文错误。记录现象是否所有玩家都遇到，错误发生在启动、进服还是进入某个区块之后。优先看本次启动时最早的相关 ERROR，结合随后的 Caused by 阅读。',
cloud('sudo -u mc tail -n 120 /srv/mc/server/logs/latest.log\nsudo -u mc ls -lt /srv/mc/server/crash-reports\nsudo ss -lntp | grep ":25565 "'),
'未产生崩溃报告时可能没有 crash-reports 目录。从面板也可在文件管理读取同一实例的日志。对外求助只发相关片段，先遮蔽 IP、真实姓名、口令、密钥、会话标识和聊天。'),
...issues.map(([id,title,sym,q,yes,no,expected,n])=>s(title,expected,'**常见提示**　~'+sym+'~','**先判断**　'+q,'**是**　'+yes,'**否**　'+no,'[跟随诊断](#trouble/'+id+')　[复习第 '+n+' 章](#guide/'+n+')')));
ch(16,'进阶方案与后续学习',10,'了解容器、域名、群组服和整合包的边界，按实际需要选择下一步。','当前服务器稳定、已有能恢复的独立备份。以下方案单独在测试环境中演练。','docker velocity geyser neo',
s('Docker 与持久化','我能区分容器生命周期与世界数据生命周期',
'容器把 Java 环境、运行脚本和依赖封装起来，方便多实例隔离。世界、配置和模组应写到明确的宿主机目录或持久化卷。只写容器内部时，重新创建容器可能丢失内容。',
'迁移先停服、备份、核对映像来源与固定标签，在副本上验证 UID、GID、卷路径、时区和内存上限。游戏端口映射按需设置。Docker 的端口发布可能改变防火墙行为，需要单独核对外部可达性。不要直接向游戏容器开放 Docker 控制接口。'),
s('域名与 SRV 记录','我知道如何把游戏地址映射到自己的域名',
'如果已有域名，在 DNS 管理中增加 A 记录，把 ~play.example.com~ 指向实际公网 IPv4。确认服务器支持 IPv6 并已配置好防火墙后再添加 AAAA。默认端口 25565 时，玩家直接填域名。',
'使用自定义端口时，Java 版可使用 SRV，例如希望玩家填 mc.example.com，可为以下名称设置目标。目标应是实际拥有地址记录的主机名。',code('DNS 管理控制台 · 示例记录','_minecraft._tcp.mc.example.com.  300  IN  SRV  0 5 25570 play.example.com.'),
'依次为优先级、权重、实际端口与目标主机。不同控制台会自动补齐域名。先用实际 IP 与端口验证，再等 DNS 缓存更新并复测。域名本身不提供流量清洗或隐藏源站的能力。'),
s('代理、群组服和跨平台','我了解模组服的跨端限制',
'群组服可由代理接收连接，再分流到大厅、生存和小游戏等独立后端。先确认代理对加载器和目标版本的支持，隔离后端网络，限制来源并使用受支持的身份转发方案。对好友小服，单实例更容易排查。',
'协议兼容工具可以翻译部分版本差异。Geyser 等项目为基岩版与 Java 版之间提供协议转换，但不能自动让手机获得 Java 专属模组的方块、配方和界面。机械动力主线仍要求兼容的 Java 客户端和模组。'),
s('换用现成整合包','我知道如何在独立目录验证一个整合包',
'从作者的项目页查找和客户端相同版本的 Server Pack。核对文件清单、Java、加载器、建议堆大小与启动脚本说明。下载后在新目录检查脚本会访问的来源和改动，勿用 root 运行未知程序。',
'先在干净目录运行包作者指定的服务端安装流程，阅读 EULA，打开白名单。用独立的客户端实例和测试世界验证，再计划迁移。没有服务端包时，优先查作者说明、平台导出清单与依赖，逐项去掉仅客户端内容。大改世界生成时建议保留旧世界独立运行。',
'最后打开[开服检查清单](#tools/checklist)，复核联机、备份、安全与费用。新版本发布后先读变更记录，在另一个副本上验证，再决定是否升级。'));
