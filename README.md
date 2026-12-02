# 分站电表换版期间的量纲接续与设备回滚

分站电表项目的测点清单、网关能力和两种量程的试采原始记录。 设备、标识和数值均为本地联调用的合成资料。

## 环境与联调

需要 Node.js 22.23.4 至 24.x 及自带的 npm，仅使用 Node.js 标准库。运行 `npm ci --offline --ignore-scripts --no-audit --no-fund` 准备环境，运行 `npm test` 核对资料的关联、时序和本机设备传输。

`tools/device-link.mjs` 提供一个可独立启动和退出的设备连接。它接受一个本机监听端口作为唯一参数，从标准输入发送 UTF-8 数据，接收到的数据写到标准输出。联调帧每行一个 JSON 对象，设备 ID、时间或代次由各类观测记录带入。同一设备换次连接后可用新的进程送报文。设备连接只面向回环地址。

## 资料

`fixtures/meters.json`、`fixtures/pilot.json`、`fixtures/branch-editor.json`。

intA 为按最近整安培取整的样本。saturation 表示设备处在量程顶，顶值本身不能区分刚达到量程与明显超量程。segments 的 minRaw 和 maxRaw 经 scaleDenominator 换算为安培区间，calibration 是样本采用的校准。stored 是网关接收记录，applied 是设备带启动次代和起始样本号的采用证据。事件用机房相对秒记录，按 arrives 排列。配置里的 clearBandA 是测点允许使用的回差设定范围。

branch-editor.json 的 edge 是接线有效区间及各表沿支路的符号，offsetA 是仪表校准记录的偏移范围。出现接线更正时，interpolatedRange 表示交换发生的参考时钟范围。clients 中 seq 的编号仅在发送方进程内有意义。 samples 的 coverage 是原始记录有效的站钟参考区间，at 是采样锚点，coverage 边界仍受该站的时钟误差约束。
