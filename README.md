# MikuSilicon · JSON 数据镜像

[在线浏览](https://mikusilicon.mirena125194847.chatgpt.site) · [v2.4.0 数据说明](https://github.com/miku-qaq/MikuSilicon/blob/v2.4.0/docs/api.md) · [公开版本与离线包](https://github.com/miku-qaq/MikuSilicon/releases/tag/v2.4.0) · [源码](https://github.com/miku-qaq/MikuSilicon/tree/08baae8ebfbc51e51b987af8b0d860fdab6963a8)

此分支同步网站的 143 个 JSON 文件。当前快照来自 MikuSilicon v2.4.0，API 契约为 v1。查看[数据清单](https://raw.githubusercontent.com/miku-qaq/MikuSilicon/data/api/v1/index.json)，或直接读取 [B200 详情](https://raw.githubusercontent.com/miku-qaq/MikuSilicon/data/api/v1/devices/b200.json)。清单中的路径均相对于分支根目录。研究复现时可以把示例中的分支名替换为这个数据分支的提交 SHA，锁定本次快照。

```python
from hashlib import sha256
from json import loads
from urllib.request import urlopen

root = 'https://raw.githubusercontent.com/miku-qaq/MikuSilicon/data'
def read(path):
    with urlopen(root + path, timeout=30) as response:
        return response.read()

index = loads(read('/api/v1/index.json'))
spec = index['endpoints']['devices']
data = read(spec['url'])
assert sha256(data).hexdigest() == spec['sha256']
print(index['dataVersion'], len(loads(data)['items']))
```

可在 [编译目标](api/v1/targets.json)、[矩阵范围](api/v1/matrix.json) 和 [有序输入](api/v1/pairs.json) 中查具体证据。原生判定范围、输入方向及分组方式见[查询示例](https://github.com/miku-qaq/MikuSilicon/blob/v2.4.0/docs/native-matrix.md)。

硬件没有披露的字段请保留未知。实测记录按整机工作负载保留，单卡理论峰值只按相同计算口径比较。MLPerf 数据来源、筛选方法和 Metal 样本条件见[实测说明](https://github.com/miku-qaq/MikuSilicon/blob/v2.4.0/docs/benchmarks.md)。引用时保留原始来源、版本及设备条件。

维护时在对应源码版本执行 `npm ci` 和 `npm run build`。确认 `npm run check:api` 通过，再将生成的 `dist/api` 全量同步到此分支的 `api` 目录并更新版本说明。避免将缓存、个人实验或本机配置提交到此分支。
