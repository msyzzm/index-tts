# IndexTTS2 Node.js/TypeScript 客户端测试工具

这个目录包含了用于验证和测试 IndexTTS2 API 的 Node.js/TypeScript 脚本。

## 📋 前置要求

1. **启动 IndexTTS2 WebUI**
   ```bash
   # 在项目根目录运行
   cd ..
   uv run webui.py
   ```
   
   确保服务运行在 `http://127.0.0.1:7860`

2. **安装 Node.js 依赖**
   ```bash
   # 在 nodejs-client 目录运行
   npm install
   ```

## 🚀 使用方法

### 1️⃣ 验证 API 规范（推荐首先运行）

查看 Gradio 自动生成的完整 API 规范：

```bash
npm run verify-api
```

这个脚本会：
- ✅ 连接到 Gradio 服务
- ✅ 获取所有可用的 API 端点
- ✅ 显示每个端点的参数信息
- ✅ 将完整的 API 规范保存到 `gradio-api-spec.json`

**输出示例：**
```
🔍 正在连接到 Gradio 服务...
📍 URL: http://127.0.0.1:7860

✅ 成功连接到 Gradio 服务

📋 正在获取 API 规范...
============================================================
可用的 API 端点：
{
  "named_endpoints": {
    "/gen_single": {
      "parameters": [...],
      "returns": [...]
    }
  }
}
============================================================

✅ API 规范已保存到: gradio-api-spec.json
```

### 2️⃣ 使用 Gradio Client 测试（推荐）

使用官方 Gradio Client 库进行测试：

```bash
npm run test-gradio
```

这个脚本会：
- ✅ 使用 `@gradio/client` 官方库
- ✅ 自动处理文件上传
- ✅ 调用 TTS API 生成语音
- ✅ 显示返回的音频 URL

**优点：**
- 官方支持，API 格式保证正确
- 自动处理复杂的参数格式
- 类型安全

### 3️⃣ 使用原生 HTTP API 测试

使用 axios 直接调用 HTTP API：

```bash
npm run test-http
```

这个脚本会：
- ✅ 使用原生 HTTP 请求
- ✅ 展示完整的请求和响应数据
- ✅ 下载生成的音频文件

**注意：** HTTP API 的参数格式可能需要根据实际情况调整。

## 📁 文件说明

```
nodejs-client/
├── package.json              # Node.js 项目配置
├── tsconfig.json             # TypeScript 配置
├── verify-api.ts             # API 规范验证脚本
├── test-gradio-client.ts     # Gradio Client 测试脚本
├── test-http-api.ts          # HTTP API 测试脚本
├── README.md                 # 本文件
└── gradio-api-spec.json      # 自动生成的 API 规范（运行 verify-api 后）
```

## 🔧 自定义配置

### 修改测试参数

编辑 `test-gradio-client.ts` 中的 `CONFIG` 对象：

```typescript
const CONFIG = {
  // 音色参考音频路径
  promptAudioPath: "../examples/voice_01.wav",

  // 情感参考音频路径（仅在使用情感参考音频时需要）
  emoAudioPath: "../examples/emo_sad.wav",

  // 要合成的文本
  text: "你好，这是一个测试。",

  // 输出路径
  outputPath: "./output-gradio.wav",

  // 情感控制方式
  emoControlMethod: "与音色参考音频相同",  // 可选值：
                                          // "与音色参考音频相同"
                                          // "使用情感参考音频"
                                          // "使用情感向量控制"

  // 情感权重 (0.0 - 1.0)
  emoWeight: 0.65,

  // 情感向量 [喜, 怒, 哀, 惧, 厌恶, 低落, 惊喜, 平静]
  emotionVector: [0, 0, 0, 0, 0, 0, 0, 0],

  // 情感描述文本（可选）
  emoText: "",

  // 是否使用情感随机采样
  emoRandom: false,

  // 分句最大Token数
  maxTextTokensPerSegment: 120,

  // 高级参数
  advanced: {
    doSample: true,           // 是否使用采样
    topP: 0.8,                // Top-p 采样参数
    topK: 30,                 // Top-k 采样参数
    temperature: 0.8,         // 温度参数
    lengthPenalty: 0,         // 长度惩罚
    numBeams: 3,              // Beam search 数量
    repetitionPenalty: 10,    // 重复惩罚
    maxMelTokens: 1500,       // 最大 Mel tokens
  },
};
```

### 情感控制方式说明

#### 1. 与音色参考音频相同
使用音色参考音频中的情感进行合成。

```typescript
emoControlMethod: "与音色参考音频相同"
```

#### 2. 使用情感参考音频
使用单独的情感参考音频来控制情感，可以通过 `emoWeight` 调整情感强度。

```typescript
emoControlMethod: "使用情感参考音频",
emoAudioPath: "../examples/emo_sad.wav",
emoWeight: 0.8,  // 情感权重越高，情感越明显
```

#### 3. 使用情感向量控制
使用 8 维情感向量精确控制情感，每个维度范围 0.0 - 1.0：

```typescript
emoControlMethod: "使用情感向量控制",
emotionVector: [
  0.3,  // 喜
  0,    // 怒
  0,    // 哀
  0,    // 惧
  0,    // 厌恶
  0,    // 低落
  0.7,  // 惊喜
  0,    // 平静
],
```

### 修改 Gradio 服务地址

如果 WebUI 运行在不同的地址或端口，修改脚本中的 `GRADIO_URL`：

```typescript
const GRADIO_URL = "http://localhost:7860";  // 修改为实际地址
```

## 🎯 测试场景示例

代码中包含了三个测试场景示例函数，可以取消注释来运行：

### 场景 1: 基础测试
使用音色参考音频的情感进行合成。

```typescript
// 取消注释以运行
// testBasic();
```

### 场景 2: 使用情感参考音频
使用单独的情感参考音频来控制情感。

```typescript
// 取消注释以运行
// testWithEmoAudio();
```

### 场景 3: 使用情感向量控制
使用 8 维情感向量精确控制情感（例如：惊喜情感）。

```typescript
// 取消注释以运行
// testWithEmoVector();
```

## 📊 API 参数详解

根据 `gradio-api-spec.json`，`/gen_single` 端点的完整参数列表：

| 参数名 | 参数类型 | 说明 | 默认值 | 范围 |
|--------|---------|------|--------|------|
| `emo_control_method` | string | 情感控制方式 | "与音色参考音频相同" | 见上文说明 |
| `prompt` | filepath | 音色参考音频文件 | - | - |
| `text` | string | 要合成的文本 | - | - |
| `emo_ref_path` | filepath | 情感参考音频（可选） | null | - |
| `emo_weight` | float | 情感权重 | 0.65 | 0.0 - 1.0 |
| `vec1` | float | 情感向量-喜 | 0 | 0.0 - 1.0 |
| `vec2` | float | 情感向量-怒 | 0 | 0.0 - 1.0 |
| `vec3` | float | 情感向量-哀 | 0 | 0.0 - 1.0 |
| `vec4` | float | 情感向量-惧 | 0 | 0.0 - 1.0 |
| `vec5` | float | 情感向量-厌恶 | 0 | 0.0 - 1.0 |
| `vec6` | float | 情感向量-低落 | 0 | 0.0 - 1.0 |
| `vec7` | float | 情感向量-惊喜 | 0 | 0.0 - 1.0 |
| `vec8` | float | 情感向量-平静 | 0 | 0.0 - 1.0 |
| `emo_text` | string | 情感描述文本（可选） | "" | - |
| `emo_random` | boolean | 情感随机采样 | false | - |
| `max_text_tokens_per_segment` | float | 分句最大Token数 | 120 | 20 - 600 |
| `param_16` (do_sample) | boolean | 是否使用采样 | true | - |
| `param_17` (top_p) | float | Top-p 采样参数 | 0.8 | 0.0 - 1.0 |
| `param_18` (top_k) | float | Top-k 采样参数 | 30 | 0 - 100 |
| `param_19` (temperature) | float | 温度参数 | 0.8 | 0.1 - 2.0 |
| `param_20` (length_penalty) | float | 长度惩罚 | 0 | - |
| `param_21` (num_beams) | float | Beam search 数量 | 3 | 1 - 10 |
| `param_22` (repetition_penalty) | float | 重复惩罚 | 10 | - |
| `param_23` (max_mel_tokens) | float | 最大 Mel tokens | 1500 | 50 - 1815 |

## 🐛 常见问题

### 1. 连接失败

**错误：** `ECONNREFUSED` 或 `Cannot connect to Gradio`

**解决方法：**
- 确保 WebUI 已启动：`uv run webui.py`
- 检查服务是否运行在 `http://127.0.0.1:7860`
- 检查防火墙设置

### 2. 参考音频文件不存在

**错误：** `参考音频文件不存在`

**解决方法：**
- 检查 `CONFIG.promptAudioPath` 路径是否正确
- 确保路径相对于 `nodejs-client` 目录
- 使用 `../examples/voice_01.wav` 等项目自带的示例音频

### 3. API 参数错误

**错误：** API 调用失败或返回错误

**解决方法：**
1. 先运行 `npm run verify-api` 查看准确的 API 规范
2. 查看生成的 `gradio-api-spec.json` 文件
3. 根据实际 API 规范调整参数
4. 优先使用 `npm run test-gradio`（官方客户端更可靠）

### 4. 文件访问问题

**问题：** Gradio 返回的 URL 无法在浏览器中访问，显示 "File not allowed" 错误

**原因：** Gradio 的文件 URL 格式可能有问题（例如使用 `//` 而不是 `/`），导致浏览器无法正确访问。

**解决方法：**
- ✅ 测试代码已更新，会自动从本地路径复制文件
- ✅ 优先使用 `path` 字段直接复制文件，而不是通过 URL 下载
- ✅ 生成的音频会自动保存到 `CONFIG.outputPath` 指定的位置

**返回数据结构：**
```json
{
  "data": [
    {
      "__type__": "update",
      "value": {
        "path": "C:\\Users\\...\\spk_xxx.wav",  // 本地文件路径
        "url": "http://127.0.0.1:7860/...",     // Gradio URL（可能无法访问）
        "orig_name": "spk_xxx.wav"
      }
    }
  ]
}
```

测试代码会自动处理这种数据结构，提取 `path` 并复制文件。

### 5. 查看在线 API 文档

访问 Gradio 自动生成的 API 文档页面：

```
http://127.0.0.1:7860/?view=api
```

这个页面提供：
- 完整的 API 端点列表
- 每个端点的参数说明
- 可直接测试的 curl 命令示例

## 📚 下一步

验证 API 后，你可以：

1. **集成到你的 Node.js 项目**
   - 复制 `test-gradio-client.ts` 中的代码
   - 根据需求修改参数
   - 封装成可复用的函数或类

2. **创建 REST API 服务**
   - 参考前面提供的 FastAPI 方案
   - 创建独立的 Python API 服务
   - Node.js 通过 HTTP 调用

3. **优化性能**
   - 使用连接池复用 Gradio Client
   - 实现请求队列避免并发问题
   - 添加缓存机制

## 💡 提示

- ✅ 推荐使用 Gradio Client（`npm run test-gradio`）
- ✅ 生产环境建议创建独立的 FastAPI 服务
- ✅ 先运行 `verify-api` 了解准确的 API 格式
- ✅ 查看 `gradio-api-spec.json` 获取详细参数信息

## 📞 需要帮助？

如果遇到问题：
1. 查看 `gradio-api-spec.json` 中的 API 规范
2. 访问 `http://127.0.0.1:7860/?view=api` 查看在线文档
3. 检查 WebUI 控制台的错误信息
4. 使用浏览器开发者工具查看网络请求

