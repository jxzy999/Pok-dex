#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
宝可梦图片生成器

这个脚本演示如何使用pokemon.py中的图片生成功能
生成4:3比例的超清宝可梦宫格图片

使用方法:
1. 基本用法（使用默认设置）:
   python pokemon.py --generate-image

2. 自定义宫格尺寸（例如400px）:
   python pokemon.py --generate-image --size=400

3. 自定义输出文件名:
   python pokemon.py --generate-image --output=my_pokemon_grid.png

4. 组合使用:
   python pokemon.py --generate-image --size=500 --output=ultra_hd_pokemon.png

注意事项:
- 需要先安装依赖: pip install selenium pillow
- 需要安装Chrome浏览器和ChromeDriver
- 宫格尺寸越大，生成的图片越清晰，但文件也越大
- 推荐尺寸: 300px(默认), 400px(高清), 500px(超清)
"""

import subprocess
import sys
import os

def check_dependencies():
    """
    检查必要的依赖是否已安装
    """
    try:
        import selenium
        import PIL
        print("✓ 依赖库检查通过")
        return True
    except ImportError as e:
        print(f"✗ 缺少依赖库: {e}")
        print("请运行: pip install selenium pillow")
        return False

def check_html_file():
    """
    检查HTML文件是否存在
    """
    if os.path.exists('pokedex_grid.html'):
        print("✓ 找到宫格HTML文件")
        return True
    elif os.path.exists('pokedex.html'):
        print("✓ 找到原始HTML文件，将先生成宫格布局")
        # 先生成宫格布局
        result = subprocess.run([sys.executable, 'pokemon.py', '--grid-only'], 
                              capture_output=True, text=True)
        if result.returncode == 0:
            print("✓ 宫格布局生成成功")
            return True
        else:
            print("✗ 宫格布局生成失败")
            return False
    else:
        print("✗ 未找到HTML文件，请先运行pokemon.py生成数据")
        return False

def generate_image_demo():
    """
    演示图片生成功能
    """
    print("=== 宝可梦超清图片生成器 ===")
    print()
    
    # 检查依赖
    if not check_dependencies():
        return False
    
    # 检查HTML文件
    if not check_html_file():
        return False
    
    print()
    print("选择生成模式:")
    print("1. 标准清晰度 (300px)")
    print("2. 高清 (400px)")
    print("3. 超清 (500px)")
    print("4. 自定义")
    
    try:
        choice = input("请选择 (1-4): ").strip()
        
        if choice == '1':
            size = 300
            output = 'pokemon_standard.png'
        elif choice == '2':
            size = 400
            output = 'pokemon_hd.png'
        elif choice == '3':
            size = 500
            output = 'pokemon_ultra_hd.png'
        elif choice == '4':
            size = int(input("请输入宫格尺寸 (像素): "))
            output = input("请输入输出文件名: ") or 'pokemon_custom.png'
        else:
            print("无效选择，使用默认设置")
            size = 300
            output = 'pokemon_default.png'
        
        print(f"\n开始生成图片...")
        print(f"宫格尺寸: {size}px")
        print(f"输出文件: {output}")
        
        # 调用图片生成功能
        result = subprocess.run([
            sys.executable, 'pokemon.py', '--generate-image',
            f'--size={size}', f'--output={output}'
        ], capture_output=True, text=True)
        
        if result.returncode == 0:
            print("\n✓ 图片生成成功！")
            print(f"文件保存为: {output}")
            
            # 显示文件信息
            if os.path.exists(output):
                file_size = os.path.getsize(output) / (1024 * 1024)  # MB
                print(f"文件大小: {file_size:.2f} MB")
            
            return True
        else:
            print("\n✗ 图片生成失败")
            print("错误信息:")
            print(result.stderr)
            return False
            
    except KeyboardInterrupt:
        print("\n操作已取消")
        return False
    except Exception as e:
        print(f"\n发生错误: {e}")
        return False

if __name__ == "__main__":
    success = generate_image_demo()
    if success:
        print("\n🎉 任务完成！")
    else:
        print("\n❌ 任务失败，请检查错误信息")
        sys.exit(1)