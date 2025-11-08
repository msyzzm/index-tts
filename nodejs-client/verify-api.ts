/**
 * 验证 Gradio API 规范
 * 
 * 使用方法：
 * 1. 先启动 WebUI: uv run webui.py
 * 2. 运行此脚本: npm run verify-api
 */

import { Client } from "@gradio/client";
import * as fs from "fs";
import * as path from "path";

const GRADIO_URL = "http://127.0.0.1:7860";

async function verifyAPI() {
  console.log("🔍 正在连接到 Gradio 服务...");
  console.log(`📍 URL: ${GRADIO_URL}\n`);

  try {
    // 连接到 Gradio 应用
    const app = await Client.connect(GRADIO_URL);
    console.log("✅ 成功连接到 Gradio 服务\n");

    // 获取 API 信息
    console.log("📋 正在获取 API 规范...\n");
    const apiInfo = await app.view_api();
    
    // 打印 API 信息
    console.log("=" .repeat(60));
    console.log("可用的 API 端点：");
    console.log("=" .repeat(60));
    console.log(JSON.stringify(apiInfo, null, 2));
    console.log("=" .repeat(60));

    // 保存到文件
    const outputPath = path.join(__dirname, "gradio-api-spec.json");
    fs.writeFileSync(outputPath, JSON.stringify(apiInfo, null, 2), "utf-8");
    console.log(`\n✅ API 规范已保存到: ${outputPath}`);

    // 提取关键信息
    console.log("\n" + "=" .repeat(60));
    console.log("📌 关键信息摘要：");
    console.log("=" .repeat(60));
    
    if (apiInfo && typeof apiInfo === 'object') {
      const endpoints = (apiInfo as any).named_endpoints || {};
      const endpointNames = Object.keys(endpoints);
      
      console.log(`\n找到 ${endpointNames.length} 个端点：`);
      endpointNames.forEach((name, index) => {
        console.log(`  ${index + 1}. ${name}`);
        const endpoint = endpoints[name];
        if (endpoint && endpoint.parameters) {
          console.log(`     参数数量: ${endpoint.parameters.length}`);
        }
      });
    }

    console.log("\n" + "=" .repeat(60));
    console.log("💡 下一步：");
    console.log("=" .repeat(60));
    console.log("1. 查看 gradio-api-spec.json 了解详细的 API 规范");
    console.log("2. 运行 npm run test-gradio 测试实际调用");
    console.log("3. 或访问 http://127.0.0.1:7860/?view=api 查看在线文档");
    console.log("=" .repeat(60));

  } catch (error: any) {
    console.error("\n❌ 错误：", error.message);
    console.log("\n💡 请确保：");
    console.log("1. WebUI 已启动: uv run webui.py");
    console.log("2. 服务运行在: " + GRADIO_URL);
    console.log("3. 防火墙未阻止连接");
    process.exit(1);
  }
}

// 运行验证
verifyAPI();

