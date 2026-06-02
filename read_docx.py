#!/usr/bin/env python3
import docx

# 读取Word文档
doc = docx.Document('/workspace/实验报告4.docx')

# 输出文档内容
print("=== 文档内容 ===")
for para in doc.paragraphs:
    if para.text.strip():
        print(para.text)

# 输出表格内容
print("\n=== 表格内容 ===")
for i, table in enumerate(doc.tables):
    print(f"\n表格 {i+1}:")
    for row in table.rows:
        row_text = [cell.text for cell in row.cells]
        print(" | ".join(row_text))
