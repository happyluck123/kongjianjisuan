/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import React, { useState, useEffect } from 'react';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';

interface AiDesignerPageProps {
  onNavigateHome: () => void;
}

// Mock data for the new UI elements - 官方专业材质贴图
const materials = [
  { 
    name: '木质', 
    color: '#A0522D',
    // 官方木质贴图 - 专业材质纹理
    textureUrl: 'https://img.remit.ee/api/file/BQACAgUAAyEGAASHRsPbAAEDKFlo4zpsiVvHPCAkvzVr--p6uOYR6gACEhkAAsqNGFdPjIORfOHnIzYE.png'
  },
  { 
    name: '金属', 
    color: '#C0C0C0',
    // 官方金属贴图 - 专业材质纹理
    textureUrl: 'https://img.remit.ee/api/file/BQACAgUAAyEGAASHRsPbAAEDKFZo4zoAAfewt-Z17tVZ_f_yttS58b8AAg8ZAALKjRhXP2f1jp251Ys2BA.png'
  },
  { 
    name: '布料', 
    color: '#D3D3D3',
    // 官方布料贴图 - 专业材质纹理
    textureUrl: 'https://img.remit.ee/api/file/BQACAgUAAyEGAASHRsPbAAEDKF5o4zrb0jWRnNTXu2xXLUGlM3h__gACFxkAAsqNGFdLqEL6ebHnEDYE.png'
  },
  { 
    name: '皮革', 
    color: '#8B4513',
    // 官方皮革贴图 - 专业材质纹理
    textureUrl: 'https://img.remit.ee/api/file/BQACAgUAAyEGAASHRsPbAAEDKGFo4zsr63jER75xC9LLlb6FeWtAfQACGxkAAsqNGFe59p6rNs06OzYE.png'
  },
];

const colors = ['#FFFFFF', '#F5F5DC', '#A9A9A9', '#696969', '#4682B4', '#B22222', '#228B22', '#FFD700'];

export const AiDesignerPage: React.FC<AiDesignerPageProps> = ({ onNavigateHome }) => {
  // 添加自定义样式：隐藏滚动条 + 灯箱动画
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .scrollbar-hide {
        -ms-overflow-style: none;
        scrollbar-width: none;
      }
      .scrollbar-hide::-webkit-scrollbar {
        display: none;
      }
      
      @keyframes fadeIn {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      
      @keyframes scaleIn {
        from {
          opacity: 0;
          transform: scale(0.9);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);
  const [selectedMaterial, setSelectedMaterial] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [apiKey, setApiKey] = useState('');
  const [imageUrl, setImageUrl] = useState(''); // 图片URL输入（保留，用于兼容性）
  const [imageUrls, setImageUrls] = useState<string[]>([]); // 上传文件后的URL数组
  const [userPrompt, setUserPrompt] = useState(''); // 用户输入的提示词
  const [isLoading, setIsLoading] = useState(false); // 加载状态
  const [errorMessage, setErrorMessage] = useState(''); // 错误信息

  // State for the two-stage display
  const [hasGenerated, setHasGenerated] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string>(''); // 生成的图片URL
  const [historyItems, setHistoryItems] = useState<string[]>([]);
  const [activeThumbnailId, setActiveThumbnailId] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false); // 密钥可见性状态
  const [projectName, setProjectName] = useState('jianpandi-Office-1'); // 动态项目名
  const [generationDate, setGenerationDate] = useState('2025-09-13 21:48'); // 动态生成时间
  
  // 图片预览状态 - 旧的简单灯箱状态（保留用于兼容）
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImageUrl, setLightboxImageUrl] = useState('');
  const [lightboxImageTitle, setLightboxImageTitle] = useState('');
  
  // 专业灯箱状态 - 使用yet-another-react-lightbox
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [lightboxImages, setLightboxImages] = useState<{src: string; alt: string; title?: string}[]>([]);

  const handleGenerate = async () => {
    console.log('🔧 ===== 开始AI图片生成流程 =====');
    console.log('🔧 当前状态:', {
      imageUrl: imageUrl,
      selectedMaterial: selectedMaterial,
      selectedColor: selectedColor,
      userPrompt: userPrompt,
      apiKey: apiKey ? '已输入' : '未输入'
    });
    
    setErrorMessage('');
    console.log('🔄 [加载状态] 设置 isLoading = true');
    setIsLoading(true);

    try {
      // 🔥 第0步：验证密钥（必需）
      console.log('🔍 验证密钥输入...');
      
      if (!apiKey.trim()) {
        console.error('❌ 密钥为空');
        throw new Error('请输入密钥');
      }
      console.log('✅ 密钥验证通过');

      // 🔥 第1步：处理多图片URL输入（从imageUrls状态获取）
      console.log('🖼️ 处理图片URL输入...');
      let imageUrlArray = [];
      
      // 优先使用上传后的URL数组
      if (imageUrls.length > 0) {
        imageUrlArray = imageUrls;
        console.log('✅ 使用上传文件的URL数组，数量:', imageUrlArray.length);
        console.log('📸 上传图片URL列表:', imageUrlArray);
      } else if (imageUrl.trim()) {
        // 备用：手动输入的URL（向后兼容）
        const urlLines = imageUrl.split('\n')
          .map(line => line.trim())
          .filter(line => line.length > 0 && line.startsWith('http'));
        
        imageUrlArray = urlLines;
        console.log('✅ 使用手动输入的URL，数量:', imageUrlArray.length);
        console.log('📸 手动输入URL列表:', imageUrlArray);
      }

      // 🔥 第2步：智能拼接Prompt
      console.log('🔤 构建智能提示词...');
      const promptParts = [];
      
      if (selectedMaterial) {
        promptParts.push(`材质：${selectedMaterial}`);
      }
      if (selectedColor) {
        promptParts.push(`颜色：${selectedColor}`);
      }
      if (userPrompt.trim()) {
        promptParts.push(userPrompt.trim());
      }
      
      const finalPrompt = promptParts.length > 0 ? promptParts.join(', ') : '';
      console.log('🔤 最终提示词:', finalPrompt);

      // 🔥 第3步：构建终极API参数
      const apiUrl = '/api/coze/v1/workflow/stream_run';
      const COZE_API_TOKEN = 'pat_U0rIqptMNo46C8nQtcFFLDPCGf5uBDaa8PyrCbExVtK99Q8p6yOn8qKx0vZaIEH8';
      
      const requestBody = {
        "workflow_id": "7552456285649453102",
        "parameters": {
          "password": apiKey.trim(),           // 必需：密钥
          "prompt": finalPrompt,              // 可选：智能拼接的提示词
          "up_pic": imageUrlArray            // 可选：多图片URL数组
        }
      };

      console.log('📡 准备发送API请求...');
      console.log('📡 API地址:', apiUrl);
      console.log('📡 请求体:', JSON.stringify(requestBody, null, 2));
      console.log('📡 请求头:', {
        'Authorization': 'Bearer [TOKEN_HIDDEN]',
        'Content-Type': 'application/json'
      });

      // 🔥 添加超时控制和详细错误处理
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
        console.error('❌ API请求超时（30秒）');
      }, 30000);

      let response;
      try {
        console.log('🚀 正在发送API请求...');
        
        response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${COZE_API_TOKEN}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody),
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        console.log('✅ API请求发送完成，状态码:', response.status);
        
      } catch (fetchError) {
        clearTimeout(timeoutId);
        console.error('❌ API请求发送失败:', fetchError);
        
        if (fetchError.name === 'AbortError') {
          throw new Error('请求超时，请检查网络连接');
        }
        
        if (fetchError.message.includes('Failed to fetch')) {
          throw new Error('无法连接到服务器，请检查网络连接和代理设置');
        }
        
        throw new Error(`请求发送失败: ${fetchError.message}`);
      }

      if (!response.ok) {
        console.error('❌ API响应错误:', {
          status: response.status,
          statusText: response.statusText,
          url: response.url
        });
        
        let errorMessage = `API请求失败: ${response.status} ${response.statusText}`;
        
        // 尝试获取详细错误信息
        try {
          const errorText = await response.text();
          console.error('❌ 错误详情:', errorText);
          if (errorText) {
            errorMessage += `\n详情: ${errorText}`;
          }
        } catch (e) {
          console.warn('⚠️ 无法读取错误详情:', e);
        }
        
        throw new Error(errorMessage);
      }

      console.log('✅ API请求成功，开始处理流式响应...');

      // 🔥 第1步：实现可靠的流式数据读取和拼接
      console.log('🚀 ===== 第1步：开始可靠的流式数据读取 =====');
      
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('❌ 无法获取响应流读取器');
      }
      console.log('✅ 成功获取流式读取器');

      const decoder = new TextDecoder('utf-8');
      let resultText = ''; // 将API返回的所有数据块，完整地拼接成一个大的字符串
      let chunkCount = 0;
      
      console.log('🌊 开始逐块读取并拼接所有数据...');

      while (true) {
        const { done, value } = await reader.read();
        chunkCount++;
        
        console.log(`📦 读取第${chunkCount}个数据块:`, {
          done: done,
          chunkSize: value ? value.length : 0
        });
        
        if (done) {
          console.log(`🏁 数据读取完成，共${chunkCount}个数据块`);
          console.log(`📏 完整数据总长度: ${resultText.length} 字符`);
          break;
        }

        // 解码并拼接到总字符串
        const chunk = decoder.decode(value, { stream: true });
        resultText += chunk;
        console.log(`📈 累计拼接长度: ${resultText.length} 字符`);
      }

      console.log('📋 ===== 完整的resultText内容 =====');
      console.log('📋 完整数据（前2000字符）:');
      console.log(resultText.substring(0, 2000));
      console.log('📋 完整数据（后1000字符）:');
      console.log(resultText.substring(Math.max(0, resultText.length - 1000)));

      // 🔥 第2步：逐行处理数据
      console.log('🚀 ===== 第2步：将resultText按换行符分割 =====');
      
      const lines = resultText.split('\n');
      console.log(`📄 resultText共分割为 ${lines.length} 行`);
      
      let finalImageUrl = '';
      let treasureLineFound = false;
      let treasureLine = '';

      // 🔥 第3步：用最宽松的条件寻找"藏宝地"
      console.log('🚀 ===== 第3步：用最宽松条件寻找藏宝地 =====');
      console.log('🔍 寻找条件：data: 开头 + 包含 "node_title":"End" + 包含 "node_is_finish":true');

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        if (!line.trim()) continue;
        
        console.log(`📋 检查第${i + 1}/${lines.length}行:`, line.substring(0, 150));

        // 🎯 最核心、最不可能出错的条件：
        // 1. 以 data: 开头
        // 2. 同时包含 "node_title":"End" 
        // 3. 同时包含 "node_is_finish":true
        if (line.startsWith('data: ') && 
            line.includes('"node_title":"End"') && 
            line.includes('"node_is_finish":true')) {
          
          treasureLineFound = true;
          treasureLine = line;
          
          console.log('🎉 ===== 找到藏宝地！这就是我们要的结束事件行！ =====');
          console.log('🏆 藏宝行完整内容:', treasureLine);
          
          break; // 找到就立即停止
        } else {
          console.log('⚪ 这行不是藏宝地，继续寻找...');
        }
      }

      if (!treasureLineFound) {
        console.error('❌ ===== 没有找到藏宝地！ =====');
        console.error('❌ 在所有', lines.length, '行中都没有找到同时包含以下条件的行：');
        console.error('❌ 1. 以 data: 开头');
        console.error('❌ 2. 包含 "node_title":"End"');
        console.error('❌ 3. 包含 "node_is_finish":true');
        throw new Error('未找到符合条件的结束事件行');
      }

      // 🔥 第4步：提取并二次解析content
      console.log('🚀 ===== 第4步：从藏宝行中提取content并二次解析 =====');
      
      try {
        // 从藏宝行里，把data:后面的那个JSON对象提取出来
        const jsonStr = treasureLine.substring(6).trim(); // 去掉 "data: " 前缀
        console.log('📄 提取出的JSON字符串:', jsonStr);
        
        // 解析成JSON对象
        const eventObj = JSON.parse(jsonStr);
        console.log('✅ 第一次JSON解析成功！');
        console.log('📋 事件对象:', eventObj);
        console.log('📋 事件对象的字段:', Object.keys(eventObj));
        
        // 获取content字段的值（它是一个JSON字符串）
        if (!eventObj.content) {
          throw new Error('事件对象中没有content字段');
        }
        
        console.log('📄 原始content字段（JSON字符串）:', eventObj.content);
        
        // 使用JSON.parse()，将content字符串二次解析成一个最终的对象
        const contentObj = JSON.parse(eventObj.content);
        console.log('✅ 第二次JSON解析成功！');
        console.log('📋 content对象:', contentObj);
        console.log('📋 content对象的字段:', Object.keys(contentObj));

        // 🔥 第5步：提取URL并更新UI
        console.log('🚀 ===== 第5步：提取URL并更新UI =====');
        
        if (!contentObj.data) {
          throw new Error('content对象中没有data字段');
        }
        
        finalImageUrl = contentObj.data;
        console.log('🎉 ===== 终于拿到图片链接啦！ =====');
        console.log('🖼️ 最终图片URL:', finalImageUrl);
        
        // 验证URL格式
        if (typeof finalImageUrl === 'string' && finalImageUrl.startsWith('http')) {
          console.log('✅ URL格式验证通过！');
        } else {
          throw new Error(`URL格式无效: ${finalImageUrl}`);
        }
        
      } catch (parseError) {
        console.error('❌ ===== 解析藏宝行失败！ =====');
        console.error('❌ 藏宝行内容:', treasureLine);
        console.error('❌ 解析错误:', parseError.message);
        console.error('❌ 完整错误:', parseError);
        throw new Error(`解析结束事件失败: ${parseError.message}`);
      }

      if (!finalImageUrl) {
        throw new Error('未能提取到有效的图片URL');
      }

      // 🔥 更新UI状态显示图片
      console.log('🚀 更新UI显示图片...');
      setGeneratedImageUrl(finalImageUrl);
    setHasGenerated(true);
      
      // 🔥 Bug 2 修复：动态更新项目名和时间戳
      const now = new Date();
      const formattedDate = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit', 
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).replace(/\//g, '-');
      
      const randomSuffix = Math.floor(Math.random() * 1000);
      const newProjectName = `Project-${randomSuffix}`;
      
      setProjectName(newProjectName);
      setGenerationDate(formattedDate);
      console.log('✅ 动态信息已更新:', { projectName: newProjectName, date: formattedDate });
      
      // 添加到历史记录
      const newHistoryItems = [finalImageUrl, ...historyItems.slice(0, 9)]; // 保留最新10个
      setHistoryItems(newHistoryItems);
      setActiveThumbnailId(finalImageUrl);

      console.log('🎉 图片生成成功！');

    } catch (error) {
      console.error('❌ ===== AI图片生成失败 =====');
      console.error('❌ 错误类型:', error.constructor.name);
      console.error('❌ 错误信息:', error.message);
      console.error('❌ 完整错误:', error);
      
      let userFriendlyMessage = '';
      
      if (error.message.includes('请求超时')) {
        userFriendlyMessage = '🕒 请求超时，请检查网络连接后重试';
      } else if (error.message.includes('无法连接到服务器')) {
        userFriendlyMessage = '🌐 无法连接到服务器，请检查网络连接';
      } else if (error.message.includes('Failed to fetch')) {
        userFriendlyMessage = '🔌 网络连接失败，请检查网络设置或代理配置';
      } else if (error.message.includes('API请求失败')) {
        userFriendlyMessage = `🚫 API调用失败: ${error.message}`;
      } else {
        userFriendlyMessage = error instanceof Error ? error.message : '❓ 未知错误，请查看控制台获取详细信息';
      }
      
      setErrorMessage(userFriendlyMessage);
      console.log('💡 建议解决方案:');
      console.log('1. 检查网络连接是否正常');
      console.log('2. 确认图片URL可以访问');
      console.log('3. 验证密钥是否正确');
      console.log('4. 检查是否需要配置代理');
      
    } finally {
      console.log('🔄 [加载状态] 设置 isLoading = false');
      setIsLoading(false);
      console.log('🔄 生成流程结束，重置加载状态');
    }
  };

  const handleApiKeyChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setApiKey(event.target.value);
  };

  const handleImageUrlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setImageUrl(event.target.value);
  };

  // 客户端图床上传函数 - 严格遵循Cloudinary无签名上传官方标准
  const uploadFilesToCloud = async (files: FileList): Promise<string[]> => {
    console.log('🔄 [Cloudinary] 开始上传文件...', files.length, '个文件');
    
    // Cloudinary严格配置 - 确保参数正确
    const CLOUD_NAME = 'dxt46m9a0'; // 您的真实云名称
    const UPLOAD_PRESET = 'ml_default'; // 您确认的上传预设名称
    const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
    
    console.log('🔧 [Cloudinary] 配置信息:');
    console.log('   Cloud Name:', CLOUD_NAME);
    console.log('   Upload Preset:', UPLOAD_PRESET);
    console.log('   API URL:', CLOUDINARY_URL);
    
    const uploadPromises = Array.from(files).map(async (file, index) => {
      try {
        console.log(`📤 [文件${index + 1}] 开始上传:`, {
          name: file.name,
          size: `${(file.size / 1024).toFixed(2)} KB`,
          type: file.type
        });
        
        // 验证文件类型
        if (!file.type.startsWith('image/')) {
          throw new Error(`文件类型无效: ${file.type}，仅支持图片格式`);
        }
        
        // 【关键】严格按照Cloudinary官方标准构建FormData
        const formData = new FormData();
        
        // 【必需字段1】upload_preset - 必须在file字段之前
        formData.append('upload_preset', UPLOAD_PRESET);
        console.log(`🔧 [文件${index + 1}] 已添加 upload_preset:`, UPLOAD_PRESET);
        
        // 【必需字段2】file - 图片文件对象
        formData.append('file', file);
        console.log(`🔧 [文件${index + 1}] 已添加 file:`, file.name);
        
        // 验证FormData内容
        console.log(`📋 [文件${index + 1}] FormData内容验证:`);
        for (let pair of formData.entries()) {
          console.log(`   ${pair[0]}:`, pair[1] instanceof File ? `File(${pair[1].name})` : pair[1]);
        }
        
        // 发送POST请求到Cloudinary（严格遵循官方规范）
        console.log(`🌐 [文件${index + 1}] 发送请求到:`, CLOUDINARY_URL);
        
        const response = await fetch(CLOUDINARY_URL, {
          method: 'POST',
          body: formData,
          // 注意：不要设置Content-Type header，让浏览器自动设置multipart/form-data
        });
        
        console.log(`📡 [文件${index + 1}] 响应状态:`, response.status, response.statusText);
        
        // 详细的错误处理
        if (!response.ok) {
          const errorText = await response.text();
          console.error(`❌ [文件${index + 1}] Cloudinary API错误:`, {
            status: response.status,
            statusText: response.statusText,
            responseBody: errorText
          });
          throw new Error(`Cloudinary上传失败 (${response.status}): ${errorText}`);
        }
        
        const result = await response.json();
        console.log(`📊 [文件${index + 1}] 完整响应:`, result);
        
        // 严格验证响应格式
        if (!result || typeof result !== 'object') {
          throw new Error('Cloudinary返回的响应格式无效');
        }
        
        if (!result.secure_url || typeof result.secure_url !== 'string') {
          console.error(`❌ [文件${index + 1}] 响应中缺少secure_url:`, result);
          throw new Error('Cloudinary响应中缺少有效的secure_url字段');
        }
        
        console.log(`✅ [文件${index + 1}] 上传成功!`);
        console.log(`   原文件名: ${file.name}`);
        console.log(`   Cloudinary URL: ${result.secure_url}`);
        console.log(`   Public ID: ${result.public_id || 'N/A'}`);
        
        return result.secure_url;
        
      } catch (error) {
        console.error(`❌ [文件${index + 1}] 上传失败:`, {
          fileName: file.name,
          error: error.message,
          stack: error.stack
        });
        throw error;
      }
    });
    
    try {
      console.log('⏳ [Cloudinary] 等待所有文件上传完成...');
      const urls = await Promise.all(uploadPromises);
      
      console.log('🎉 [Cloudinary] 批量上传成功完成!');
      console.log('📸 最终URL数组:', urls);
      
      return urls;
      
    } catch (error) {
      console.error('💥 [Cloudinary] 批量上传失败:', error);
      throw new Error(`文件上传失败: ${error.message}`);
    }
  };

  // 重构后的多文件上传处理函数 - 支持累加模式
  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    console.log(`🔄 [多文件上传] 准备上传 ${files.length} 个文件`);
    console.log(`📊 [多文件上传] 当前已有 ${imageUrls.length} 张图片`);
    
    try {
      setIsLoading(true);
      setErrorMessage('');
      
      // 上传新文件
      const newUploadedUrls = await uploadFilesToCloud(files);
      
      // 【关键修复】累加模式：在现有图片后面添加新图片，而不是覆盖
      setImageUrls(prevUrls => {
        const combinedUrls = [...prevUrls, ...newUploadedUrls];
        console.log(`🎉 [多文件上传] 成功！总计: ${combinedUrls.length} 张图片`);
        console.log(`   - 原有: ${prevUrls.length} 张`);
        console.log(`   - 新增: ${newUploadedUrls.length} 张`);
        return combinedUrls;
      });
      
    } catch (error) {
      console.error('❌ [多文件上传] 失败:', error);
      setErrorMessage(`文件上传失败: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserPromptChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setUserPrompt(event.target.value);
  };

  // 图片点击放大预览功能 - 增强调试
  const openLightbox = (imageUrl: string, title: string = '') => {
    console.log('🔍 [灯箱] 打开预览:', { imageUrl, title });
    setLightboxImageUrl(imageUrl);
    setLightboxImageTitle(title);
    setLightboxOpen(true);
    // 阻止页面滚动
    document.body.style.overflow = 'hidden';
    console.log('🔍 [灯箱] 状态已更新，lightboxOpen:', true);
  };

  const closeLightbox = () => {
    console.log('🔍 [灯箱] 关闭预览');
    setLightboxOpen(false);
    setLightboxImageUrl('');
    setLightboxImageTitle('');
    // 恢复页面滚动
    document.body.style.overflow = 'unset';
  };

  // 键盘事件支持（ESC键关闭灯箱）
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && lightboxOpen) {
        closeLightbox();
      }
    };

    if (lightboxOpen) {
      document.addEventListener('keydown', handleEscKey);
      return () => {
        document.removeEventListener('keydown', handleEscKey);
      };
    }
  }, [lightboxOpen]);

  // 删除指定的上传图片
  const removeUploadedImage = (indexToRemove: number) => {
    const newUrls = imageUrls.filter((_, index) => index !== indexToRemove);
    setImageUrls(newUrls);
    console.log(`🗑️ 已删除第${indexToRemove + 1}张图片，剩余${newUrls.length}张`);
  };

  // 专业灯箱功能 - 打开指定图片
  const openProfessionalLightbox = (imageUrls: string[], startIndex: number, imageType: string = '图片') => {
    console.log('🔍 [专业灯箱] 打开预览:', { imageUrls, startIndex, imageType });
    
    // 准备图片数据
    const lightboxData = imageUrls.map((url, index) => ({
      src: url,
      alt: `${imageType} ${index + 1}`,
      title: `${imageType} ${index + 1}`
    }));
    
    setLightboxImages(lightboxData);
    setCurrentImageIndex(startIndex);
    setIsLightboxOpen(true);
  };

  // 关闭专业灯箱
  const closeProfessionalLightbox = () => {
    console.log('🔍 [专业灯箱] 关闭预览');
    setIsLightboxOpen(false);
    setCurrentImageIndex(0);
    setLightboxImages([]);
  };

  // 🔧 网络连接测试函数
  const testNetworkConnection = async () => {
    console.log('🔧 开始网络连接测试...');
    setErrorMessage('正在测试网络连接...');
    
    try {
      // 测试1: 检查基本网络连接
      console.log('📡 测试1: 检查基本网络连接...');
      const testResponse = await fetch('/', { method: 'HEAD', cache: 'no-cache' });
      console.log('✅ 本地服务器连接正常');
      
      // 测试2: 检查代理配置
      console.log('📡 测试2: 检查API代理配置...');
      const proxyTestUrl = '/api/coze';
      const proxyResponse = await fetch(proxyTestUrl, { 
        method: 'HEAD', 
        cache: 'no-cache',
        signal: AbortSignal.timeout(5000)
      });
      
      if (proxyResponse.status === 404 || proxyResponse.status === 405) {
        console.log('✅ 代理配置工作正常（收到预期的404/405响应）');
      } else {
        console.log('✅ 代理连接成功，状态码:', proxyResponse.status);
      }
      
      setErrorMessage('✅ 网络连接测试通过！可以尝试生成图片。');
      
    } catch (error) {
      console.error('❌ 网络连接测试失败:', error);
      
      let errorMsg = '❌ 网络连接测试失败：';
      
      if (error.name === 'TimeoutError') {
        errorMsg += '连接超时，请检查网络';
      } else if (error.message.includes('Failed to fetch')) {
        errorMsg += '无法连接，请检查网络或代理设置';
      } else {
        errorMsg += error.message;
      }
      
      setErrorMessage(errorMsg);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans flex flex-col relative overflow-hidden">
      {/* 全新的顶部背景效果 - 深邃黑色底色 + 蓝橙渐变光晕 */}
      <div className="absolute inset-0 bg-black">
        {/* 左侧蓝色渐变光晕 */}
        <div className="absolute top-0 left-0 w-1/2 h-full">
          <img 
            src="https://img.remit.ee/api/file/BQACAgUAAyEGAASHRsPbAAEC_31o15D3ucjv5orwrMw6sSp1arh7FgACnR4AAoMDuFZUpAff4paPmzYE.png"
            alt=""
            className="absolute top-0 left-0 w-full h-full object-cover opacity-80 blur-3xl"
            style={{ filter: 'blur(100px)', transform: 'scale(1.5)' }}
          />
        </div>
        {/* 右侧橙色渐变光晕 */}
        <div className="absolute top-0 right-0 w-1/2 h-full">
          <img 
            src="https://img.remit.ee/api/file/BQACAgUAAyEGAASHRsPbAAEC_35o15D6qTex2PpQu5yxYTdQjsdkmQACnh4AAoMDuFYpsysSq9tL2DYE.png"
            alt=""
            className="absolute top-0 right-0 w-full h-full object-cover opacity-70 blur-3xl"
            style={{ filter: 'blur(120px)', transform: 'scale(1.8)' }}
          />
        </div>
        {/* 中央混合光晕 */}
        <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 w-3/4 h-1/2">
          <img 
            src="https://img.remit.ee/api/file/BQACAgUAAyEGAASHRsPbAAEC_39o15D_au6AwaB23B_2ikxIITqdAgACnx4AAoMDuFYYZWBnbI2bbzYE.png"
            alt=""
            className="w-full h-full object-cover opacity-40 blur-3xl"
            style={{ filter: 'blur(80px)', transform: 'scale(2)' }}
          />
        </div>
      </div>

      {/* Header - 复刻效果图的导航栏 */}
      <header className="relative z-20 w-full bg-transparent">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-8">
            <img src="https://img.remit.ee/api/file/BQACAgUAAyEGAASHRsPbAAECOn9ozleo0tM7DPF7sr591ApAntiEDAAC4iEAAtUHcVaRqaXTEvSnuTYE.png" alt="空间计算 Logo" className="h-10 cursor-pointer" onClick={onNavigateHome} />
            <div className="hidden md:flex items-center space-x-6 text-sm">
              <a href="#" className="hover:text-gray-300 transition-colors">产品 ▾</a>
              <a href="#" className="hover:text-gray-300 transition-colors">价格</a>
              <a href="#" className="hover:text-gray-300 transition-colors">社区 ▾</a>
              <a href="#" className="hover:text-gray-300 transition-colors">学习 ▾</a>
              <a href="#" className="hover:text-gray-300 transition-colors">商务 ▾</a>
              <a href="#" className="hover:text-gray-300 transition-colors">AI ▾</a>
              <a href="#" className="relative hover:text-gray-300 transition-colors">设计服务 <span className="absolute top-0 right-[-28px] text-xs bg-orange-500 text-white px-1 py-0.5 rounded">NEW</span></a>
            </div>
          </div>
          <div className="flex items-center space-x-6">
            <a href="#" className="text-xl hover:text-gray-300 transition-colors">🔍</a>
            <a href="#" className="text-xl hover:text-gray-300 transition-colors">📱</a>
            <a href="#" className="text-xl hover:text-gray-300 transition-colors">✉️</a>
            <a href="#" className="text-xl hover:text-gray-300 transition-colors">👤 ▾</a>
            <button className="bg-gray-800 hover:bg-gray-700 text-white text-sm font-bold py-2 px-4 rounded-full transition-colors">
              开始设计 &rarr;
            </button>
          </div>
        </div>
      </header>

      {/* 主标题区域 - 使用指定的Logo图片 */}
      <div className="relative z-20 text-center py-8">
        <div className="flex items-center justify-center">
          {/* 替换为指定的AI Designer Logo图片 */}
          <img 
            src="https://img.remit.ee/api/file/BQACAgUAAyEGAASHRsPbAAEC_3Vo14-8nExVYBYjNHHuNE-SCTPKGgACjx4AAoMDuFbh18HVtIctjzYE.png"
            alt="AI Designer Logo"
            className="max-w-lg h-auto"
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="relative z-10 flex-grow container mx-auto px-6 py-2">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative" style={{ zIndex: 10 }}>
          {/* Left Panel: Controls - 更窄的工具栏 */}
          <div className="lg:col-span-1 bg-white text-black p-6 rounded-xl relative flex flex-col" style={{ zIndex: 15, height: 'fit-content', minHeight: '100%' }}>
            {/* Step 1 - 文件上传组件 */}
            <div className="mb-6">
               <div className="flex items-baseline gap-2 mb-3">
                 <h2 className="text-lg font-extrabold text-gray-900">步骤 1</h2>
                 <p className="text-sm text-gray-600">上传产品图片</p>
              </div>
               
               {/* 条件渲染：初始上传区域 - 仅在无图片时显示 */}
               {imageUrls.length === 0 && (
                 <div className="relative">
                   <input
                     type="file"
                     id="file-upload"
                     multiple
                     accept="image/png, image/jpeg, image/jpg, image/gif, image/webp"
                     onChange={(e) => handleFileUpload(e.target.files)}
                     className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                   />
                   <div className="w-full h-32 p-6 border-2 border-dashed border-gray-300 rounded-xl text-sm transition hover:border-blue-400 hover:bg-blue-50 flex flex-col items-center justify-center text-gray-500 hover:text-blue-600">
                     <div className="text-center">
                       <div className="text-4xl mb-3">📷</div>
                       <div className="font-semibold text-lg mb-2">点击选择文件或拖拽到此处</div>
                       <div className="text-xs text-gray-400">支持多张图片一次上传，格式：PNG、JPG、GIF、WebP</div>
                     </div>
                   </div>
                 </div>
               )}
               
               {/* 专业级横向滚动缩略图预览列表 */}
               {imageUrls.length > 0 && (
                 <div className="mt-4">
                   {/* 头部信息栏 */}
                   <div className="flex items-center justify-between mb-3">
                     <div className="flex items-center gap-2">
                       <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                       <span className="text-sm font-medium text-gray-700">已上传图片</span>
                       <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs px-2.5 py-1 rounded-full font-medium">
                         {imageUrls.length} 张
                       </span>
                     </div>
                     {/* 全部清空按钮 */}
                     <button
                       onClick={() => {
                         setImageUrls([]);
                         console.log('🗑️ 已清空所有上传图片');
                       }}
                       className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors duration-200"
                       title="清空所有图片"
                     >
                       清空全部
                     </button>
                   </div>
                   
                   {/* 横向滚动缩略图列表 */}
                   <div className="relative">
                     <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide" style={{scrollbarWidth: 'none', msOverflowStyle: 'none'}}>
                       {imageUrls.map((url, index) => (
                         <div key={`upload-${index}-${url.slice(-10)}`} className="relative group flex-shrink-0">
                           {/* 缩略图容器 - 更大尺寸，更精致 */}
                           <div className="w-20 h-20 rounded-xl overflow-hidden border-3 border-gray-200 hover:border-blue-400 hover:shadow-lg transition-all duration-300 cursor-pointer bg-gray-50">
                             <img
                               src={url}
                               alt={`上传图片 ${index + 1}`}
                               className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                               onClick={(e) => {
                                 e.stopPropagation();
                                 console.log('📸 [专业灯箱] 缩略图被点击:', { url, index, totalImages: imageUrls.length });
                                 openProfessionalLightbox(imageUrls, index, '上传图片');
                               }}
                               onError={(e) => {
                                 console.error('缩略图加载失败:', url);
                                 e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iODAiIGZpbGw9IiNGM0Y0RjYiLz48cGF0aCBkPSJNMzUgMjVIMTVWNTVINjVWMzVINDVWMjVIMzVaIiBmaWxsPSIjOUI5QkEwIi8+PC9zdmc+';
                               }}
                             />
                           </div>
                           
                           {/* 优化后的删除按钮 - 圆形红色背景白色叉号 */}
                           <button
                             onClick={(e) => {
                               e.stopPropagation();
                               removeUploadedImage(index);
                             }}
                             className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl hover:scale-125 border-2 border-white"
                             title={`删除第${index + 1}张图片`}
                             style={{
                               fontSize: '10px',
                               fontWeight: 'bold',
                               lineHeight: '1'
                             }}
                           >
                             ✕
                           </button>
                           
                           {/* 图片序号标签 */}
                           <div className="absolute bottom-1 left-1 bg-black bg-opacity-70 text-white text-xs px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-all duration-200">
                             #{index + 1}
                           </div>
                           
                           {/* 放大镜图标 - 替换原有的文字提示 */}
                           <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
                             <div className="bg-black bg-opacity-60 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                               🔍
                             </div>
                           </div>
                         </div>
                       ))}
                       
                       {/* 添加更多图片按钮 */}
                       <div className="flex-shrink-0">
                         <label 
                           htmlFor="additional-file-upload" 
                           className="w-20 h-20 border-2 border-dashed border-gray-300 hover:border-blue-400 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 hover:bg-blue-50 group"
                         >
                           <div className="text-2xl text-gray-400 group-hover:text-blue-500 transition-colors duration-200 mb-1">
                             +
                           </div>
                           <div className="text-xs text-gray-500 group-hover:text-blue-600 transition-colors duration-200 text-center leading-tight">
                             添加<br/>更多
                           </div>
                         </label>
                         <input
                           type="file"
                           id="additional-file-upload"
                           multiple
                           accept="image/png, image/jpeg, image/jpg, image/gif, image/webp"
                           onChange={(e) => handleFileUpload(e.target.files)}
                           className="hidden"
                         />
                       </div>
                     </div>
                     
                     {/* 滚动指示器 */}
                     {imageUrls.length > 4 && (
                       <div className="flex justify-center mt-2">
                         <div className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
                           ← 左右滚动查看更多 →
                         </div>
                       </div>
                     )}
                   </div>
                 </div>
               )}
            </div>

            {/* Step 2 */}
            <div className="mb-6">
              <div className="flex items-baseline gap-2 mb-3">
                <h2 className="text-lg font-extrabold text-gray-900">步骤 2</h2>
                <p className="text-sm text-gray-600">选择材质</p>
                <span className="text-xs text-gray-400 ml-1">(可选)</span>
              </div>
              <div className="grid grid-cols-4 gap-4">
                {materials.map(material => (
                  <div key={material.name} className="cursor-pointer text-center" onClick={() => {
                    // 切换逻辑：如果点击的是已选中的材质，则取消选择；否则选择新材质
                    if (selectedMaterial === material.name) {
                      setSelectedMaterial('');
                    } else {
                      setSelectedMaterial(material.name);
                    }
                  }}>
                    <div className={`w-full h-16 bg-gray-200 rounded-lg overflow-hidden relative transition-all ${selectedMaterial === material.name ? 'ring-2 ring-blue-500' : 'ring-1 ring-gray-200'}`}>
                       <img 
                         src={material.textureUrl} 
                         alt={`${material.name}纹理`}
                         className="w-full h-full object-cover"
                         onLoad={() => {
                           console.log(`✅ [材质贴图] ${material.name}贴图加载成功:`, material.textureUrl);
                         }}
                         onError={(e) => {
                           console.error(`❌ [材质贴图] ${material.name}贴图加载失败:`, material.textureUrl);
                           // 如果图片加载失败，显示默认颜色
                           e.currentTarget.style.display = 'none';
                           const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                           if (fallback) fallback.style.display = 'block';
                         }}
                       />
                       {/* 备用颜色块（图片加载失败时显示） */}
                       <div className="w-full h-full rounded-md absolute inset-0" style={{backgroundColor: material.color, display: 'none'}}></div>
                       {selectedMaterial === material.name && <div className="absolute top-1 right-1 bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shadow-lg">✓</div>}
                    </div>
                    <p className="text-sm mt-1">{material.name}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 3 */}
            <div className="mb-6">
              <div className="flex items-baseline gap-2 mb-3">
                <h2 className="text-lg font-extrabold text-gray-900">步骤 3</h2>
                <p className="text-sm text-gray-600">选择颜色</p>
                <span className="text-xs text-gray-400 ml-1">(可选)</span>
              </div>
              <div className="flex flex-wrap gap-3">
                {colors.map(color => (
                  <div 
                    key={color} 
                    onClick={() => {
                      // 切换逻辑：如果点击的是已选中的颜色，则取消选择；否则选择新颜色
                      if (selectedColor === color) {
                        setSelectedColor('');
                      } else {
                        setSelectedColor(color);
                      }
                    }} 
                    className={`w-10 h-10 rounded-lg cursor-pointer transition-all relative ${
                      selectedColor === color 
                        ? 'ring-2 ring-blue-500 ring-offset-2' 
                        : 'ring-1 ring-gray-200 hover:ring-gray-300'
                    }`} 
                    style={{backgroundColor: color}}
                  >
                    {selectedColor === color && (
                      <div className="absolute top-1 right-1 bg-blue-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs">✓</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Step 4 */}
            <div className="mb-8">
              <div className="flex items-baseline gap-2 mb-3">
                <h2 className="text-lg font-extrabold text-gray-900">步骤 4</h2>
                <p className="text-sm text-gray-600">输入提示词</p>
              </div>
                <textarea 
                 value={userPrompt}
                 onChange={handleUserPromptChange}
                    className="w-full h-24 p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition placeholder:text-gray-400 placeholder:opacity-70"
                    placeholder="在这里输入文字描述可快速修改效果图..."
                ></textarea>
               
               {/* 提示词预览 */}
               <div className="mt-3 p-3 bg-gray-50 rounded-lg border">
                 <h3 className="text-sm font-medium text-gray-700 mb-2">🔍 最终提示词预览：</h3>
                 <p className="text-sm text-gray-600 font-mono bg-white p-2 rounded border">
                   {(() => {
                     const previewParts = [];
                     if (selectedMaterial) {
                       previewParts.push(`材质：${selectedMaterial}`);
                     }
                     if (selectedColor) {
                       previewParts.push(`颜色：${selectedColor}`);
                     }
                     if (userPrompt.trim()) {
                       previewParts.push(userPrompt.trim());
                     }
                     return previewParts.join(', ') || '请选择材质、颜色或输入描述...';
                   })()}
                 </p>
               </div>
            </div>

            {/* API Key Input */}
            <div className="mb-6">
              <div className="flex items-baseline gap-2 mb-3">
                <h2 className="text-lg font-extrabold text-gray-900">密钥</h2>
                <p className="text-sm text-gray-600">请输入您的密钥</p>
              </div>
              <div className="relative">
              <input
                  type={showPassword ? "text" : "password"}
                value={apiKey}
                onChange={handleApiKeyChange}
                  className="w-full p-3 pr-12 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white text-black placeholder:text-gray-400 placeholder:opacity-70"
                placeholder="请输入您的密钥"
              />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                >
                  {showPassword ? (
                    /* 眼睛睁开图标 */
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  ) : (
                    /* 眼睛闭合图标 */
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* 按钮组容器 - 智能动态布局 */}
            {console.log('🎯 [动态布局] historyItems数量:', historyItems.length, '| 是否推到底部:', historyItems.length > 0)}
            <div 
              className={`${historyItems.length > 0 ? 'mt-auto' : ''}`}
              style={{
                transition: 'margin-top 0.5s ease-in-out'
              }}
            >
              {/* Generate Button */}
              <button 
                onClick={handleGenerate} 
                disabled={isLoading}
                className={`w-full font-bold py-4 px-6 rounded-full text-lg transition-colors flex items-center justify-center ${
                  isLoading 
                    ? 'bg-gray-400 text-gray-600 cursor-not-allowed' 
                    : 'bg-black text-white hover:bg-gray-800'
                }`}
              >
                {isLoading ? '生成中...' : '立即生成 →'}
              </button>
              
              {/* Error Message */}
              {errorMessage && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">❌ {errorMessage}</p>
                </div>
              )}
              
              <div className="text-center mt-4 text-sm space-y-2">
                <a href="#" className="text-blue-600 hover:underline">AI积分快就会用完. 去购买更多. &rarr;</a>
                <div>
                  <button 
                    onClick={testNetworkConnection}
                    className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-600 px-3 py-1 rounded mx-2"
                  >
                    🔧 测试网络连接
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Results - 更宽的主画布 */}
          <div 
            className="lg:col-span-2 bg-white p-6 rounded-xl relative overflow-hidden" 
            style={{ zIndex: 15 }}
          >
            {/* 内部底部光晕效果 - 位于背景之上，内容之下 */}
            <div 
              className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-3/4 h-24 pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse 60% 30% at center, rgba(128, 246, 253, 0.4) 0%, rgba(128, 246, 253, 0.2) 40%, transparent 80%)',
                filter: 'blur(12px)',
                zIndex: 1
              }}
            ></div>
            {!hasGenerated ? (
              <div className="w-full h-full bg-white rounded-lg flex items-center justify-center p-4 relative" style={{ zIndex: 2 }}>
                {isLoading ? (
                  /* 加载动画 - 增强调试 */
                  <div className="flex flex-col items-center justify-center">
                    {console.log('📵 [UI渲染] 正在显示加载GIF, isLoading:', isLoading)}
                    <img 
                      src="https://img.remit.ee/api/file/CgACAgUAAyEGAASHRsPbAAEDDzFo25LUvx8mtbD0WF6ZEH4CQ0QV1QACOSIAAga54FZ-q9_k9mOrJzYE.gif" 
                      alt="Loading..." 
                      className="w-32 h-32 object-contain"
                      onLoad={() => console.log('🎥 [GIF] 加载动画加载成功')}
                      onError={() => console.error('❌ [GIF] 加载动画加载失败')}
                    />
                    <p className="mt-4 text-gray-600 font-medium">AI正在生成您的设计图片...</p>
                  </div>
                ) : (
                  /* 调整初始展示图尺寸 */
                  <img 
                    src="https://img.remit.ee/api/file/BQACAgUAAyEGAASHRsPbAAEC_4Bo15EdbIeV8o7T4xGL9Nh3rGbayAACoR4AAoMDuFYiIw19ViJvMTYE.png" 
                    alt="Welcome" 
                    className="max-w-sm max-h-80 object-contain"
                  />
                )}
              </div>
            ) : (
               <div className="flex flex-col h-full text-black relative" style={{ zIndex: 2 }}>
                  <div className="flex-shrink-0 mb-4">
                    <h3 className="font-bold text-gray-800">{projectName}</h3>
                    <p className="text-sm text-gray-400">{generationDate}</p>
                  </div>
                  <div className="flex-grow flex gap-4 overflow-hidden">
                    <div className="flex-grow bg-gray-200 rounded-lg flex items-center justify-center relative">
                      {generatedImageUrl ? (
                        <img 
                          src={generatedImageUrl} 
                          alt="Generated Design" 
                          className="max-w-full max-h-full object-contain rounded-lg relative z-10 cursor-pointer hover:shadow-xl transition-shadow duration-200"
                          onClick={(e) => {
                            e.stopPropagation();
                            console.log('📸 [专业灯箱] 主图被点击:', generatedImageUrl);
                            openProfessionalLightbox([generatedImageUrl], 0, '生成的AI图片');
                          }}
                          onError={(e) => {
                            console.error('图片加载失败:', generatedImageUrl);
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <p className="text-gray-500 relative z-10">生成的图片将在这里显示</p>
                      )}
                    </div>
                    <div className="w-20 flex-shrink-0 space-y-3 overflow-y-auto pr-1">
                      {historyItems.map((imageUrl, index) => (
                        <div 
                          key={index}
                          className="w-full aspect-square cursor-pointer relative group"
                          onClick={(e) => {
                            // 双击放大，单击切换
                            if (e.detail === 2) {
                              openLightbox(imageUrl, `历史图片 ${index + 1}`);
                            } else {
                              setGeneratedImageUrl(imageUrl);
                              setActiveThumbnailId(imageUrl);
                            }
                          }}
                          title="单击切换，双击放大预览"
                        >
                          <img 
                            src={imageUrl}
                            alt={`History ${index + 1}`}
                            className={`w-full h-full object-cover rounded-md transition-all ${activeThumbnailId === imageUrl ? 'border-2 border-blue-500' : 'border border-gray-300'}`}
                            onError={(e) => {
                              console.error('历史图片加载失败:', imageUrl);
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                          {activeThumbnailId === imageUrl && (
                            <div className="absolute top-1/2 left-[-14px] -translate-y-1/2 w-0 h-0 
                              border-t-[8px] border-t-transparent
                              border-r-[8px] border-r-blue-500
                              border-b-[8px] border-b-transparent">
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
               </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer - 复刻参考图的底部信息栏 */}
      <footer className="relative z-10 w-full bg-black text-gray-400 py-16 mt-20">
        <div className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-5 gap-8 text-sm">
             <div>
                <h4 className="font-bold text-white mb-4">产品 & 服务</h4>
                <ul>
                <li className="mb-2"><a href="#" className="hover:text-white transition-colors">AI设计软件</a></li>
                <li className="mb-2"><a href="#" className="hover:text-white transition-colors">设计案例</a></li>
                <li className="mb-2"><a href="#" className="hover:text-white transition-colors">模型库</a></li>
                <li className="mb-2"><a href="#" className="hover:text-white transition-colors">创意渲染器</a></li>
                <li className="mb-2"><a href="#" className="hover:text-white transition-colors">企业服务</a></li>
                <li className="mb-2"><a href="#" className="hover:text-white transition-colors">3D建模服务</a></li>
                <li className="mb-2"><a href="#" className="hover:text-white transition-colors">定制化解决方案</a></li>
                </ul>
            </div>
            <div>
                <h4 className="font-bold text-white mb-4">解决方案</h4>
                <ul>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">室内设计师解决方案</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">品牌与电商解决方案</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">教育与科研合作</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">个人用户与爱好者</a></li>
                </ul>
            </div>
            <div>
                <h4 className="font-bold text-white mb-4">为什么选择空间计算</h4>
                <ul>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">空间计算 vs 传统渲染软件</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">空间计算 vs 人工设计流程</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">核心技术优势</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">客户成功案例</a></li>
                </ul>
            </div>
             <div>
                <h4 className="font-bold text-white mb-4">社区</h4>
                <ul>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">灵感画廊</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">学习中心</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">开发者论坛</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">视频教程</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">合作者计划</a></li>
                </ul>
            </div>
             <div>
                <h4 className="font-bold text-white mb-4">下载</h4>
                <ul>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">空间计算 APP</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">iOS版 APP</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">安卓版 APP</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">Windows 客户端</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">Mac 客户端</a></li>
              <li className="mb-2"><a href="#" className="hover:text-white transition-colors">插件下载</a></li>
                </ul>
            </div>
        </div>
         <div className="container mx-auto px-6 mt-12 border-t border-gray-700 pt-8 flex justify-between items-center text-xs">
          <p>&copy; 2024 广东省空间计算科技集团有限公司. All Rights Reserved.</p>
          <p>地址：佛山市南海区大沥镇毅贤路5号广佛智城（六期）天街4号楼3层第150301A号</p>
        </div>
      </footer>
      
      {/* 精美的图片预览灯箱 */}
      {lightboxOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-50 p-4 animate-fadeIn"
          onClick={(e) => {
            console.log('🔍 [灯箱] 背景被点击，关闭预览');
            closeLightbox();
          }}
          style={{
            animation: 'fadeIn 0.3s ease-out'
          }}
        >
          <div className="relative max-w-[90vw] max-h-[90vh] flex flex-col items-center">
            {/* 关闭按钮 */}
            <button
              onClick={closeLightbox}
              className="absolute -top-12 right-0 w-10 h-10 bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-full flex items-center justify-center text-xl font-bold transition-all duration-200 z-10"
              title="关闭预览"
            >
              ×
            </button>
            
            {/* 图片标题 */}
            {lightboxImageTitle && (
              <h3 className="text-white text-lg font-medium mb-4 text-center">
                {lightboxImageTitle}
              </h3>
            )}
            
            {/* 主图片 */}
            <div 
              className="relative bg-white bg-opacity-10 rounded-xl p-4 max-w-full max-h-full backdrop-blur-sm"
              onClick={(e) => {
                e.stopPropagation();
                console.log('🔍 [灯箱] 图片区域被点击，不关闭');
              }}
              style={{
                animation: 'scaleIn 0.3s ease-out'
              }}
            >
              <img
                src={lightboxImageUrl}
                alt={lightboxImageTitle}
                className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
                onLoad={() => {
                  console.log('🔍 [灯箱] 图片加载成功:', lightboxImageUrl);
                }}
                onError={(e) => {
                  console.error('❌ [灯箱] 图片加载失败:', lightboxImageUrl);
                  e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkVycm9yPC90ZXh0Pjwvc3ZnPg==';
                }}
              />
            </div>
            
            {/* 操作提示 */}
            <p className="text-gray-300 text-sm mt-4 text-center opacity-75">
              点击空白区域或按 ESC 键关闭预览
            </p>
          </div>
        </div>
      )}
      
      {/* 专业灯箱组件 - yet-another-react-lightbox */}
      <Lightbox
        open={isLightboxOpen}
        close={closeProfessionalLightbox}
        slides={lightboxImages}
        index={currentImageIndex}
        render={{
          buttonPrev: () => null,
          buttonNext: () => null,
        }}
        controller={{
          closeOnBackdropClick: true,
        }}
      />
    </div>
  );
};
