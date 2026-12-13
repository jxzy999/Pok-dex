#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
测试get_pokemon_image函数获取皮皮图片的脚本
专门测试按照指定层级结构查找的过程
"""

import requests
from bs4 import BeautifulSoup
import time

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
}

def test_get_pokemon_image_detailed(pokemon_url, max_retries=3):
    """
    详细测试宝可梦图片获取函数，专门针对皮皮页面
    
    Args:
        pokemon_url (str): 宝可梦详情页面的URL
        max_retries (int): 最大重试次数
    
    Returns:
        str: 图片URL，如果获取失败返回空字符串
    """
    print(f"\n=== 开始测试皮皮图片获取 ===")
    print(f"目标URL: {pokemon_url}")
    
    if not pokemon_url or pokemon_url == "#":
        print("❌ URL无效")
        return ''
    
    for attempt in range(max_retries):
        print(f"\n--- 第 {attempt + 1} 次尝试 ---")
        
        try:
            # 添加延时避免请求过于频繁
            time.sleep(0.05)
            print("⏳ 发送HTTP请求...")
            
            response = requests.get(pokemon_url, headers=headers, timeout=15)
            response.raise_for_status()
            response.encoding = 'utf-8'
            print(f"✅ HTTP请求成功，状态码: {response.status_code}")
            
            soup = BeautifulSoup(response.text, 'html.parser')
            print("✅ HTML解析完成")
            
            # 根据用户提供的HTML结构层级查找官方绘图
            print("\n🔍 开始按照指定的层级结构查找图片...")
            print("层级路径: bodyContent -> mw-parser-output -> roundy -> tbody -> tr 第2个")
            
            # 第1步：查找bodyContent
            print("\n步骤1: 查找 bodyContent")
            body_content = soup.find('div', {'id': 'bodyContent'})
            if body_content:
                print("✅ 找到 bodyContent 元素")
                
                # 第2步：直接查找mw-parser-output
                print("\n步骤2: 在 bodyContent 中直接查找 mw-parser-output")
                mw_parser_output = body_content.find('div', class_='mw-parser-output')
                if mw_parser_output:
                    print("✅ 找到 mw-parser-output 元素")
                    
                    # 第3步：查找roundy表格
                    print("\n步骤3: 在 mw-parser-output 中查找 roundy 表格")
                    roundy_tables = mw_parser_output.find_all('table', class_='roundy')
                    print(f"📊 找到 {len(roundy_tables)} 个 roundy 表格")
                    
                    if len(roundy_tables) >= 2:
                        roundy_table = roundy_tables[0]
                        print(f"\n  检查第 0 个 roundy 表格:")
                        
                        # 第4步：查找tbody
                        tbody = roundy_table.find('tbody')
                        if tbody:
                            print("  ✅ 找到 tbody 元素")
                            
                            # 第5步：查找tr元素
                            tr_elements = tbody.find_all('tr', recursive=False)
                            print(f"  📋 找到 {len(tr_elements)} 个 tr 元素")
                            
                            # 查找第2个tr元素（索引为1）
                            if len(tr_elements) >= 2:
                                second_tr = tr_elements[1]
                                print(f"  ✅ 获取第2个 tr 元素 (索引1)")
                                print(second_tr)
                                # 第6步：在第2个tr中查找图片
                                print("  🖼️ 在第2个 tr 中查找图片...")
                                img_tag = second_tr.find('img')
                                if img_tag:
                                    print("  ✅ 找到 img 标签")
                                    img_src = img_tag.get('src')
                                    if img_src:
                                        print(f"  📷 原始图片URL: {img_src}")
                                        
                                        # 检查图片是否为主要的宝可梦图片（通过文件名判断）
                                        if any(keyword in img_src.lower() for keyword in ['clefairy', '035', 'pokemon']):
                                            print(f"  ✅ 确认为皮皮主要图片")
                                            
                                            # 处理相对路径
                                            if img_src.startswith('//'):
                                                img_src = 'https:' + img_src
                                                print(f"  🔧 转换协议相对路径: {img_src}")
                                            elif img_src.startswith('/'):
                                                img_src = 'https://wiki.52poke.com' + img_src
                                                print(f"  🔧 转换域名相对路径: {img_src}")
                                            
                                            print(f"  🎉 层级结构查找成功！最终图片URL: {img_src}")
                                            return img_src
                                        else:
                                            print(f"  ⚠️ 图片不是皮皮主要图片，继续查找...")
                                    else:
                                        print("  ❌ img 标签没有 src 属性")
                                else:
                                    print("  ❌ 第2个 tr 中没有找到 img 标签")
                            else:
                                print(f"  ❌ tr 元素数量不足 (需要至少2个，实际{len(tr_elements)}个)")
                        else:
                            print("  ❌ 没有找到 tbody 元素")
                else:
                    print("❌ 没有找到 mw-parser-output 元素")
            else:
                print("❌ 没有找到 bodyContent 元素")
            
            print("\n⚠️ 层级结构查找失败，尝试备用选择器...")
            
            # 如果按照指定层级没找到，则使用备用选择器
            image_selectors = [
                '.roundy tbody tr:nth-child(2) img',  # 直接选择roundy表格第2行的图片
                'table.roundy tbody tr:nth-child(2) img',  # 更具体的roundy表格选择器
                'img[width="300"][height="300"]',  # 300x300的大图
                '.mw-file-element[width="300"]',  # 媒体文件元素，300px宽
                'img[src*=".png"][width="300"]',  # 任何300px宽的PNG图片
            ]
            
            print("\n🔄 使用备用选择器查找图片:")
            for selector_index, selector in enumerate(image_selectors):
                print(f"\n  备用选择器 {selector_index + 1}: {selector}")
                img_tag = soup.select_one(selector)
                if img_tag and img_tag.get('src'):
                    img_src = img_tag['src']
                    print(f"  📷 找到图片，原始URL: {img_src}")
                    
                    # 如果是相对路径，转换为绝对路径
                    if img_src.startswith('//'):
                        img_src = 'https:' + img_src
                        print(f"  🔧 转换协议相对路径: {img_src}")
                    elif img_src.startswith('/'):
                        img_src = 'https://wiki.52poke.com' + img_src
                        print(f"  🔧 转换域名相对路径: {img_src}")
                    
                    print(f"  🎉 备用选择器查找成功！最终图片URL: {img_src}")
                    return img_src
                else:
                    print("  ❌ 该选择器未找到图片")
            
            print("\n❌ 所有选择器都未找到图片")
            
            # 如果这次尝试没找到图片，但还有重试机会，则继续
            if attempt < max_retries - 1:
                print(f"⏳ 等待1秒后进行第 {attempt + 2} 次重试...")
                time.sleep(1)
                continue
            else:
                print("❌ 已达到最大重试次数，获取失败")
                return ''
                
        except Exception as e:
            print(f"❌ 发生异常: {e}")
            # 如果这是最后一次尝试，返回空字符串
            if attempt == max_retries - 1:
                print("❌ 最后一次尝试失败，返回空字符串")
                return ''
            # 否则等待后重试
            print(f"⏳ 等待1秒后重试...")
            time.sleep(1)
            continue
    
    return ''

def main():
    """
    主函数：测试皮皮图片获取
    """
    print("🧪 皮皮图片获取测试脚本")
    print("=" * 50)
    
    # 测试皮皮页面
    clefairy_url = 'https://wiki.52poke.com/wiki/皮皮'
    result = test_get_pokemon_image_detailed(clefairy_url)
    
    print("\n" + "=" * 50)
    print("📋 测试结果总结:")
    if result:
        print(f"✅ 成功获取皮皮图片: {result}")
    else:
        print("❌ 获取皮皮图片失败")
    print("=" * 50)

if __name__ == '__main__':
    main()