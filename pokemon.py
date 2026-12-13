import requests
from bs4 import BeautifulSoup
import sys # 导入 sys 模块以打印错误信息
import time # 导入 time 模块用于延时，避免请求过于频繁
import random # 导入 random 模块用于随机延时
import math # 导入 math 模块用于数学计算
from concurrent.futures import ThreadPoolExecutor, as_completed
from threading import Lock

# 定义请求头，模拟浏览器访问，避免被网站屏蔽
headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
    'Connection': 'keep-alive',
    'Upgrade-Insecure-Requests': '1'
}

# 创建会话对象，复用连接
session = requests.Session()
session.headers.update(headers)

# 全局请求锁和计数器，用于控制请求频率
request_lock = Lock()
last_request_time = [0]  # 使用列表避免nonlocal问题

# 目标网页 URL
url = "https://wiki.52poke.com/wiki/宝可梦列表（按全国图鉴编号）/简单版"

def get_pokemon_image(pokemon_url, max_retries=5):
    """
    获取宝可梦页面中的官方绘图，带重试机制
    
    Args:
        pokemon_url (str): 宝可梦详情页面的URL
        max_retries (int): 最大重试次数
    
    Returns:
        str: 图片URL，如果获取失败返回空字符串
    """
    if not pokemon_url or pokemon_url == "#":
        return ''
    
    for attempt in range(max_retries):
        try:
            # 全局请求频率控制
            with request_lock:
                current_time = time.time()
                time_since_last = current_time - last_request_time[0]
                min_interval = 1.5 + random.uniform(0.5, 1.0)  # 最小间隔1.5-2.5秒
                
                if time_since_last < min_interval:
                    sleep_time = min_interval - time_since_last
                    time.sleep(sleep_time)
                
                last_request_time[0] = time.time()
            
            # 添加随机延时避免请求过于频繁，实现更好的分散
            if attempt > 0:
                # 指数退避算法：每次重试延时翻倍
                exponential_delay = (3 ** attempt) * random.uniform(2, 5)
                print(f"  重试第{attempt}次，等待{exponential_delay:.2f}秒: {pokemon_url}")
                time.sleep(exponential_delay)
            
            # 使用会话对象发送请求，增加超时时间
            response = session.get(
                pokemon_url, 
                timeout=30,
                allow_redirects=True,
                stream=False
            )
            response.raise_for_status()
            response.encoding = 'utf-8'
            
            soup = BeautifulSoup(response.text, 'html.parser')
            
            # 根据用户提供的HTML结构层级查找官方绘图
            # 按照 bodyContent -> mw-content-text -> mw-parser-output -> roundy第1个  -> tbody -> tr第2个的路径
            
            # 首先尝试按照指定的层级结构查找
            body_content = soup.find('div', {'id': 'bodyContent'})
            if body_content:
                mw_content_text = body_content.find('div', {'id': 'mw-content-text'})
                if mw_content_text:
                    mw_parser_output = mw_content_text.find('div', class_='mw-parser-output')
                    if mw_parser_output:
                        roundy_tables = mw_parser_output.find_all('table', class_='roundy')
                        if len(roundy_tables) >= 1:
                            roundy_table = roundy_tables[0]
                            tbody = roundy_table.find('tbody')
                            if tbody:
                                tr_elements = tbody.find_all('tr', recursive=False)
                                # 查找第2个tr元素（索引为1）
                                if len(tr_elements) >= 2:
                                    second_tr = tr_elements[1]  
                                    # 在第2个tr中查找图片
                                    img_tag = second_tr.find('img')
                                    if img_tag and img_tag.get('src'):
                                        img_src = img_tag['src']
                                        # 如果是相对路径，转换为绝对路径
                                        if img_src.startswith('//'):
                                            img_src = 'https:' + img_src
                                        elif img_src.startswith('/'):
                                            img_src = 'https://wiki.52poke.com' + img_src
                                        return img_src
            
            print(f"\n  层级结构查找失败 {pokemon_url}")

            # 如果按照指定层级没找到，则使用备用选择器
            image_selectors = [
                '.roundy tbody tr:nth-child(2) img',  # 直接选择roundy表格第2行的图片
                'table.roundy tbody tr:nth-child(2) img',  # 更具体的roundy表格选择器
                'img[width="300"][height="300"]',  # 300x300的大图
                '.mw-file-element[width="300"]',  # 媒体文件元素，300px宽
                'img[src*=".png"][width="300"]',  # 任何300px宽的PNG图片
                'img[width="300"]',  # 任何300px宽的图片
                'img[width="250"]',  # 250px宽的图片
                'img[width="200"]',  # 200px宽的图片
                'img[width="150"]',  # 150px宽的图片
                'img[src*="Pokedex_ID"]',  # 图鉴ID图片
                'img[alt*="官方绘图"]',
                'img[src*="artwork"]',
                '.infobox img',
                '.pokemon-infobox img',
                'img[alt*="绘图"]',
                'td.roundy-10 img',  # 根据观察到的HTML结构
                'img[src*="Sprite"]'  # Sprite图片（最后选择）
            ]
            
            for selector in image_selectors:
                img_tag = soup.select_one(selector)
                if img_tag and img_tag.get('src'):
                    img_src = img_tag['src']
                    # 如果是相对路径，转换为绝对路径
                    if img_src.startswith('//'):
                        img_src = 'https:' + img_src
                    elif img_src.startswith('/'):
                        img_src = 'https://wiki.52poke.com' + img_src
                    return img_src
            
            # 如果上述选择器都没找到，尝试查找包含特定关键词的图片
            all_imgs = soup.find_all('img')
            for img in all_imgs:
                alt_text = img.get('alt', '').lower()
                src = img.get('src', '')
                # 优先查找包含ID或Sprite的图片
                if (('pokedex' in src.lower() and 'id' in src.lower()) or 
                    'sprite' in src.lower() or 
                    '官方' in alt_text or 
                    'artwork' in src.lower()) and src:
                    if src.startswith('//'):
                        src = 'https:' + src
                    elif src.startswith('/'):
                        src = 'https://wiki.52poke.com' + src
                    return src
                    
            # 如果这次尝试没找到图片，但还有重试机会，则继续
            if attempt < max_retries - 1:
                retry_delay = 2 + random.uniform(1, 3)  # 随机等待2-5秒后重试
                print(f"  未找到图片，{retry_delay:.2f}秒后重试: {pokemon_url}")
                time.sleep(retry_delay)
                continue
            else:
                print(f"  所有尝试均失败，放弃获取图片: {pokemon_url}")
                return ''
                
        except requests.exceptions.RequestException as e:
            error_msg = str(e)
            print(f"  获取图片失败 {pokemon_url}: {error_msg}")
            
            # 如果这是最后一次尝试，返回空字符串
            if attempt == max_retries - 1:
                print(f"  达到最大重试次数，放弃: {pokemon_url}")
                return ''
            
            # 根据错误类型调整重试策略
            if '429' in error_msg or 'Too Many Requests' in error_msg:
                # 429错误：请求过于频繁，使用更长的指数退避
                retry_delay = (5 ** (attempt + 1)) + random.uniform(10, 30)
                print(f"  检测到限流(429)，{retry_delay:.2f}秒后重试: {pokemon_url}")
            elif 'timeout' in error_msg.lower() or 'timed out' in error_msg.lower():
                # 超时错误：适中的重试延时
                retry_delay = 5 + random.uniform(3, 10)
                print(f"  检测到超时，{retry_delay:.2f}秒后重试: {pokemon_url}")
            else:
                # 其他错误：标准重试延时
                retry_delay = 3 + random.uniform(2, 8)
                print(f"  其他错误，{retry_delay:.2f}秒后重试: {pokemon_url}")
            
            time.sleep(retry_delay)
            continue
        except Exception as e:
            # 非网络相关的异常
            print(f"  处理异常 {pokemon_url}: {str(e)}")
            if attempt == max_retries - 1:
                return ''
            time.sleep(2 + random.uniform(1, 3))
            continue
    
    return ''

def get_pokemon_image_with_index(index, pokemon_data_item):
    """
    带索引的宝可梦图片获取函数，用于多线程处理
    
    Args:
        index (int): 宝可梦在列表中的索引
        pokemon_data_item (dict): 包含宝可梦信息的字典
    
    Returns:
        tuple: (索引, 图片URL)
    """
    image_url = get_pokemon_image(pokemon_data_item['href']) if pokemon_data_item['href'] != "#" else ''
    return (index, image_url)

def main():
    """
    主程序函数：执行完整的宝可梦数据爬取和HTML生成流程
    """
    # --- 1. 获取网页内容 ---
    try:
        response = session.get(url, timeout=10) # 使用session对象，增加超时设置
        # 检查请求是否成功 (状态码 200 表示成功)
        response.raise_for_status() 
        # 明确指定编码为 utf-8，确保中文不会乱码
        response.encoding = 'utf-8' 
        html_content = response.text
    except requests.exceptions.RequestException as e:
        print(f"错误：无法获取网页内容。 {e}")
        sys.exit() # 如果网页获取失败，则退出程序

    # 解析 HTML 内容
    soup = BeautifulSoup(html_content, 'html.parser')

    # 调试信息（可选）
    print(f"网页标题: {soup.title.string if soup.title else '无标题'}")
    print(f"网页内容长度: {len(html_content)} 字符")

    # 尝试多种选择器来查找表格
    tables = soup.select('table.wikitable')
    if not tables:
        tables = soup.select('table')
    if not tables:
        tables = soup.find_all('table')

    # 存储所有宝可梦数据的列表
    pokemon_data = []

    # 遍历每个表格并提取数据
    for table in tables:
        # 尝试多种选择器来获取行数据
        rows = table.select('tbody > tr')
        if not rows:
            rows = table.select('tr')
        
        for row in rows:
            # 使用 try-except 块来处理可能出现的格式问题
            try:
                columns = row.find_all('td')
                # 确保行中有足够的列（至少包含编号和名称）
                if len(columns) >= 2:
                    id_number = columns[0].get_text(strip=True)
                    name_cell = columns[1]
                    name = name_cell.get_text(strip=True)
                    
                    # 检查编号是否包含数字（更宽松的检查）
                    if not any(char.isdigit() for char in id_number):
                        continue
                    
                    # 清理编号格式
                    id_clean = id_number.replace('#', '').strip()
                    if not id_clean:
                        continue

                    link_tag = name_cell.find('a')
                    href = "https://wiki.52poke.com" + link_tag['href'] if link_tag else "#"
                    
                    # 先不获取图片，只收集基本信息
                    pokemon_data.append({
                        'id': id_clean, 
                        'name': name, 
                        'href': href,
                        'image_url': ''  # 稍后通过多线程获取
                    })
                        
            except (IndexError, AttributeError) as e:
                # 如果当前行出现问题，跳过并继续
                continue

    print(f"已收集到 {len(pokemon_data)} 个宝可梦基本信息，开始多线程获取图片...")

    # 使用多线程获取图片
    if pokemon_data:
        # 创建线程锁用于进度输出
        progress_lock = Lock()
        completed_count = [0]  # 使用列表来避免nonlocal问题
        
        def update_progress():
            with progress_lock:
                completed_count[0] += 1
                if completed_count[0] % 50 == 0 or completed_count[0] == len(pokemon_data):
                    print(f"已获取 {completed_count[0]}/{len(pokemon_data)} 个宝可梦图片...")
        
        # 使用ThreadPoolExecutor进行多线程处理，进一步降低并发数以减少服务器压力
        with ThreadPoolExecutor(max_workers=3) as executor:
            # 提交所有任务
            future_to_index = {
                executor.submit(get_pokemon_image_with_index, i, pokemon_data[i]): i 
                for i in range(len(pokemon_data))
            }
            
            # 收集结果并按索引顺序更新数据
            for future in as_completed(future_to_index):
                try:
                    index, image_url = future.result()
                    pokemon_data[index]['image_url'] = image_url
                    update_progress()
                except Exception as e:
                    # 如果某个任务失败，继续处理其他任务
                    index = future_to_index[future]
                    pokemon_data[index]['image_url'] = ''
                    update_progress()
        
        print(f"图片获取完成！")

    # 如果没有提取到数据，添加一些示例数据
    if not pokemon_data:
        print("警告：没有提取到宝可梦数据，使用示例数据")
        pokemon_data = [
            {'id': '001', 'name': '妙蛙种子', 'href': 'https://wiki.52poke.com/wiki/妙蛙种子', 'image_url': ''},
            {'id': '002', 'name': '妙蛙草', 'href': 'https://wiki.52poke.com/wiki/妙蛙草', 'image_url': ''},
            {'id': '003', 'name': '妙蛙花', 'href': 'https://wiki.52poke.com/wiki/妙蛙花', 'image_url': ''},
            {'id': '004', 'name': '小火龙', 'href': 'https://wiki.52poke.com/wiki/小火龙', 'image_url': ''},
            {'id': '005', 'name': '火恐龙', 'href': 'https://wiki.52poke.com/wiki/火恐龙', 'image_url': ''},
            {'id': '006', 'name': '喷火龙', 'href': 'https://wiki.52poke.com/wiki/喷火龙', 'image_url': ''},
            {'id': '007', 'name': '杰尼龟', 'href': 'https://wiki.52poke.com/wiki/杰尼龟', 'image_url': ''},
            {'id': '008', 'name': '卡咪龟', 'href': 'https://wiki.52poke.com/wiki/卡咪龟', 'image_url': ''},
            {'id': '009', 'name': '水箭龟', 'href': 'https://wiki.52poke.com/wiki/水箭龟', 'image_url': ''},
            {'id': '010', 'name': '绿毛虫', 'href': 'https://wiki.52poke.com/wiki/绿毛虫', 'image_url': ''}
        ]
    else:
        print(f"成功提取到 {len(pokemon_data)} 个宝可梦数据")

    # --- 3. 生成 HTML 文件 ---
    # 使用 f-string 和 .join() 来构建 HTML，更高效
    rows_html = "\n".join(
        f"""        <tr>
            <td>{p['id']}</td>
            <td><a href="{p['href']}" target="_blank">{p['name']}</a></td>
            <td class="image-cell">
                {f'<img src="{p["image_url"]}" alt="{p["name"]}官方绘图" class="pokemon-image">' if p.get('image_url') and p['image_url'].strip() else '暂无图片'}
            </td>
        </tr>""" for p in pokemon_data
    ) if pokemon_data else "        <tr><td colspan='3'>暂无数据</td></tr>"

    html_output = f"""
<!DOCTYPE html>
<html lang="zh">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>宝可梦全国图鉴</title>
  <style>
    body {{ font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; padding: 20px; background-color: #f9f9f9; }}
    h1 {{ text-align: center; color: #333; }}
    table {{ border-collapse: collapse; width: 100%; max-width: 1200px; margin: 20px auto; box-shadow: 0 2px 10px rgba(0,0,0,0.1); background-color: #fff; }}
    th, td {{ border: 1px solid #ddd; padding: 12px 15px; text-align: center; }}
    th {{ background-color: #e74c3c; color: white; font-weight: bold; }}
    tr:nth-child(even) {{ background-color: #f2f2f2; }}
    tr:hover {{ background-color: #e0e0e0; }}
    a {{ color: #c0392b; text-decoration: none; font-weight: 500; }}
    a:hover {{ text-decoration: underline; }}
    .pokemon-image {{ max-width: 120px; max-height: 120px; width: auto; height: auto; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }}
    .image-cell {{ width: 150px; padding: 8px; }}
  </style>
</head>
<body>
  <h1>宝可梦全国图鉴</h1>
  <table id="pokedex">
    <thead>
      <tr><th>编号</th><th>中文名</th><th>官方绘图</th></tr>
    </thead>
    <tbody>
      {rows_html}
    </tbody>
  </table>
</body>
</html>
"""

    # --- 4. 保存到本地文件 ---
    try:
        with open('pokedex.html', 'w', encoding='utf-8') as file:
            file.write(html_output)
        print("HTML 文件已成功生成: pokedex.html")
    except IOError as e:
        print(f"错误：无法写入文件。 {e}")

    # 生成宫格布局的HTML文件
    try:
        grid_html_content = generate_grid_html(pokemon_data)
        with open('pokedex_grid.html', 'w', encoding='utf-8') as file:
            file.write(grid_html_content)
        print("宫格布局HTML文件已成功生成: pokedex_grid.html")
    except IOError as e:
        print(f"错误：无法写入宫格布局文件。 {e}")

# --- 5. 从现有HTML文件读取数据并生成宫格布局 ---
def parse_existing_html(html_file_path):
    """
    从现有的HTML文件中解析宝可梦数据
    支持两种格式：表格格式(pokedex.html)和宫格格式(pokedex_grid.html)
    
    Args:
        html_file_path (str): HTML文件路径
    
    Returns:
        list: 包含宝可梦信息的列表
    """
    try:
        with open(html_file_path, 'r', encoding='utf-8') as file:
            html_content = file.read()
        
        soup = BeautifulSoup(html_content, 'html.parser')
        pokemon_data = []
        
        # 首先尝试解析宫格格式 (pokedex_grid.html)
        grid_items = soup.find_all('div', class_='pokemon-grid-item')
        if grid_items:
            print(f"检测到宫格格式，解析 {len(grid_items)} 个宝可梦项目...")
            for item in grid_items:
                try:
                    # 提取名称
                    name_element = item.find('div', class_='pokemon-name')
                    name = name_element.get_text(strip=True) if name_element else ''
                    
                    # 提取编号（从pokemon-id中提取，去掉#符号）
                    id_element = item.find('div', class_='pokemon-id')
                    pokemon_id = ''
                    if id_element:
                        id_text = id_element.get_text(strip=True)
                        pokemon_id = id_text.replace('#', '').strip()
                    
                    # 提取图片URL
                    img_element = item.find('img', class_='pokemon-grid-image')
                    image_url = img_element.get('src', '') if img_element else ''
                    
                    if pokemon_id and name:
                        pokemon_data.append({
                            'id': pokemon_id,
                            'name': name,
                            'image_url': image_url
                        })
                except Exception as e:
                    print(f"解析宫格项目时出错: {e}")
                    continue
        else:
            # 尝试解析表格格式 (pokedex.html)
            table = soup.find('table', id='pokedex')
            if table:
                print("检测到表格格式，解析表格数据...")
                tbody = table.find('tbody')
                if not tbody:
                    print("未找到表格主体")
                    return []
                
                rows = tbody.find_all('tr')
                
                for row in rows:
                    try:
                        columns = row.find_all('td')
                        if len(columns) >= 3:
                            # 提取编号（去掉前导零）
                            pokemon_id = columns[0].get_text(strip=True).lstrip('0')
                            if not pokemon_id:  # 如果全是0，保留一个0
                                pokemon_id = '0'
                            
                            # 提取名称
                            name_cell = columns[1]
                            name_link = name_cell.find('a')
                            name = name_link.get_text(strip=True) if name_link else name_cell.get_text(strip=True)
                            
                            # 提取图片URL
                            img_cell = columns[2]
                            img_element = img_cell.find('img', class_='pokemon-image')
                            image_url = img_element.get('src', '') if img_element else ''
                            
                            if pokemon_id and name:
                                pokemon_data.append({
                                    'id': pokemon_id,
                                    'name': name,
                                    'image_url': image_url
                                })
                    except Exception as e:
                        print(f"解析表格行时出错: {e}")
                        continue
            else:
                print("未找到宝可梦数据（既不是表格格式也不是宫格格式）")
                return []
        
        print(f"从HTML文件中解析到 {len(pokemon_data)} 个宝可梦数据")
        return pokemon_data
        
    except FileNotFoundError:
        print(f"错误：找不到文件 {html_file_path}")
        return []
    except Exception as e:
        print(f"读取HTML文件时出错: {e}")
        return []

def generate_grid_from_html(html_file_path='pokedex.html', output_file='pokedex_grid.html'):
    """
    从现有HTML文件生成宫格布局的HTML页面
    
    Args:
        html_file_path (str): 源HTML文件路径
        output_file (str): 输出文件路径
    
    Returns:
        bool: 是否成功生成
    """
    pokemon_data = parse_existing_html(html_file_path)
    
    if not pokemon_data:
        print("未能从HTML文件中获取到宝可梦数据")
        return False
    
    try:
        grid_html_content = generate_grid_html(pokemon_data)
        with open(output_file, 'w', encoding='utf-8') as file:
            file.write(grid_html_content)
        print(f"宫格布局HTML文件已成功生成: {output_file}")
        return True
    except IOError as e:
        print(f"错误：无法写入宫格布局文件。 {e}")
        return False

def generate_grid_html(pokemon_data):
    """
    生成宫格布局的HTML页面
    
    Args:
        pokemon_data (list): 包含宝可梦信息的列表
    
    Returns:
        str: 生成的HTML内容
    """
    # 生成宫格项目的HTML
    grid_items = ""
    for pokemon in pokemon_data:
        # 如果没有图片，使用占位符
        image_html = f'<img src="{pokemon["image_url"]}" alt="{pokemon["name"]}" class="pokemon-grid-image">' if pokemon.get('image_url') and pokemon['image_url'].strip() else '<div class="no-image-placeholder">暂无图片</div>'
        
        grid_items += f"""
        <div class="pokemon-grid-item">
            <div class="pokemon-image-container">
                {image_html}
            </div>
            <div class="pokemon-name">{pokemon['name']}</div>
            <div class="pokemon-id">#{pokemon['id']}</div>
        </div>"""
    
    # 完整的HTML模板
    grid_html = f"""
<!DOCTYPE html>
<html lang="zh">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>宝可梦图鉴 - 宫格布局</title>
    <style>
        * {{
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }}
        
        body {{
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }}
        
        .header {{
            text-align: center;
            margin-bottom: 30px;
        }}
        
        .header h1 {{
            color: white;
            font-size: 2.5rem;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
            margin-bottom: 10px;
        }}
        
        .header p {{
            color: rgba(255,255,255,0.9);
            font-size: 1.1rem;
        }}
        
        .pokemon-grid {{
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 20px;
            max-width: 1400px;
            margin: 0 auto;
        }}
        
        .pokemon-grid-item {{
            background: white;
            border-radius: 15px;
            padding: 20px;
            text-align: center;
            box-shadow: 0 8px 25px rgba(0,0,0,0.15);
            transition: all 0.3s ease;
            cursor: pointer;
        }}
        
        .pokemon-grid-item:hover {{
            transform: translateY(-5px);
            box-shadow: 0 12px 35px rgba(0,0,0,0.2);
        }}
        
        .pokemon-image-container {{
            width: 120px;
            height: 120px;
            margin: 0 auto 15px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            border-radius: 50%;
            overflow: hidden;
        }}
        
        .pokemon-grid-image {{
            max-width: 100px;
            max-height: 100px;
            width: auto;
            height: auto;
            object-fit: contain;
        }}
        
        .no-image-placeholder {{
            color: #999;
            font-size: 0.9rem;
            text-align: center;
        }}
        
        .pokemon-name {{
            font-size: 1.2rem;
            font-weight: 600;
            color: #333;
            margin-bottom: 8px;
            min-height: 1.5em;
        }}
        
        .pokemon-id {{
            font-size: 1rem;
            color: #666;
            font-weight: 500;
            background: #f0f0f0;
            padding: 5px 12px;
            border-radius: 20px;
            display: inline-block;
        }}
        
        .stats {{
            text-align: center;
            margin-top: 30px;
            color: white;
        }}
        
        .stats p {{
            font-size: 1.1rem;
            opacity: 0.9;
        }}
        
        @media (max-width: 768px) {{
            .pokemon-grid {{
                grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
                gap: 15px;
            }}
            
            .pokemon-grid-item {{
                padding: 15px;
            }}
            
            .pokemon-image-container {{
                width: 100px;
                height: 100px;
            }}
            
            .pokemon-grid-image {{
                max-width: 80px;
                max-height: 80px;
            }}
            
            .header h1 {{
                font-size: 2rem;
            }}
        }}
    </style>
</head>
<body>
    <div class="header">
        <h1>🎮 宝可梦图鉴</h1>
        <p>探索神奇的宝可梦世界</p>
    </div>
    
    <div class="pokemon-grid">
        {grid_items}
    </div>
    
    <div class="stats">
        <p>共收录 {len(pokemon_data)} 只宝可梦</p>
    </div>
</body>
</html>
"""
    
    return grid_html



# --- 6. 生成超清图片功能 ---
def generate_grid_image(html_file_path='pokedex_grid.html', output_image_path='pokedex_grid_4k.png', grid_size=300):
    """
    将宫格布局HTML转换为4:3比例的超清图片
    
    Args:
        html_file_path (str): 源HTML文件路径
        output_image_path (str): 输出图片路径
        grid_size (int): 每个宫格的像素尺寸
    
    Returns:
        bool: 是否成功生成图片
    """
    try:
        from selenium import webdriver
        from selenium.webdriver.chrome.options import Options
        from PIL import Image
        import os
        import time
        import math
        
        # 解析HTML文件获取宝可梦数据
        pokemon_data = parse_existing_html(html_file_path)
        if not pokemon_data:
            print("无法从HTML文件获取宝可梦数据")
            return False
        
        total_pokemon = len(pokemon_data)
        print(f"准备为 {total_pokemon} 个宝可梦生成超清图片...")
        
        # 计算4:3比例下的网格布局
        # 目标比例 width:height = 4:3
        # 设每行cols个，每列rows个，则 cols/rows = 4/3
        # 且 cols * rows >= total_pokemon
        
        # 从4:3比例开始计算最佳网格
        best_cols = 0
        best_rows = 0
        min_waste = float('inf')
        
        for rows in range(1, int(math.sqrt(total_pokemon)) + 20):
            cols = math.ceil(rows * 4 / 3)
            if cols * rows >= total_pokemon:
                waste = cols * rows - total_pokemon
                if waste < min_waste:
                    min_waste = waste
                    best_cols = cols
                    best_rows = rows
        
        print(f"最佳网格布局: {best_cols}列 x {best_rows}行 (浪费 {min_waste} 个位置)")
        
        # 计算实际需要的行数，避免多余的空行
        actual_rows = math.ceil(total_pokemon / best_cols)
        if actual_rows < best_rows:
            best_rows = actual_rows
            print(f"优化后网格布局: {best_cols}列 x {best_rows}行")
        
        # 边框大小
        border_size = grid_size // 10
        
        # 计算图片尺寸（包含边框）
        image_width = best_cols * grid_size + 2 * border_size
        image_height = best_rows * grid_size + 3 * border_size
        
        print(f"图片尺寸: {image_width} x {image_height} 像素")
        print(f"图片比例: {image_width/image_height:.2f} (目标4:3 = {4/3:.2f})")
        
        # 生成临时HTML文件用于截图
        temp_html = generate_screenshot_html(pokemon_data, best_cols, best_rows, grid_size)
        temp_html_path = 'temp_grid_screenshot.html'
        
        with open(temp_html_path, 'w', encoding='utf-8') as f:
            f.write(temp_html)
        
        # 配置Chrome选项
        chrome_options = Options()
        chrome_options.add_argument('--headless')  # 无头模式
        chrome_options.add_argument('--no-sandbox')
        chrome_options.add_argument('--disable-dev-shm-usage')
        chrome_options.add_argument('--disable-gpu')
        chrome_options.add_argument(f'--window-size={image_width},{image_height}')
        
        # 使用webdriver-manager自动管理ChromeDriver
        from webdriver_manager.chrome import ChromeDriverManager
        from selenium.webdriver.chrome.service import Service
        
        service = Service(ChromeDriverManager().install())
        driver = webdriver.Chrome(service=service, options=chrome_options)
        
        try:
            # 加载HTML文件
            file_url = f'file://{os.path.abspath(temp_html_path)}'
            driver.get(file_url)
            
            # 等待页面加载完成
            time.sleep(5)
            
            # 获取页面实际内容高度
            actual_height = driver.execute_script("return Math.max(document.body.scrollHeight, document.body.offsetHeight, document.documentElement.clientHeight, document.documentElement.scrollHeight, document.documentElement.offsetHeight);")
            actual_width = driver.execute_script("return Math.max(document.body.scrollWidth, document.body.offsetWidth, document.documentElement.clientWidth, document.documentElement.scrollWidth, document.documentElement.offsetWidth);")
            
            print(f"页面实际尺寸: {actual_width} x {actual_height} 像素")
            
            # 使用实际尺寸设置窗口大小，并增加一些缓冲
            buffer_height = 50  # 增加50像素缓冲
            driver.set_window_size(actual_width, actual_height + buffer_height)
            time.sleep(2)
            
            # 滚动到页面底部确保所有内容加载
            driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
            time.sleep(2)
            
            # 滚动回顶部
            driver.execute_script("window.scrollTo(0, 0);")
            time.sleep(2)
            
            # 使用JavaScript进行全页面截图
            driver.execute_script("document.body.style.overflow = 'visible';")
            time.sleep(1)
            
            # 使用全页面截图方法
            # 获取页面总高度
            total_height = driver.execute_script("return document.body.scrollHeight")
            content_height = driver.execute_script("return document.documentElement.scrollHeight")
            
            # 使用更大的高度确保完整截图
            screenshot_height = max(total_height, content_height, actual_height) + 100
            
            print(f"截图高度设置为: {screenshot_height} 像素")
            
            # 设置窗口宽度为页面宽度，高度为足够大的值
            driver.set_window_size(actual_width, screenshot_height)
            time.sleep(3)
            
            # 截图
            driver.save_screenshot(output_image_path)
            print(f"超清图片已生成: {output_image_path}")
            print(f"页面总高度: {total_height} 像素")
            
            # 验证图片
            img = Image.open(output_image_path)
            print(f"生成图片尺寸: {img.size[0]} x {img.size[1]} 像素")
            
            return True
            
        finally:
            driver.quit()
            # 清理临时文件
            if os.path.exists(temp_html_path):
                os.remove(temp_html_path)
                
    except ImportError as e:
        print(f"缺少必要的库: {e}")
        print("请安装: pip install selenium pillow")
        print("并确保已安装Chrome浏览器和ChromeDriver")
        return False
    except Exception as e:
        print(f"生成图片时出错: {e}")
        return False

def generate_screenshot_html(pokemon_data, cols, rows, grid_size):
    """
    生成用于截图的HTML内容
    
    Args:
        pokemon_data (list): 宝可梦数据列表
        cols (int): 列数
        rows (int): 行数
        grid_size (int): 每个宫格的像素尺寸
    
    Returns:
        str: HTML内容
    """
    # 计算实际需要的行数，避免多余的空行
    actual_rows = math.ceil(len(pokemon_data) / cols)
    if actual_rows < rows:
        rows = actual_rows
    
    # 边框大小
    border_size = grid_size // 10  # 边框为宫格尺寸的1/10
    
    # 生成宫格项目
    grid_items = ""
    for i, pokemon in enumerate(pokemon_data):
        if i >= cols * rows:  # 超出网格范围
            break
            
        image_html = f'<img src="{pokemon["image_url"]}" alt="{pokemon["name"]}" class="pokemon-image">' if pokemon.get('image_url') and pokemon['image_url'].strip() else '<div class="no-image">暂无图片</div>'
        
        grid_items += f"""
        <div class="pokemon-item">
            <div class="image-container">
                {image_html}
            </div>
            <div class="pokemon-name">{pokemon['name']}</div>
            <div class="pokemon-id">#{pokemon['id']}</div>
        </div>"""
    
    # 填充空白位置（只填充当前行的剩余位置）
    remaining_in_last_row = cols - (len(pokemon_data) % cols)
    if remaining_in_last_row < cols:  # 如果最后一行不完整
        for i in range(remaining_in_last_row):
            grid_items += '<div class="pokemon-item empty"></div>'
    
    html_content = f"""
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        * {{
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }}
        
        body {{
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #f5f5f5;
            width: {cols * grid_size + 2 * border_size}px;
            height: {rows * grid_size + 3 * border_size}px;
            padding: {border_size}px;
            margin: 0;
            overflow: visible;
            box-sizing: border-box;
        }}
        
        .grid-container {{
            display: grid;
            grid-template-columns: repeat({cols}, {grid_size}px);
            grid-template-rows: repeat({rows}, {grid_size}px);
            gap: 0;
            width: {cols * grid_size}px;
            min-height: {rows * grid_size}px;
        }}
        
        .pokemon-item {{
            background: white;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: {grid_size//20}px;
            border: 1px solid #ddd;
        }}
        
        .pokemon-item.empty {{
            background: #f8f8f8;
            border: 1px solid #e0e0e0;
        }}
        
        .image-container {{
            width: {grid_size//2}px;
            height: {grid_size//2}px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: {grid_size//20}px;
        }}
        
        .pokemon-image {{
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        }}
        
        .no-image {{
            color: #999;
            font-size: {grid_size//20}px;
            text-align: center;
        }}
        
        .pokemon-name {{
            font-size: {grid_size//15}px;
            font-weight: 600;
            color: #333;
            text-align: center;
            margin-bottom: {grid_size//40}px;
            line-height: 1.2;
        }}
        
        .pokemon-id {{
            font-size: {grid_size//18}px;
            color: #666;
            background: #f0f0f0;
            padding: {grid_size//60}px {grid_size//30}px;
            border-radius: {grid_size//30}px;
        }}
    </style>
</head>
<body>
    <div class="grid-container">
        {grid_items}
    </div>
</body>
</html>
"""
    
    return html_content

# --- 7. 主程序入口 ---
if __name__ == "__main__":
    import sys
    
    # 检查是否有命令行参数指定只生成宫格布局
    if len(sys.argv) > 1 and sys.argv[1] == "--grid-only":
        print("正在从现有HTML文件生成宫格布局...")
        success = generate_grid_from_html()
        if success:
            print("宫格布局生成完成！")
        else:
            print("宫格布局生成失败，请确保pokedex.html文件存在。")
        sys.exit(0)
    
    # 检查是否有命令行参数指定生成超清图片
    elif len(sys.argv) > 1 and sys.argv[1] == "--generate-image":
        print("正在生成4:3比例的超清宝可梦图片...")
        
        # 解析命令行参数
        grid_size = 300  # 默认宫格尺寸
        output_path = 'pokedex_grid_4k.png'  # 默认输出路径
        
        # 解析其他参数
        for i in range(2, len(sys.argv)):
            if sys.argv[i].startswith('--size='):
                try:
                    grid_size = int(sys.argv[i].split('=')[1])
                    if grid_size < 100:
                        print("警告：宫格尺寸过小，设置为最小值100px")
                        grid_size = 100
                except ValueError:
                    print("警告：无效的尺寸参数，使用默认值300px")
            elif sys.argv[i].startswith('--output='):
                output_path = sys.argv[i].split('=')[1]
        
        print(f"宫格尺寸: {grid_size}px")
        print(f"输出路径: {output_path}")
        
        # 智能选择HTML文件
        import os
        html_file = None
        if os.path.exists('pokedex_grid.html'):
            html_file = 'pokedex_grid.html'
            print("使用现有的宫格布局文件: pokedex_grid.html")
        elif os.path.exists('pokedex.html'):
            html_file = 'pokedex.html'
            print("使用原始HTML文件: pokedex.html")
        else:
            print("错误：未找到HTML文件，请先运行程序生成数据")
            sys.exit(1)
        
        success = generate_grid_image(html_file_path=html_file, grid_size=grid_size, output_image_path=output_path)
        if success:
            print("超清图片生成完成！")
        else:
            print("图片生成失败，请检查依赖库是否已安装。")
            print("需要安装: pip install selenium pillow")
            print("并确保已安装Chrome浏览器和ChromeDriver")
        sys.exit(0)
    
    # 执行完整的数据爬取和HTML生成流程
    main()

