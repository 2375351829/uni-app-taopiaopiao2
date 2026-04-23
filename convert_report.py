#!/usr/bin/env python3
import docx
from docx.shared import Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
import re

# 读取Markdown文件
with open('/workspace/淘票票风格电影购票小程序实验报告.md', 'r', encoding='utf-8') as f:
    content = f.read()

# 创建新的Word文档
doc = docx.Document()

# 设置默认字体
doc.styles['Normal'].font.name = '微软雅黑'
doc.styles['Normal']._element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
doc.styles['Normal'].font.size = Pt(12)

# 处理标题和内容
lines = content.split('\n')
current_level = 0

for line in lines:
    line = line.strip()
    if not line:
        doc.add_paragraph()
        continue
    
    # 处理标题
    if line.startswith('#'):
        level = line.count('#')
        title_text = line.strip('#').strip()
        
        if level == 1:
            # 一级标题
            para = doc.add_heading(title_text, level=0)
            para.alignment = WD_ALIGN_PARAGRAPH.CENTER
            para.runs[0].font.size = Pt(24)
            para.runs[0].font.bold = True
        elif level == 2:
            # 二级标题
            para = doc.add_heading(title_text, level=1)
            para.runs[0].font.size = Pt(18)
            para.runs[0].font.bold = True
        elif level == 3:
            # 三级标题
            para = doc.add_heading(title_text, level=2)
            para.runs[0].font.size = Pt(16)
            para.runs[0].font.bold = True
        elif level == 4:
            # 四级标题
            para = doc.add_heading(title_text, level=3)
            para.runs[0].font.size = Pt(14)
            para.runs[0].font.bold = True
        
        current_level = level
    
    # 处理列表
    elif line.startswith('- '):
        para = doc.add_paragraph(line[2:], style='List Bullet')
        para.paragraph_format.left_indent = Pt(20)
    
    # 处理表格
    elif line.startswith('|'):
        # 检查是否是表格行
        if '|' in line:
            cells = [cell.strip() for cell in line.split('|') if cell.strip()]
            if cells and len(cells) > 1:
                # 检查是否是表头分隔线
                if all('-' in cell for cell in cells):
                    continue
                # 创建表格（如果还没有）
                if not hasattr(doc, 'current_table') or doc.current_table is None:
                    doc.current_table = doc.add_table(rows=1, cols=len(cells))
                    doc.current_table.style = 'Table Grid'
                    # 设置表头
                    for i, cell in enumerate(cells):
                        doc.current_table.cell(0, i).text = cell
                        doc.current_table.cell(0, i).paragraphs[0].runs[0].font.bold = True
                else:
                    # 添加新行
                    row = doc.current_table.add_row()
                    for i, cell in enumerate(cells):
                        if i < len(row.cells):
                            row.cells[i].text = cell
    
    # 处理代码块
    elif line.startswith('```'):
        # 代码块标记，暂时跳过
        pass
    
    # 处理普通文本
    else:
        para = doc.add_paragraph(line)
        para.paragraph_format.space_after = Pt(10)

# 保存文档
doc.save('/workspace/淘票票风格电影购票小程序实验报告.docx')
print('转换完成！')
