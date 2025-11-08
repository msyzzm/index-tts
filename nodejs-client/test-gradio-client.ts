/**
 * 使用 Gradio Client 测试 IndexTTS2
 *
 * 使用方法：
 * 1. 先启动 WebUI: uv run webui.py
 * 2. 运行此脚本: npm run test-gradio
 */

import { Client, handle_file } from "@gradio/client";
import * as fs from "fs";
import * as path from "path";

const GRADIO_URL = "http://127.0.0.1:7860";

// 情感控制方式枚举
type EmoControlMethod = "与音色参考音频相同" | "使用情感参考音频" | "使用情感向量控制";

// 配置参数
const CONFIG = {
  // 参考音频路径（相对于项目根目录）
  promptAudioPath: "../examples/voice_01.wav",

  // 情感参考音频路径（可选，仅在使用情感参考音频时需要）
  emoAudioPath: "../examples/emo_sad.wav",

  // 要合成的文本
  text: "你好，这是一个测试。Hello, this is a test!",

  // 输出路径
  outputPath: "./output-gradio.wav",

  // 情感控制方式
  emoControlMethod: "与音色参考音频相同" as EmoControlMethod,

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
    doSample: true,
    topP: 0.8,
    topK: 30,
    temperature: 0.8,
    lengthPenalty: 0,
    numBeams: 3,
    repetitionPenalty: 10,
    maxMelTokens: 1500,
  },
};

async function testGradioClient() {
  console.log("🚀 开始测试 IndexTTS2 Gradio Client...\n");
  console.log("=" .repeat(60));
  console.log("配置信息：");
  console.log("=" .repeat(60));
  console.log("  - Gradio URL:", GRADIO_URL);
  console.log("  - 参考音频:", CONFIG.promptAudioPath);
  console.log("  - 情感控制方式:", CONFIG.emoControlMethod);
  console.log("  - 合成文本:", CONFIG.text);
  console.log("  - 输出路径:", CONFIG.outputPath);
  console.log("=" .repeat(60));
  console.log("");

  try {
    // 1. 连接到 Gradio 应用
    console.log("📡 正在连接到 Gradio 服务...");
    const app = await Client.connect(GRADIO_URL);
    console.log("✅ 连接成功\n");

    // 2. 检查参考音频文件是否存在
    const promptAudioPath = path.resolve(__dirname, CONFIG.promptAudioPath);
    if (!fs.existsSync(promptAudioPath)) {
      throw new Error(`参考音频文件不存在: ${promptAudioPath}`);
    }
    console.log("✅ 音色参考音频文件存在:", promptAudioPath);

    // 3. 检查情感参考音频（如果需要）
    let emoRefAudio = null;
    if (CONFIG.emoControlMethod === "使用情感参考音频") {
      const emoAudioPath = path.resolve(__dirname, CONFIG.emoAudioPath);
      if (!fs.existsSync(emoAudioPath)) {
        throw new Error(`情感参考音频文件不存在: ${emoAudioPath}`);
      }
      console.log("✅ 情感参考音频文件存在:", emoAudioPath);
      emoRefAudio = handle_file(emoAudioPath);
    }
    console.log("");

    // 4. 调用 TTS API
    console.log("🎙️  正在生成语音...");
    console.log("⏳ 这可能需要一些时间，请耐心等待...\n");

    // 根据 API 规范构建参数
    const result = await app.predict("/gen_single", {
      emo_control_method: CONFIG.emoControlMethod,
      prompt: handle_file(promptAudioPath),
      text: CONFIG.text,
      emo_ref_path: emoRefAudio,
      emo_weight: CONFIG.emoWeight,
      vec1: CONFIG.emotionVector[0],
      vec2: CONFIG.emotionVector[1],
      vec3: CONFIG.emotionVector[2],
      vec4: CONFIG.emotionVector[3],
      vec5: CONFIG.emotionVector[4],
      vec6: CONFIG.emotionVector[5],
      vec7: CONFIG.emotionVector[6],
      vec8: CONFIG.emotionVector[7],
      emo_text: CONFIG.emoText,
      emo_random: CONFIG.emoRandom,
      max_text_tokens_per_segment: CONFIG.maxTextTokensPerSegment,
      param_16: CONFIG.advanced.doSample,
      param_17: CONFIG.advanced.topP,
      param_18: CONFIG.advanced.topK,
      param_19: CONFIG.advanced.temperature,
      param_20: CONFIG.advanced.lengthPenalty,
      param_21: CONFIG.advanced.numBeams,
      param_22: CONFIG.advanced.repetitionPenalty,
      param_23: CONFIG.advanced.maxMelTokens,
    });

    console.log("✅ 语音生成成功！\n");

    // 5. 处理结果
    console.log("=" .repeat(60));
    console.log("📦 返回结果：");
    console.log("=" .repeat(60));
    console.log(JSON.stringify(result, null, 2));
    console.log("=" .repeat(60));
    console.log("");

    // 6. 保存音频文件
    if (result && result.data) {
      const audioData = result.data as any;

      // 处理返回的数据
      // Gradio 可能返回数组，取第一个元素
      let fileData = audioData;
      if (Array.isArray(audioData) && audioData.length > 0) {
        fileData = audioData[0];
        // 如果是 update 对象，提取 value
        if (fileData.__type__ === "update" && fileData.value) {
          fileData = fileData.value;
        }
      }

      console.log("📦 文件数据:", JSON.stringify(fileData, null, 2));

      // 优先使用本地路径直接复制文件
      if (fileData && fileData.path) {
        const sourcePath = fileData.path;
        console.log("\n� 源文件路径:", sourcePath);

        // 检查源文件是否存在
        if (fs.existsSync(sourcePath)) {
          try {
            const outputPath = path.resolve(__dirname, CONFIG.outputPath);
            fs.copyFileSync(sourcePath, outputPath);
            console.log("✅ 音频已复制到:", outputPath);
            console.log("💡 你可以直接播放这个文件");
          } catch (copyError: any) {
            console.error("❌ 复制文件失败:", copyError.message);
          }
        } else {
          console.log("⚠️  源文件不存在，尝试通过 URL 下载...");

          // 尝试通过 URL 下载
          if (fileData.url) {
            try {
              console.log("🔗 尝试下载 URL:", fileData.url);
              const response = await fetch(fileData.url);
              if (response.ok) {
                const buffer = await response.arrayBuffer();
                const outputPath = path.resolve(__dirname, CONFIG.outputPath);
                fs.writeFileSync(outputPath, Buffer.from(buffer));
                console.log("✅ 音频已下载到:", outputPath);
              } else {
                console.log("❌ 下载失败，HTTP 状态:", response.status);
                console.log("💡 Gradio 的文件 URL 可能有访问限制");
              }
            } catch (downloadError: any) {
              console.error("❌ 下载失败:", downloadError.message);
            }
          }
        }
      } else if (fileData && fileData.url) {
        console.log("🔗 音频 URL:", fileData.url);
        console.log("💡 尝试通过 URL 下载...");

        try {
          const response = await fetch(fileData.url);
          if (response.ok) {
            const buffer = await response.arrayBuffer();
            const outputPath = path.resolve(__dirname, CONFIG.outputPath);
            fs.writeFileSync(outputPath, Buffer.from(buffer));
            console.log("✅ 音频已下载到:", outputPath);
          } else {
            console.log("❌ 下载失败，HTTP 状态:", response.status);
          }
        } catch (downloadError: any) {
          console.error("❌ 下载失败:", downloadError.message);
        }
      }

      console.log("\n" + "=" .repeat(60));
      console.log("✅ 测试完成！");
      console.log("=" .repeat(60));
    } else {
      console.log("⚠️  未找到音频数据");
    }

  } catch (error: any) {
    console.error("\n" + "=" .repeat(60));
    console.error("❌ 错误：", error.message);
    console.error("=" .repeat(60));

    if (error.message.includes("ECONNREFUSED")) {
      console.log("\n💡 请确保 WebUI 已启动:");
      console.log("   uv run webui.py");
    } else if (error.message.includes("not found")) {
      console.log("\n💡 API 端点可能不正确，请先运行:");
      console.log("   npm run verify-api");
    }

    console.log("\n完整错误信息：");
    console.error(error);
    process.exit(1);
  }
}

// ============================================================================
// 测试场景示例
// ============================================================================

/**
 * 场景 1: 基础测试 - 使用音色参考音频的情感
 */
async function testBasic() {
  console.log("\n📝 场景 1: 基础测试 - 使用音色参考音频的情感\n");

  const app = await Client.connect(GRADIO_URL);
  const result = await app.predict("/gen_single", {
    emo_control_method: "与音色参考音频相同",
    prompt: handle_file(path.resolve(__dirname, "../examples/voice_01.wav")),
    text: "你好，这是一个基础测试。",
    emo_ref_path: null,
    emo_weight: 0.65,
    vec1: 0, vec2: 0, vec3: 0, vec4: 0, vec5: 0, vec6: 0, vec7: 0, vec8: 0,
    emo_text: "",
    emo_random: false,
    max_text_tokens_per_segment: 120,
    param_16: true, param_17: 0.8, param_18: 30, param_19: 0.8,
    param_20: 0, param_21: 3, param_22: 10, param_23: 1500,
  });

  console.log("✅ 结果:", result.data);
}

/**
 * 场景 2: 使用情感参考音频
 */
async function testWithEmoAudio() {
  console.log("\n📝 场景 2: 使用情感参考音频\n");

  const app = await Client.connect(GRADIO_URL);
  const result = await app.predict("/gen_single", {
    emo_control_method: "使用情感参考音频",
    prompt: handle_file(path.resolve(__dirname, "../examples/voice_01.wav")),
    text: "这段话带有特定的情感。",
    emo_ref_path: handle_file(path.resolve(__dirname, "../examples/emo_sad.wav")),
    emo_weight: 0.8,
    vec1: 0, vec2: 0, vec3: 0, vec4: 0, vec5: 0, vec6: 0, vec7: 0, vec8: 0,
    emo_text: "",
    emo_random: false,
    max_text_tokens_per_segment: 120,
    param_16: true, param_17: 0.8, param_18: 30, param_19: 0.8,
    param_20: 0, param_21: 3, param_22: 10, param_23: 1500,
  });

  console.log("✅ 结果:", result.data);
}

/**
 * 场景 3: 使用情感向量控制
 */
async function testWithEmoVector() {
  console.log("\n📝 场景 3: 使用情感向量控制 - 惊喜情感\n");

  const app = await Client.connect(GRADIO_URL);
  const result = await app.predict("/gen_single", {
    emo_control_method: "使用情感向量控制",
    prompt: handle_file(path.resolve(__dirname, "../examples/voice_01.wav")),
    text: "哇！这真是太棒了！",
    emo_ref_path: null,
    emo_weight: 0.65,
    // 情感向量: [喜, 怒, 哀, 惧, 厌恶, 低落, 惊喜, 平静]
    vec1: 0.3, vec2: 0, vec3: 0, vec4: 0, vec5: 0, vec6: 0, vec7: 0.7, vec8: 0,
    emo_text: "",
    emo_random: false,
    max_text_tokens_per_segment: 120,
    param_16: true, param_17: 0.8, param_18: 30, param_19: 0.8,
    param_20: 0, param_21: 3, param_22: 10, param_23: 1500,
  });

  console.log("✅ 结果:", result.data);
}

// ============================================================================
// 主函数
// ============================================================================

// 运行主测试
testGradioClient();

// 取消注释以运行其他测试场景
// testBasic();
// testWithEmoAudio();
// testWithEmoVector();

