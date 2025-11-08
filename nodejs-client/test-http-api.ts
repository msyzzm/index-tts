/**
 * 使用原生 HTTP 请求测试 Gradio API
 * 
 * 使用方法：
 * 1. 先启动 WebUI: uv run webui.py
 * 2. 运行此脚本: npm run test-http
 */

import axios from "axios";
import * as fs from "fs";
import * as path from "path";

const GRADIO_URL = "http://127.0.0.1:7860";

// 配置参数
const CONFIG = {
  promptAudioPath: "../examples/voice_01.wav",
  text: "你好，这是使用 HTTP API 的测试。",
  outputPath: "./output-http.wav",
};

async function testHttpAPI() {
  console.log("🚀 开始测试 HTTP API...\n");
  console.log("配置信息：");
  console.log("  - Gradio URL:", GRADIO_URL);
  console.log("  - 参考音频:", CONFIG.promptAudioPath);
  console.log("  - 合成文本:", CONFIG.text);
  console.log("");

  try {
    // 1. 获取 API 信息
    console.log("📡 正在获取 API 信息...");
    const infoResponse = await axios.get(`${GRADIO_URL}/info`);
    console.log("✅ API 信息获取成功");
    console.log("API 版本:", infoResponse.data);
    console.log("");

    // 2. 检查音频文件
    const audioPath = path.resolve(__dirname, CONFIG.promptAudioPath);
    if (!fs.existsSync(audioPath)) {
      throw new Error(`参考音频文件不存在: ${audioPath}`);
    }
    console.log("✅ 参考音频文件存在:", audioPath, "\n");

    // 3. 准备请求数据
    // 注意：这里的参数顺序和格式需要根据实际 API 调整
    const requestData = {
      data: [
        0,  // emo_control_method
        audioPath,  // prompt_audio - 可能需要先上传文件
        CONFIG.text,  // input_text_single
        null,  // emo_upload
        0.5,  // emo_weight
        0, 0, 0, 0, 0, 0, 0, 0,  // vec1-vec8
        "",  // emo_text
        false,  // emo_random
        120,  // max_text_tokens_per_segment
        true,  // do_sample
        0.9,  // top_p
        0,  // top_k
        1.0,  // temperature
        1.0,  // length_penalty
        1,  // num_beams
        1.0,  // repetition_penalty
        3000,  // max_mel_tokens
      ],
    };

    console.log("📤 发送请求到 /api/predict...");
    console.log("请求数据：", JSON.stringify(requestData, null, 2));
    console.log("");

    // 4. 发送请求
    const response = await axios.post(
      `${GRADIO_URL}/api/predict`,
      requestData,
      {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 60000, // 60秒超时
      }
    );

    console.log("✅ 请求成功！\n");
    console.log("📦 响应数据：");
    console.log(JSON.stringify(response.data, null, 2));
    console.log("");

    // 5. 处理响应
    if (response.data && response.data.data) {
      const audioData = response.data.data[0];
      
      if (audioData && audioData.name) {
        const audioUrl = `${GRADIO_URL}/file=${audioData.name}`;
        console.log("🔗 音频 URL:", audioUrl);
        
        // 下载音频文件
        console.log("📥 正在下载音频文件...");
        const audioResponse = await axios.get(audioUrl, {
          responseType: "arraybuffer",
        });
        
        const outputPath = path.resolve(__dirname, CONFIG.outputPath);
        fs.writeFileSync(outputPath, audioResponse.data);
        console.log("✅ 音频已保存到:", outputPath);
      }
    }

    console.log("\n✅ 测试完成！");

  } catch (error: any) {
    console.error("\n❌ 错误：", error.message);

    if (error.response) {
      console.log("\n服务器响应：");
      console.log("状态码:", error.response.status);
      console.log("响应数据:", JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.log("\n💡 无法连接到服务器，请确保：");
      console.log("1. WebUI 已启动: uv run webui.py");
      console.log("2. 服务运行在:", GRADIO_URL);
    }

    console.log("\n⚠️  注意：");
    console.log("HTTP API 的参数格式可能需要调整。");
    console.log("建议先运行 'npm run verify-api' 查看准确的 API 规范。");
    console.log("或使用 'npm run test-gradio' 测试官方客户端。");

    process.exit(1);
  }
}

// 运行测试
testHttpAPI();

