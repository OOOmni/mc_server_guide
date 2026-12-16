chapter(13,'性能优化与卡顿定位',10,'分清电脑掉帧、网络延迟和服务器过载，并用同一组指标复测。','能进入游戏并查看系统与服务端日志。选一段能稳定复现问题的场景。','spark wiki props',
step('分清 FPS、延迟和 TPS','我能判断先检查客户端、网络还是服务端',
table('症状|更可能的方向|先做什么','只有自己转视角卡顿|客户端 FPS|降低渲染距离、关闭光影复测','画面流畅但操作延迟|网络时延或丢包|让另一条线路的朋友对照','所有人挖方块都回弹|服务端 Tick 耗时|记录 TPS、MSPT 和当时活动','快速飞行时才卡|新区块生成与传输|在已生成区块走同一段对比'),
'默认目标为每秒 20 个游戏刻，也就是每刻平均有 50 毫秒预算。MSPT 是每个游戏刻消耗的毫秒数。长期超过 50 ms 通常难以维持 20 TPS，偶发峰值也会带来粘滞感。20 TPS 不代表每位玩家的网络都流畅。'),
step('抓取有用的指标','我已记录相同场景下的耗时、内存和磁盘信息',
'先用原版管理员指令查看当前 Tick 数据。若被模组替换，检查命令补全。需要更细的分析时，按 [spark 文档](https://spark.lucko.me/docs/)选择支持当前加载器的服务端版本，在测试副本中安装。',
game('/tick query'),
cloud('uptime\nfree -h\ndf -h /srv/mc\nps -C java -o pid,pcpu,pmem,rss,etime,cmd\nsudo journalctl -k --since "2 hours ago" | grep -i -E "out of memory|killed process"'),
'观察 available、磁盘使用率和 CPU。多核平均空闲不等于主线程有余力。Java 堆上涨后回落是垃圾回收的预期行为；若每次回收后仍接近上限且频繁停顿，再分析常驻对象和模组。内核杀进程也可能是整机内存耗尽。',
tip('性能报告和日志中可能包含用户名、路径、地址及聊天内容。外发前先删去敏感信息。上传分析报告前确认该工具的分享范围。',true)),
step('对机械工厂做单变量测试','我已通过复测决定保留或撤销一次调整',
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

chapter(14,'自动备份、恢复与迁移',15,'把世界、模组和配置一起保留下来，在独立目录完成一次恢复演练。','已正常生成 world，确认磁盘能放下原目录、压缩包和解压测试副本。本例只有一个实例。','backup system panel neo',
step('先手动做一次停服备份','我知道备份包含哪些内容，且备份前游戏已完全停止',
fig('backup'),'先通知玩家，再在命令行执行 ~sudo systemctl stop mc~，或在面板实例控制台执行 ~stop~。确认日志显示保存完成、进程已退出。只在停服状态下执行本章备份脚本。',
'备份整个 server 目录，包括 world 下的玩家、维度和世界配置，以及 mods、config、defaultconfigs、脚本、白名单与启动参数。若你的 level-name 已变更，请将下方脚本中的 server/world 同步替换。外置数据库、符号链接指向的数据要用对应工具另备。',
cloud('sudo nano /usr/local/sbin/workshop-backup'),
'粘贴下面的脚本并保存。压缩文件放在游戏目录之外，先校验压缩包结构，再写入 SHA-256。失败保留 partial 文件用于排查，不会当成成功备份。',cfg('/usr/local/sbin/workshop-backup',backupScript),
cloud('sudo chmod 755 /usr/local/sbin/workshop-backup\nsudo -u mc /usr/local/sbin/workshop-backup\nsudo -u mc ls -lh /srv/mc/backups'),
'看到 Backup OK 以及同名 .tar.gz 和 .sha256 后才继续。首次压缩记下耗时，用来设定维护窗口。磁盘紧张时先把旧副本移到其他设备。'),
step('用 systemd 定时备份|cmd','我已做过一次自动化演练，并能查到下次运行时间',
'以下方案在服务每次启动前做备份，另用定时器只重启正在运行的游戏，避免误开维护中的实例。适合能够接受每天一次短暂停机的小服。先确保手动备份成功，再编辑服务覆盖项。',
cloud('sudo systemctl edit mc.service'),
cfg('mc.service 覆盖配置','[Service]\nExecStartPre=/usr/local/sbin/workshop-backup\nTimeoutStartSec=30min'),
'再分别创建下面两个文件。按玩家所在时区约定通知。每天北京时间 04:00 维护，UTC 为前一天 20:00。',cloud('sudo nano /etc/systemd/system/workshop-save.service'),
cfg('workshop-save.service','[Unit]\nDescription=Restart active Minecraft for cold backup\n[Service]\nType=oneshot\nExecStart=/usr/bin/systemctl try-restart mc.service'),
cloud('sudo nano /etc/systemd/system/workshop-save.timer'),
cfg('workshop-save.timer','[Unit]\nDescription=Daily Minecraft maintenance\n[Timer]\nOnCalendar=*-*-* 20:00:00 UTC\nPersistent=false\n[Install]\nWantedBy=timers.target'),
cloud('sudo systemctl daemon-reload\nsudo systemctl start mc\nsudo systemctl enable --now workshop-save.timer\nsystemctl list-timers workshop-save.timer\nsudo journalctl -u mc -n 50 --no-pager'),
'检查最新备份时间、服务状态和 Done。首次定时任务后再复核一次。备份失败会阻止启动，先停止服务并查权限与剩余空间。需要停用定时重启时执行 ~sudo systemctl disable --now workshop-save.timer~。'),
step('用面板计划任务自动备份|panel','我已人工触发一次重启，看到新备份和 Done',
'保留原来的工作目录和实例停止命令 stop。在面板文件管理中新建 ~launch-with-backup.sh~，采用 Linux LF 换行，内容如下。只有在上一游戏进程完全退出后才能重新启动。',cfg('launch-with-backup.sh','#!/usr/bin/env bash\nset -e\ncd /srv/mc/server\n/usr/local/sbin/workshop-backup\nexec bash ./run.sh nogui'),
'进入实例设置，把日常启动命令改为下方内容。先关闭崩溃自动重启，避免备份失败后连续写盘。',code('面板 · 启动命令','bash ./launch-with-backup.sh'),
'点击启动，检查控制台先显示 Backup OK，再显示 Done。进入实例的「计划任务」，创建每日维护。先设提前 5 分钟执行游戏命令 ~say 服务器将在 5 分钟后维护~，再设每天在维护窗口执行「重启实例」。确保使用正常停止命令，等待时间大于实测保存耗时。',
'先把任务安排到几分钟后试跑，对照面板时区、最新压缩包和重启后世界。通过后改为日常时间。若所用版本只有指令任务，采用计划 stop，待人工确认停服后点击启动触发备份，或升级到支持重启任务的版本。'),
step('复制到另一台设备并验证','我有一份不依赖这台云主机的备份',
'下面示例的时间戳需要换成实际生成值。先复制到登录用户有权限的家目录，再在本机下载。保管好备份，里面有玩家数据、地址和可能的模组密钥。',
cloud(`file=world-20261214-100000.tar.gz
sudo install -m 600 -o "$(id -un)" "/srv/mc/backups/$file" "$HOME/$file"
sudo install -m 600 -o "$(id -un)" "/srv/mc/backups/$file.sha256" "$HOME/$file.sha256"`),
local('scp -i ./mc_key -P 22 ubuntu@203.0.113.10:world-20261214-100000.tar.gz .\nscp -i ./mc_key -P 22 ubuntu@203.0.113.10:world-20261214-100000.tar.gz.sha256 .'),
'在本地用第 7 章的散列命令对比校验文件第一列。保留多代副本，例如每天 7 份、每周 4 份，按磁盘容量调整。该脚本不自动删除备份。定期检查剩余空间，对已校验的旧备份执行人工轮换。'),
step('恢复演练、升级与回滚','在空目录验证过备份，清楚如何回到升级前',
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

chapter(15,'故障排查手册',12,'从玩家看到的症状定位到正确的日志和操作层，逐项验证修复结果。','记录出错时间、最近一次改动、当前路线和完整报错。先备份再改动。','neo props panelNet firewall',
step('先保留现场','我能找到首条异常和对应版本信息',
'打开[交互式故障诊断](#trouble)，或在下方对照英文错误。记录现象是否所有玩家都遇到，错误发生在启动、进服还是进入某个区块之后。优先看本次启动时最早的相关 ERROR，结合随后的 Caused by 阅读。',
cloud('sudo -u mc tail -n 120 /srv/mc/server/logs/latest.log\nsudo -u mc ls -lt /srv/mc/server/crash-reports\nsudo ss -lntp | grep ":25565 "'),
'未产生崩溃报告时可能没有 crash-reports 目录。从面板也可在文件管理读取同一实例的日志。对外求助只发相关片段，先遮蔽 IP、真实姓名、口令、密钥、会话标识和聊天。'),
...issues.map(([id,title,sym,q,yes,no,expected,n])=>step(title,expected,'**常见提示**　~'+sym+'~','**先判断**　'+q,'**是**　'+yes,'**否**　'+no,'[跟随诊断](#trouble/'+id+')　[复习第 '+n+' 章](#guide/'+n+')')));

chapter(16,'进阶方案与后续学习',10,'了解容器、域名、群组服和整合包的边界，按实际需要选择下一步。','当前服务器稳定、已有能恢复的独立备份。以下方案单独在测试环境中演练。','docker velocity geyser neo',
step('Docker 与持久化','我能区分容器生命周期与世界数据生命周期',
'容器把 Java 环境、运行脚本和依赖封装起来，方便多实例隔离。世界、配置和模组应写到明确的宿主机目录或持久化卷。只写容器内部时，重新创建容器可能丢失内容。',
'迁移先停服、备份、核对映像来源与固定标签，在副本上验证 UID、GID、卷路径、时区和内存上限。游戏端口映射按需设置。Docker 的端口发布可能改变防火墙行为，需要单独核对外部可达性。不要直接向游戏容器开放 Docker 控制接口。'),
step('域名与 SRV 记录','我知道如何把游戏地址映射到自己的域名',
'如果已有域名，在 DNS 管理中增加 A 记录，把 ~play.example.com~ 指向实际公网 IPv4。确认服务器支持 IPv6 并已配置好防火墙后再添加 AAAA。默认端口 25565 时，玩家直接填域名。',
'使用自定义端口时，Java 版可使用 SRV，例如希望玩家填 mc.example.com，可为以下名称设置目标。目标应是实际拥有地址记录的主机名。',code('DNS 管理控制台 · 示例记录','_minecraft._tcp.mc.example.com.  300  IN  SRV  0 5 25570 play.example.com.'),
'依次为优先级、权重、实际端口与目标主机。不同控制台会自动补齐域名。先用实际 IP 与端口验证，再等 DNS 缓存更新并复测。域名本身不提供流量清洗或隐藏源站的能力。'),
step('代理、群组服和跨平台','我了解模组服的跨端限制',
'群组服可由代理接收连接，再分流到大厅、生存和小游戏等独立后端。先确认代理对加载器和目标版本的支持，隔离后端网络，限制来源并使用受支持的身份转发方案。对好友小服，单实例更容易排查。',
'协议兼容工具可以翻译部分版本差异。Geyser 等项目为基岩版与 Java 版之间提供协议转换，但不能自动让手机获得 Java 专属模组的方块、配方和界面。机械动力主线仍要求兼容的 Java 客户端和模组。'),
step('换用现成整合包','我知道如何在独立目录验证一个整合包',
'从作者的项目页查找和客户端相同版本的 Server Pack。核对文件清单、Java、加载器、建议堆大小与启动脚本说明。下载后在新目录检查脚本会访问的来源和改动，勿用 root 运行未知程序。',
'先在干净目录运行包作者指定的服务端安装流程，阅读 EULA，打开白名单。用独立的客户端实例和测试世界验证，再计划迁移。没有服务端包时，优先查作者说明、平台导出清单与依赖，逐项去掉仅客户端内容。大改世界生成时建议保留旧世界独立运行。',
'最后打开[开服检查清单](#tools/checklist)，复核联机、备份、安全与费用。新版本发布后先读变更记录，在另一个副本上验证，再决定是否升级。'));
