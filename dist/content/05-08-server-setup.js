const nf='neoforge-21.1.262-installer.jar', origin='https://maven.neoforged.net/releases/net/neoforged/neoforge/21.1.262/';
const launch='bash ./run.sh nogui';

chapter(5,'云服务器初始化',15,'用自己的电脑安全登录云主机，准备好专用用户、传输方式和网络边界。','Ubuntu 24.04 新实例、能使用 sudo 的登录账号和云平台的网页救援终端。已有业务的主机先备份并核对现有规则。','ssh firewall panelNet',
step('生成并绑定 SSH 密钥','公钥已绑定，私钥已妥善保存',
'在 Mac 的终端或 Windows PowerShell 运行下方命令。输入一个本机密钥口令并在提示时再输一次。输入密码时屏幕不显示字符是正常的。若同名文件已有内容，拒绝覆盖并换文件名。已有云平台下载的私钥可直接看下一节。',
local('ssh-keygen -t ed25519 -f ./mc_key -C mc-admin'),
'这会在当前目录生成 ~mc_key~ 私钥和 ~mc_key.pub~ 公钥。用文本编辑器打开后者，把以 ~ssh-ed25519~ 开头的整行公钥粘到云控制台「SSH 密钥」中。新建实例时选择这把密钥。现有主机按平台说明绑定，重启前先安排停机。',
tip('将私钥保存在自己用户目录下的专用文件夹，终端切换到该文件夹再操作。Mac 上执行 chmod 600 ./mc_key。Windows 如提示权限过宽，在文件的安全属性里关闭继承，只给当前用户读取权限。切勿上传私钥。',true)),
step('验证主机身份并登录','登录后能看到 Ubuntu 24.04 的系统信息',
'示例把用户名写成 ~ubuntu~、地址写成 ~203.0.113.10~、端口写成 ~22~。请一起换成云控制台的值。先从平台提供的可信网页终端查看主机的 Ed25519 指纹。',
code('云平台 · 实例网页终端','ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub'),
local('ssh -i ./mc_key -p 22 ubuntu@203.0.113.10'),
'首次连接时比对相同算法的 SHA256 指纹，吻合再确认。登录成功后提示符会显示远端用户名和主机名。以后看到主机密钥变更，先在平台核对实例是否重装或 IP 是否变更。',
cloud('whoami\ncat /etc/os-release\nuname -m\nfree -h\ndf -h /'),
'期待看到版本号 24.04、架构 x86_64 和购买的内存、磁盘容量。Permission denied 先查用户名、密钥和绑定状态；超时则检查公网地址和 SSH 来源限制。',
table('命令|用途','~pwd~ 与 ~ls -lah~|查看当前位置与隐藏文件','~cd /srv/mc/server~|切换到游戏目录，创建后才能进入','~nano 文件名~|编辑文本。Ctrl+O、回车保存，Ctrl+X 退出','~tail -n 60 文件名~|读取末尾 60 行','~exit~|退出当前 SSH 会话')),
step('创建独立的运行账户','mc 没有管理员权限，能写入游戏目录',
'云端的登录用户负责维护。另建一个不能直接登录、没有 sudo 权限的 ~mc~ 用户来运行游戏。以下步骤按新服务器设计，已存在同名用户或目录时先核对用途。系统更新如提示重启，重启后重新连接。',
cloud('sudo apt update\nsudo apt upgrade\nsudo apt install curl ca-certificates nano unzip ufw\nsudo adduser --system --group --home /srv/mc mc\nsudo chmod 755 /srv/mc\nsudo install -d -m 750 -o mc -g mc /srv/mc/server\nsudo -u mc test -w /srv/mc/server && echo OK'),
'最后一行应该显示 OK。目录的所有者是 mc。普通登录账号需要用 ~sudo -u mc~ 管理游戏文件，避免创建只有 root 才能修改的配置。下文以 Ubuntu 默认 Bash 为示例，各代码块按顺序执行。'),
step('准备文件传输|cmd','我能把一个文件传到云端登录用户的家目录',
'从自己电脑另开一个终端，回到存放密钥的目录。下面用公钥做传输测试。scp 的端口参数是大写 P，末尾的冒号表示远端家目录。',
local('scp -i ./mc_key -P 22 ./mc_key.pub ubuntu@203.0.113.10:'),
cloud('ls -l "$HOME/mc_key.pub"'),
'看到文件名就说明上传成功。后续模组也先传到这里，再用 install 以 mc 身份写入游戏目录。'),
step('分清面板和游戏目录|panel','我知道设置实例时要指定的目录',
'面板和节点都装在云主机上。Web 负责登录和授权，节点负责上传文件、读取控制台及运行游戏。第 7 章会通过 SSH 隧道在本地打开面板。',fig('panel'),
'新建实例时将**工作目录**指定为 ~/srv/mc/server~。面板的「文件管理」应从这个目录打开，游戏文件不要上传到面板程序目录。'),
step('设置两层防火墙','第二个 SSH 会话可成功登录，管理端口没有对全网开放',
'在云平台「安全组」或「防火墙」里只让管理电脑的公网 IP 访问实际 SSH 端口。检查 IPv4 与 IPv6，清除新机器上宽泛的入站授权。保留出站 DNS、HTTPS 等正常访问。主机里的 UFW 是另一层保护。',
'先确认云平台救援终端可用，检查现有防火墙规则不会把 SSH 暴露给其他来源。下例的 ~198.51.100.24~ 要换成你的**管理电脑公网 IPv4**，SSH 非 22 端口也要改。先添加允许规则，再启用 UFW。不要在未确认地址时照抄。',
cloud('sudo ufw status verbose\nsudo ufw default deny incoming\nsudo ufw default allow outgoing\nsudo ufw allow proto tcp from 198.51.100.24 to any port 22\nsudo ufw status numbered'),
'激活前复核规则。尚未启用时可用 ~sudo ufw show added~ 查看待应用规则。保持现有连接和网页终端打开。',
cloud('sudo ufw enable\nsudo ufw status verbose'),
tip('从第二个本地窗口重新 SSH 登录，成功后再关旧窗口。家宽 IP 改变时，通过云控制台和救援终端更新两层规则。现在先不放行游戏、面板或 RCON 端口。',true)));

chapter(6,'安装 Java 运行环境',8,'确认服务端真正使用的是 Java 21，再根据整机内存分配堆空间。','完成云主机登录与账户初始化。客户端启动器自带的 Java 不会自动安装到云端。','java j25 neo',
step('按游戏版本选择 Java','我已经确认本例需要 64 位 Java 21',
table('Java 版游戏版本|常用 Java 大版本','1.16.5 及较老版本|8，旧整合包先核对作者说明','1.17 至 1.17.1|16','1.18 至 1.20.4|17','1.20.5 至 1.21.11|21','26.1 系列|25'),
'这里列的是常用基线，第三方加载器与整合包可能另有要求。用[Java 版本查询](#tools/java)核对。服务端只需要运行 Java 程序，headless 版本省掉了桌面依赖。'),
step('安装、验证和切换','管理员和 mc 用户运行 java -version 都得到 21',
cloud('sudo apt update\nsudo apt install openjdk-21-jre-headless\njava -version\nsudo -u mc java -version\nreadlink -f /usr/bin/java'),
'查看形如 ~openjdk version "21.0.x"~ 和 ~64-Bit Server VM~ 的输出。若系统有多个版本，用下面的交互菜单选 21，再次检查。',
cloud('sudo update-alternatives --config java'),
tip('切换系统默认值会影响同机其他 Java 服务。本教程使用专用主机。多实例时可在实例的启动脚本中设置独立 PATH，再用同一环境下的 java -version 确认。遇到 UnsupportedClassVersionError 先核对实际启动命令。')),
step('为 JVM 留出余量','我已确定初始堆与最大堆的数值',
'~Xms~ 是启动时的初始堆，~Xmx~ 是 Java 堆的上限。内存还要容纳操作系统、线程栈、元空间和磁盘缓存。8 GiB 云主机可先选 2 GiB 初始堆和 4 GiB 最大堆，结合第 13 章的观测再调整。',
'NeoForge 安装后才会生成 ~user_jvm_args.txt~。下一章在这个文件里设置堆大小。启动命令中不要再重复配置。可先用[启动参数生成器](#tools/start)保存建议值。'));
const jvmSample='-Xms2G\n-Xmx4G';
const adminList='whitelist on\nwhitelist add YourName\nwhitelist list';
const unit=`[Unit]
Description=Workshop Minecraft NeoForge
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=mc
Group=mc
WorkingDirectory=/srv/mc/server
ExecStart=/usr/bin/bash ./run.sh nogui
Restart=on-failure
RestartSec=20
TimeoutStopSec=180
SuccessExitStatus=143
NoNewPrivileges=true
UMask=0027

[Install]
WantedBy=multi-user.target`;

chapter(7,'正式搭建服务器',25,'启动一个只带 NeoForge 的空白世界。选定一条路线，完成首次开服、白名单和后台托管。','已装好 Java 21，游戏目录为 /srv/mc/server，游戏端口仍然关闭。示例内存参数按 8 GiB 主机给出。','neo loader eula panel panelNet panelConf panelService system',
step('下载并校验安装器|cmd','安装器 SHA-256 校验显示 OK，目录里有 run.sh',
'从[NeoForge 官方仓库]('+origin+')选择 **installer.jar**，不要下载 universal 或 sources。下方脚本以 mc 身份下载并校验指定版本，校验失败时会中止安装。',
cloud(`sudo -u mc bash -e <<'INSTALL'
cd /srv/mc/server
url=${origin}${nf}
curl -fL "$url" -o installer.jar
curl -fL "$url.sha256" -o installer.sha256
printf '%s  installer.jar\\n' "$(awk '{print $1}' installer.sha256)" | sha256sum -c -
java -jar installer.jar --installServer
ls run.sh user_jvm_args.txt libraries
INSTALL`),
'安装器需要联网下载游戏与依赖库。缺文件时先看安装日志和出站 HTTPS，确认磁盘空间，恢复网络后重新执行。不要把 installer.jar 当作游戏反复启动。'),
step('第一次启动与许可协议|cmd','我已自行阅读协议并确认是否同意',
'用 nano 编辑 JVM 参数。找到已有的有效 Xms、Xmx 行并改写，或在文件末尾添加下方两行。以 # 开头的行是注释。保存后在游戏目录启动。',
cloud('sudo -u mc nano /srv/mc/server/user_jvm_args.txt'),cfg('user_jvm_args.txt',jvmSample),cloud('sudo -u mc bash -c "cd /srv/mc/server && bash ./run.sh nogui"'),
'首次看到 EULA 提示并退出属于预期。打开 [Minecraft EULA](https://www.minecraft.net/zh-hans/eula) 阅读条款。只有同意才把 ~eula=false~ 手动改成 ~eula=true~ 并保存。如果不同意，在此停止。',
cloud('sudo -u mc nano /srv/mc/server/eula.txt')),
step('第二次启动与控制台|cmd','能看到 Done，白名单有我的游戏 ID，已正常停服',
'打开位于同一目录的 server.properties，保留其他字段，只修改下面这些键。若文件尚未生成，可先填入这些行，启动时会补齐其余默认项。保持云端游戏端口关闭。',
cloud('sudo -u mc nano /srv/mc/server/server.properties'),cfg('server.properties',defaultAccessSettings),
cloud('sudo -u mc bash -c "cd /srv/mc/server && bash ./run.sh nogui"'),
'耐心等世界生成并出现 ~Done~。此时窗口里输入的是游戏控制台指令。把 YourName 换成自己真实的 Java 玩家名，每条单独执行。',
con(adminList),'核对 whitelist list 后，输入 stop 并等待日志出现保存区块、进程退出，再进行下一步。',con('stop')),
step('交给 systemd 后台运行|cmd','服务已启用，断开 SSH 后仍能运行',
'确认刚才的前台进程已经退出。新建下方服务文件，完整粘贴内容并保存。工作目录必须包含 run.sh，User 必须能写入存档。',
cloud('sudo nano /etc/systemd/system/mc.service'),cfg('/etc/systemd/system/mc.service',unit),
cloud('sudo systemctl daemon-reload\nsudo systemctl enable --now mc.service\nsudo systemctl status mc.service --no-pager\nsudo journalctl -u mc.service -n 60 -f'),
'服务状态为 active 后继续等游戏日志的 Done。按 Ctrl+C 只会退出日志跟踪。以后用 ~sudo systemctl stop mc~ 正常停服。后台日志窗口无法输入游戏命令，第 12 章介绍管理方式。',
tip('若出现反复重启，先执行 sudo systemctl stop mc，再查看 journalctl。检查路径、Java 版本、EULA 和是否已有另一个进程占用端口。不要同时点击面板启动。',true)),
step('安装面板和守护进程|panel','两项服务正在运行，未向公网放行面板端口',
'首次配置仍需 SSH。先确认云端规则和 UFW 均未开放 23333 和 24444。以下选用官方 Linux 安装脚本，先下载再查看，确保来源和内容可信。脚本需要管理员权限，只在专用实例上执行。按 q 退出 less。',
cloud('cd "$HOME"\ncurl -fL https://script.mcsmanager.com/setup_cn.sh -o setup-mcsm.sh\nless setup-mcsm.sh'),
'与[项目文档](https://docs.mcsmanager.com/zh_cn/)比对，检查脚本准备安装的目录、下载来源与系统服务。若不确定脚本内容，请使用官方手动安装方法，避免执行未经检查的脚本。',
cloud('sudo bash "$HOME/setup-mcsm.sh"\nsudo systemctl cat mcsm-daemon mcsm-web\nsudo systemctl status mcsm-daemon mcsm-web --no-pager'),
'下文假设安装在 /opt/mcsmanager，节点与 Web 目录分别为 daemon、web。以实际服务的 WorkingDirectory 为准。启动后检查防火墙规则，安装过程若新增了公网管理端口规则，立即撤销。'),
step('限制权限和监听地址|panel','两个管理端口只监听本机，游戏以普通用户运行',
'在新装、未创建实例的面板上先停止两项服务。检查以下路径与上一步一致再操作。让节点使用独立游戏账号，网页服务另用无 sudo 权限的 mcweb 账号。已有同名账户时先核对。',
cloud('sudo systemctl stop mcsm-web mcsm-daemon\nsudo adduser --system --group --home /srv/mcweb mcweb\nsudo chown -R mc:mc /opt/mcsmanager/daemon\nsudo chown -R mcweb:mcweb /opt/mcsmanager/web\nsudo systemctl edit mcsm-daemon'),
'在编辑区域最上方粘贴这三行并保存。然后再编辑 Web 服务，注意用户不同。',cfg('mcsm-daemon 的 systemd 覆盖配置','[Service]\nUser=mc\nGroup=mc'),
cloud('sudo systemctl edit mcsm-web'),cfg('mcsm-web 的 systemd 覆盖配置','[Service]\nUser=mcweb\nGroup=mcweb'),
'编辑节点 global.json 将 ~"ip"~ 设为 ~"127.0.0.1"~，Web 的 config.json 将 ~"httpIp"~ 设为 ~"127.0.0.1"~。保留原有其他字段、密钥和逗号。若文件还没有生成，先在关闭公网入口的情况下启动两项服务一次，再停止后修改。',
cloud('sudo nano /opt/mcsmanager/daemon/data/Config/global.json\nsudo nano /opt/mcsmanager/web/data/SystemConfig/config.json\nsudo systemctl daemon-reload\nsudo systemctl enable --now mcsm-daemon\nsudo systemctl enable --now mcsm-web\nsudo ss -lntp | grep -E "23333|24444"'),
'期望两个地址均为 127.0.0.1。未启动时用 ~sudo journalctl -u mcsm-web -u mcsm-daemon -n 60~ 排查 JSON 语法或目录权限。不要改成 777 或用 root 跑游戏。'),
step('建立隧道与初始化面板|panel','我能通过本地地址登录并查看在线节点',
fig('panel'),'在自己电脑的新终端中运行。和 SSH 登录一样替换密钥、端口、用户名和主机地址。命令会一直等待，保持窗口打开。',
local('ssh -i ./mc_key -p 22 -N -o ExitOnForwardFailure=yes -L 127.0.0.1:23333:127.0.0.1:23333 -L 127.0.0.1:24444:127.0.0.1:24444 ubuntu@203.0.113.10'),
'在这台电脑的浏览器打开 ~http://127.0.0.1:23333~。创建独立管理员账号和长随机密码，不与游戏玩家共用。进入「节点管理」，通常会自动连接本地节点。没有时新建节点，地址填 ~127.0.0.1~、端口 24444，密钥来自节点 global.json 的 key 字段。仅在本地面板中填写。',
tip('网页能打开却看不到日志或传不了文件时，检查第二条 24444 转发与节点的访问地址。关闭隧道后网页会断开，云端游戏可以继续运行。')),
step('创建实例并安装 NeoForge|panel','实例目录出现 run.sh、libraries 与 user_jvm_args.txt',
'进入「应用实例」新建 Minecraft Java 实例，选择本地节点和自定义部署。界面措辞随版本略有差异。取名 Create，工作目录填 ~/srv/mc/server~，暂时关闭自动重启和开机自启，停止指令填 ~stop~。保存后用文件管理上传安装器。',
'在[官方发布目录]('+origin+')下载 ~'+nf+'~ 和同名 .sha256，核对散列后把 jar 重命名为 ~installer.jar~。Mac 用 shasum，Windows 用 Get-FileHash，在下载目录执行下列对应的一条。',
code('本地电脑 · macOS','shasum -a 256 '+nf),code('本地电脑 · Windows PowerShell','Get-FileHash .\\'+nf+' -Algorithm SHA256'),
'把安装器放在实例根目录，将第一次启动命令设为下面这行，点击开启。安装结束后进程会自行退出。核对文件再更换启动命令。',
code('面板 · 首次安装命令','java -jar installer.jar --installServer'),
'打开文件管理，编辑 user_jvm_args.txt 里的 Xms 和 Xmx，避免重复。进入实例设置，把启动命令永久改为运行脚本。',
cfg('user_jvm_args.txt',jvmSample),code('面板 · 日常启动命令',launch),fig('panelMap')),
step('许可、白名单与正式启动|panel','实例显示 Done，已验证控制台、白名单和正常停服',
'点击开启，首次运行提示 EULA 后退出。阅读 [Minecraft EULA](https://www.minecraft.net/zh-hans/eula)，同意才在面板文件管理中编辑 eula.txt，把 ~eula=false~ 改为 ~eula=true~。不同意则停止操作。',
'在 server.properties 中修改下列设置，其他字段保留。如果尚无该文件，可以在根目录新建。',cfg('server.properties',defaultAccessSettings),
'再次开启实例。控制台看到 Done 后，把 YourName 换成自己的玩家名逐行执行。',con(adminList),
'输入 stop 后等进程完全退出。再次点击开启，确认存档正常加载。启用实例的开机自启，检查节点与 Web 服务也均已启用。后台由面板负责，无需创建独立 mc.service。',con('stop'),
tip('面板的强制终止可能导致存档不完整。优先通过控制台 stop 或设置好停止指令的正常关闭按钮。',true)),
step('识别目录和启动成功标志','我能区分游戏文件、配置与存档，知道去哪里找错误',
fig('files'),'根目录还应有 ~server.properties~、~eula.txt~、~run.sh~、~user_jvm_args.txt~ 与 ~logs/latest.log~。第一次生成世界可能较慢。进程存在只说明 Java 已启动，日志出现 Done 且没有随后的崩溃，才进入下一章。',
'如果看不到这些文件，检查工作目录与权限。先解决加载器层面的错误，再添加其他模组。遇到阻碍可以打开[故障诊断](#trouble)。'));

chapter(8,'安装机械动力模组',15,'在客户端与云端加入同一份 Create，验证机械方块能加载、能保存、能同步。','纯 NeoForge 已经启动成功，云端端口仍保持关闭。已有存档先按第 14 章做完整备份。','create client loader neo mods',
step('下载并核对双端清单','我有正确的加载器安装器和 Create 主文件',
fig('versions'),'在电脑访问[Create 的固定版本页](https://modrinth.com/mod/create/version/6.0.10%2Bmc1.21.1)，核对 Release、游戏版本 1.21.1、平台 NeoForge、运行端 Client and server。下载主 jar。将文件放到专用文件夹，开启显示扩展名，确认没有重复的 .jar 后缀。',
'再从 [NeoForge 仓库]('+origin+')下载 ~'+nf+'~。这个文件用于安装加载器，不要放入 mods 目录。机械动力 6 系列发行包自带部分库，不按旧教程重复加 Flywheel。以当前文件的依赖列表及启动日志为准，区分 Required 与 Optional。',
tip('模组能以游戏进程权限执行代码。只从作者可信发布页下载，保留来源、文件名和 SHA-256，拒绝需要关闭系统安全功能的安装包。',true)),
step('每位玩家安装客户端','我在独立的游戏目录中看到 NeoForge 和 Create',
'先运行一次原版 1.21.1 再退出，关闭启动器。确认本机能运行 Java 21。缺少可用 Java 时从 [Adoptium](https://adoptium.net/temurin/releases/?version=21) 按操作系统和 CPU 架构选择 21。Apple 芯片 Mac 用 aarch64，常见 Windows 电脑用 x64。',
'在安装器所在目录运行下面两行。选择 Install client，保留正确的启动器目录，等待安装成功。',
local('java -version\njava -jar '+nf),
'再打开官方启动器，在「安装配置」中新建一个名为 Create 的配置。版本选 NeoForge 21.1.262，游戏目录指定一个新的、可写的独立文件夹。启动一次，确认主菜单显示 NeoForge 后退出。',
'进入你指定的游戏目录，将刚才下载的 Create 文件放进 ~mods/~。不要解压 jar。再次启动，在模组列表搜索 Create，确认版本 6.0.10。让每位朋友照同样步骤安装。'),
step('停服并上传模组|cmd','服务器 mods 目录只有预期版本，日志显示加载完成',
'在本地密钥所在目录放一份刚下载的 jar 副本，为方便传输，把副本命名为 ~create-6.0.10.jar~。上传至登录用户的家目录。',local('scp -i ./mc_key -P 22 ./create-6.0.10.jar ubuntu@203.0.113.10:'),
'在云端停止服务，先检查是否存在其他 Create 主版本。若是升级，把旧版本移到备份目录并保存完整旧实例。',cloud('sudo systemctl stop mc\nsudo -u mc ls -lah /srv/mc/server/mods'),
cloud('sudo install -o mc -g mc -m 640 "$HOME/create-6.0.10.jar" /srv/mc/server/mods/\nsudo -u mc sha256sum /srv/mc/server/mods/create-6.0.10.jar\nsudo systemctl start mc\nsudo journalctl -u mc -n 80 -f'),
'比对客户端与服务器散列值。日志出现 Done 后按 Ctrl+C 离开查看。需要看加载细节时，用 ~sudo -u mc less /srv/mc/server/logs/latest.log~ 搜索 create。'),
step('停服并上传模组|panel','我已上传到实例根目录的 mods，重新启动正常',
'进入 Create 实例，控制台输入 stop，等状态变为已停止。打开文件管理确认同级有 run.sh。进入 mods，首次未生成时新建这个全小写文件夹。',
'点击上传，选中下载的 Create 主 jar。确认文件大小与本地一致，没有旧的主版本。回到控制台开启实例，搜索 create，等待 Done。上传卡住时回到[隧道设置](#guide/7/7)检查节点。',
'若报 File not found，查工作目录；提示 Missing dependencies 时，按日志里明确的 mod ID 和版本范围补齐依赖。不要把客户端目录整体覆盖到服务器。'),
step('做一个可见的机械测试','我已完成单机试验，并记下要在联机后复测的项目',
'用客户端创建一个单独的创造模式测试世界。在创造物品栏搜索「手摇曲柄」「传动杆」和「齿轮」。放置传动杆，轴的一端贴曲柄，另一端按同轴方向装齿轮。按住使用键转动曲柄，观察齿轮。',fig('blocks'),
'先在单机验证自己的客户端。第 11 章开通联机后，与朋友在服务器生存模式中按游戏内配方制作，或另建测试世界。两人同时看见转动，退出重进后机器仍在，才算通过联机检查。不要在正式世界里随意切创造模式。',
'若找不到物品，先看游戏是否启动了正确的实例。若能进单机但服务器提示注册表不匹配，检查两端主模组和依赖的文件版本。'));
