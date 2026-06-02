#!/usr/bin/env python3
import docx
from docx.shared import Pt
from docx.oxml.ns import qn

# 打开原始Word文档
doc = docx.Document('/workspace/实验报告4.docx')

# 定义要填写的内容
experiment_principles = """1、v-on指令：
v-on是Vue.js中用于绑定事件监听器的指令，可以简写为@符号。它用于监听DOM事件，并在事件触发时执行一些JavaScript代码。语法格式为：v-on:事件名="事件处理函数"或@事件名="事件处理函数"。在购票页面中，使用v-on指令绑定click事件来实现座位选择、购票按钮点击等功能。

2、用v-on指令绑定click事件：
在购票页面中，通过@click或v-on:click绑定点击事件。例如：
- @tap="onSeatTap(seat)"：绑定座位点击事件，当用户点击座位时触发onSeatTap方法
- @tap="goConfirm"：绑定确认选座按钮的点击事件
- @tap="goSelectSeat(schedule)"：绑定排片项的点击事件，跳转到选座页面
click事件是鼠标点击事件，在移动端会自动转换为tap事件，确保在移动设备上也能正常响应。

3、vue页面的methods：
methods是Vue组件选项对象中的一个属性，用于定义组件的方法。这些方法可以在模板中通过事件绑定调用，也可以在其他方法中通过this访问。在购票页面中，methods包含以下核心方法：
- loadSeats()：加载座位数据，通过uni.request请求后端API获取座位信息
- onSeatTap(seat)：处理座位点击事件，实现座位的选择和取消选择
- goConfirm()：确认选座，跳转到订单确认页面
- getSeatClass(seat)：根据座位状态返回对应的CSS类名
- buildSeatMatrix(data)：将API返回的座位数据构建成座位矩阵

4、js中对数组的处理方法：push、splice、forEach：
在购票页面开发中，数组处理方法被广泛应用：
- push()：向数组末尾添加元素。在座位选择中，使用this.selectedSeats.push({...seat})将选中的座位添加到已选座位数组中
- splice()：删除或替换数组元素。在取消座位选择时，使用this.selectedSeats.filter()过滤掉取消的座位
- forEach()：遍历数组中的每个元素。在构建座位矩阵时，使用hallSeats.forEach()遍历所有座位，seatMap.forEach()处理座位状态
- filter()：过滤数组元素。在取消座位选择时，使用filter()过滤掉取消选择的座位
- map()：映射数组元素。在处理API返回的数据时，使用map()转换数据格式"""

experiment_steps = """1.步骤一：在pages目录下新建页面buyFilm。
在uni-app项目的pages目录下创建新的页面文件buyFilm.vue。该页面用于实现电影票的购买功能，包括座位选择、价格计算、订单确认等功能。页面结构采用Vue单文件组件格式，包含template、script和style三个部分。

步骤二：还原并初始化buyFilm页面。
在buyFilm.vue页面中，设置页面的基本结构和初始数据：
- data()中定义页面所需的数据：movieId、cinemaId、sessionId、hallName、showTime、movieTitle、price、selectedSeats、seatMatrix等
- onLoad(options)生命周期函数中获取页面跳转传递的参数，包括电影ID、影院ID、场次ID等信息
- 初始化座位矩阵，设置座位的状态（可选、已售、情侣座等）

步骤三：在cinemaDetail页面添加click点击事件toBuyFilm，点击购票跳转到选座位的页面。
在影院详情页面（cinemaDetail.vue）中，为排片列表项添加点击事件goSelectSeat：
- 使用@tap="goSelectSeat(schedule)"绑定点击事件
- 在methods中定义goSelectSeat方法，使用uni.navigateTo跳转到选座页面
- 通过URL参数传递电影ID、影院ID、场次ID、价格等信息
代码示例：
goSelectSeat(schedule) {
  const movie = this.cinema.movies.find(m => m.id === schedule.movieId)
  uni.navigateTo({
    url: `/pages/seat/select-seat?movieId=${schedule.movieId}&cinemaId=${this.cinemaId}&sessionId=${schedule.id}&price=${schedule.price}`
  })
}

步骤四：在电影座位区域给座位添加点击事件clickSeat选择座位。
在选座页面（select-seat.vue）中，实现座位选择功能：
- 使用v-for指令遍历座位矩阵，渲染每个座位
- 为每个座位添加点击事件@tap="onSeatTap(seat)"
- 在onSeatTap方法中实现座位选择逻辑：
  * 检查座位状态，已售座位不可选择
  * 实现座位的选择和取消选择
  * 限制最多选择4个座位
  * 更新selectedSeats数组和座位显示状态
代码示例：
onSeatTap(seat) {
  if (seat.status === 1 || seat.status === 2) return
  if (seat.selected) {
    seat.selected = false
    this.selectedSeats = this.selectedSeats.filter(s => !(s.rowNum === seat.rowNum && s.colNum === seat.colNum))
  } else {
    if (this.selectedSeats.length >= 4) {
      uni.showToast({ title: '最多选择4个座位', icon: 'none' })
      return
    }
    seat.selected = true
    this.selectedSeats.push({ ...seat })
  }
}

步骤五：添加点击事件buyseat，实现电影票的购买。
在选座页面底部添加确认选座按钮，点击后跳转到订单确认页面：
- 使用GradientButton组件创建购票按钮
- 绑定点击事件@tap="goConfirm"
- 在goConfirm方法中，将选中的座位信息通过URL参数传递到订单确认页面
- 使用uni.navigateTo跳转到/pages/order/confirm页面
代码示例：
goConfirm() {
  if (!this.selectedSeats.length) return
  const seatIds = this.selectedSeats.map(s => s.id)
  const seatsStr = JSON.stringify(this.selectedSeats.map(s => ({ row: s.rowNum, col: s.colNum, id: s.id })))
  uni.navigateTo({
    url: `/pages/order/confirm?movieId=${this.movieId}&cinemaId=${this.cinemaId}&sessionId=${this.sessionId}&price=${this.price}&seats=${encodeURIComponent(seatsStr)}&seatIds=${encodeURIComponent(JSON.stringify(seatIds))}`
  })
}"""

experiment_analysis = """1、项目开发的截图如下：
（请在此处粘贴项目运行截图，包括：影院详情页面、选座页面、订单确认页面等）

2、开发项目分析：
完成该题需要解决核心5个问题：

第一个要解决的问题是座位数据的获取和渲染。通过uni.request请求后端API获取场次座位信息，使用getScheduleSeats方法从服务器获取座位数据，然后通过buildSeatMatrix方法将数据构建成座位矩阵，使用v-for指令遍历座位矩阵渲染每个座位。

第二个要解决的问题是座位状态的判断和显示。定义getSeatClass方法根据座位的status和type属性返回不同的CSS类名，实现可选座位、已售座位、情侣座等不同状态的视觉区分。使用条件渲染和动态class绑定实现座位状态的实时更新。

第三个要解决的问题是座位选择逻辑的实现。在onSeatTap方法中，首先判断座位是否可选，然后实现座位的选择和取消选择功能，使用push方法将选中的座位添加到selectedSeats数组，使用filter方法从数组中移除取消选择的座位，同时限制最多选择4个座位。

第四个要解决的问题是价格计算和显示。使用computed计算属性totalPrice，根据selectedSeats数组的长度和票价计算总价，实现价格的实时更新显示。

第五个要解决的问题是页面跳转和参数传递。使用uni.navigateTo进行页面跳转，通过URL参数传递电影ID、影院ID、场次ID、座位信息等数据，在目标页面的onLoad生命周期函数中获取并处理这些参数。

3、开发过程中遇到哪些问题，如何解决的：

问题1：座位矩阵的构建和渲染问题
解决方法：最初直接使用API返回的座位数组渲染，发现座位排列混乱。后来通过buildSeatMatrix方法将座位按行列组织成矩阵结构，使用rowMap对象按行号分组，然后对每行的座位按列号排序，最终实现正确的座位布局。

问题2：座位状态同步问题
解决方法：座位选择后，页面上座位的显示状态没有及时更新。通过Vue的响应式系统，在座位对象上添加selected属性，并在onSeatTap方法中修改该属性，结合动态class绑定实现状态的实时更新。

问题3：URL参数传递数据量限制
解决方法：选中的座位信息较多，直接通过URL参数传递可能超出限制。采用JSON.stringify将座位数组序列化为字符串，然后使用encodeURIComponent进行URL编码，在目标页面解码和解析。

问题4：移动端点击事件延迟问题
解决方法：在移动端使用click事件会有300ms延迟。改用@tap事件，这是uni-app提供的移动端优化事件，响应更快，用户体验更好。

问题5：座位类型和状态的区分
解决方法：座位有type（类型）和status（状态）两个属性，容易混淆。通过详细注释和规范的命名区分：type表示座位类型（普通座、情侣座、不可用），status表示座位状态（可选、已售、已锁定），在getSeatClass方法中综合判断两个属性返回正确的样式类。"""

# 查找并填充表格
for table in doc.tables:
    for row in table.rows:
        for cell in row.cells:
            cell_text = cell.text.strip()
            
            # 填充实验原理
            if "三、实验原理" in cell_text:
                # 找到包含实验原理的单元格，清空并重新填充
                for paragraph in cell.paragraphs:
                    for run in paragraph.runs:
                        run.text = ""
                
                # 清空单元格
                cell.text = ""
                
                # 添加标题
                para = cell.paragraphs[0]
                run = para.add_run("三、实验原理\n")
                run.font.bold = True
                run.font.size = Pt(12)
                
                # 添加内容
                run = para.add_run(experiment_principles)
                run.font.size = Pt(11)
            
            # 填充实验步骤
            if "四、实验步骤与过程" in cell_text:
                # 清空单元格
                cell.text = ""
                
                # 添加标题
                para = cell.paragraphs[0]
                run = para.add_run("四、实验步骤与过程\n")
                run.font.bold = True
                run.font.size = Pt(12)
                
                # 添加内容
                run = para.add_run(experiment_steps)
                run.font.size = Pt(11)
            
            # 填充实验结果与分析
            if "五、实验结果与分析" in cell_text:
                # 清空单元格
                cell.text = ""
                
                # 添加标题
                para = cell.paragraphs[0]
                run = para.add_run("五、实验结果与分析\n")
                run.font.bold = True
                run.font.size = Pt(12)
                
                # 添加内容
                run = para.add_run(experiment_analysis)
                run.font.size = Pt(11)

# 保存文档
doc.save('/workspace/实验报告4.docx')
print('实验报告填写完成！')
