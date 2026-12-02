/* 中文 / English 双语。页面内部仍用中文运行；选择 English 时，屏幕上显示的文字会被自动换成英文。
   语言选择保存在浏览器里。换语言会重新载入页面（登录状态不会丢）。 */
const I18N=(()=>{
const KEY='lang';
let lang='zh';
try{const s=localStorage.getItem(KEY);lang=s||((navigator.language||'').toLowerCase().startsWith('zh')?'zh':'en')}catch(e){}
const CJK=/[㐀-鿿＀-￯　-〿]/;

/* 1) 整段文字完全相同时用这张表 */
const EXACT={
'薪资管理':'Payroll','月度工资单':'Monthly payslips','员工薪资设定':'Salary setup','缴费表（EPF / SOCSO / EIS）':'Contribution tables (EPF / SOCSO / EIS)','计算规则':'Calculation rules','草稿':'Draft','已发布':'Published','应发':'Gross','扣款':'Deductions','实发':'Net pay','提醒':'Warnings','检查 / 修改':'Review / edit','查看':'View','收入':'Earnings','应发合计':'Total earnings','扣款合计':'Total deductions','没有扣款':'No deductions','全部工资单':'All payslips','基本月薪':'Basic salary','津贴':'Allowances','固定扣款':'Fixed deductions','未设定':'Not set','设定':'Set up','工资从':'Wage from','员工缴':'Employee pays','公司缴':'Employer pays','以上':'and above','还没上传':'Not uploaded yet','改用粘贴':'Paste instead','试算一下':'Try a wage','保存这张表':'Save this table','下一步':'Next','名称':'Name','保存修改':'Save changes','去设定':'Set up','调整项':'Adjustment','基本薪水':'Basic salary','加班费':'Overtime pay','缺勤扣款':'Absence deduction','无薪假扣款':'Unpaid leave deduction','迟到扣款':'Late deduction','PCB（所得税）':'PCB (income tax)','工资怎么算':'How pay is calculated',
'通告管理':'Memo management','发布':'Publish','全公司':'Whole company','全部通告':'All memos',
'自动扫描收据':'Auto-scan receipt','拍照扫描':'Take photo & scan','从相册选择':'Choose from gallery','扫描没成功':'Scan failed',
'报销管理':'Claims','全部状态':'All statuses','已批准金额 (RM)':'Approved amount (RM)','待审批金额 (RM)':'Pending amount (RM)','报销单数':'Claim count','报销类别':'Claim categories','收据日期':'Receipt date','收据号码':'Receipt no.','收据金额':'Receipt amount','税额':'GST','可报销金额':'Claimable amount','费用类别':'Claim group','费用项目':'Claim name','工号':'Employee No.',
'新增报销':'New claim','今年报销单数':'Claims this year','待审批':'Pending approval','本月已批准':'Approved this month','今年已批准':'Approved this year',
'考勤数据':'Attendance data','打卡记录':'Clock History','加班申请':'Overtime request','报销':'Claim','工资单':'Payslip','HR 通告':'HR Memo','管理与设置':'Manage & settings','即将推出':'Coming soon','缺席':'Absence','请假':'Leave','实到':'Attended','总工时':'Total hours','加班（已批准）':'Overtime (approved)','系统检测到的超时':'Overtime detected','每日明细':'Daily details','我的排班（未来 14 天）':'My schedule (next 14 days)','超时下班，还没申请加班':'Worked late, no overtime request yet','我的加班申请':'My overtime requests','这个月还没有记录':'No records this month','还没有申请':'No requests yet','申请':'Request','加班':'Overtime',
'入职日期':'Hire date','未填':'Not set','不满 2 年':'Under 2 years','满 2 年':'2+ years','满 5 年':'5+ years','年假（天/年）':'Annual leave (days/yr)','病假（天/年）':'Sick leave (days/yr)','工龄(年)':'Service (yrs)','未填入职日期':'Hire date not set','显示我的团队':'Show my team',
'天数':'Days',
'工号':'Employee No.','请假日历':'Leave calendar','假期余额表':'Leave balance report','批量批准':'Bulk approve','批量拒绝':'Bulk reject','年假总数':'Annual total','年假已用':'Annual used','年假待批':'Annual pending','年假剩余':'Annual left','病假总数':'Sick total','病假已用':'Sick used','病假待批':'Sick pending','病假剩余':'Sick left','其他已休天数':'Other days taken','这一天没有人请假':'No one on leave this day','类型':'Type',
'概览':'Overview','审批':'Approve','历史':'History','请假中心':'Leave','假期余额':'Leave balance','请假日历':'Leave calendar','紧急年假':'Urgent annual leave','无薪假':'Unpaid leave','申请中':'Applied','全选':'Select all','显示全部员工':'Show all employees','其他已休假期':'Other leave taken','当天没有人请假':'No one on leave that day','清除全部':'Clear all','提交申请':'Submit request','确定拒绝':'Confirm reject',
'缺席申请':'Absence request','申请缺席':'Absence','缺席类型':'Absence type','紧急缺席':'Emergency absence','无薪缺席':'Unpaid absence','其他缺席':'Other absence',
'纬度':'Latitude','经度':'Longitude','地图链接':'Map link',
'打卡位置':'Clock-in location','外勤':'Field','外勤：可在任何地方打卡':'Field staff: clock in from anywhere','外勤打卡':'Field clock-in',
'我的头像':'My photo','选择照片':'Choose photo','头像已更新':'Photo updated','移除照片':'Remove photo','图片打不开':'Cannot open this image','上传一张你的照片，会显示在首页，主管和 HR 也看得到。':'Upload a photo of yourself. It shows on your home screen, and supervisors and HR can see it.',
'请假申请':'Leave request','申请请假':'Leave','申请加班':'Overtime','申请补卡':'Make-up punch',
'员工打卡':'Staff Clock-in','HR 考勤后台':'HR Attendance Console','首页':'Home','记录':'History','申请':'Requests','设置':'Settings',
'正常':'Normal','迟到':'Late','早退':'Left early','迟到早退':'Late & left early','缺勤':'Absent','漏打卡':'Missed punch','未到岗':'Not arrived','请假':'On leave','休息':'Rest day','上班中':'Working','未上班':'Not started','未开始':'Upcoming','休息日出勤':'Rest-day work',
'你好':'Hello','快捷功能':'Quick access','打卡记录':'Clock History','我的排班':'My schedule','加班申请':'Overtime request','补卡申请':'Make-up punch request','我的申请':'My requests','主管后台':'Supervisor Console',
'加班':'Overtime','补卡':'Make-up punch','我的账号':'My account','修改密码':'Change password','退出登录':'Log out','办公室打卡范围':'Office clock-in area',
'请看着镜头':'Look at the camera','拍一张自拍作为打卡证明':'Take a selfie as proof of clock-in','取消':'Cancel','拍照打卡':'Take photo & clock','摄像头还没准备好，等一下':'Camera not ready yet, please wait',
'今天班次':"Today's shift",'今天上班':'Clocked in today','今天下班':'Clocked out today','今天已工作':'Worked today','上班':'Clock in','下班':'Clock out','日班':'Day shift','早班':'Early shift','晚班':'Night shift','新班次':'New shift',
'保存':'Save','关闭':'Close','提交':'Submit','批准':'Approve','拒绝':'Reject','确定':'OK','删除':'Delete','编辑':'Edit','导出':'Export','打印':'Print',
'年假':'Annual leave','病假':'Sick leave','事假':'Personal leave','从':'From','到':'To','假别':'Leave type','原因':'Reason','加班日期':'Overtime date','加班多久':'Overtime duration','哪一天':'Which day','补哪一个':'Which punch','上班卡':'Clock-in','下班卡':'Clock-out','应该打卡的时间':'Time you should have clocked',
'周日':'Sun','周一':'Mon','周二':'Tue','周三':'Wed','周四':'Thu','周五':'Fri','周六':'Sat','日':'Sun','一':'Mon','二':'Tue','三':'Wed','四':'Thu','五':'Fri','六':'Sat',
'员工':'Employee','主管':'Supervisor','完成':'Done','部门':'Department','天':'days','实到':'Attended','总工时':'Total hours','出勤率':'Attendance rate','迟到次数':'Late count','缺勤天数':'Absent days','漏打卡':'Missed punch',
'销售部':'Sales','生产部':'Production','财务部':'Finance','人事部':'Human Resources','行政部':'Admin','管理部':'Management','司机':'Driver','安装':'Installer','安装部':'Installation',
'考勤总结':'Attendance Summary','实时监控':'Live Monitor','考勤数据':'Attendance Data','排班表':'Schedule','加班管理':'Overtime','审批流程':'Approvals','主管协助打卡':'Assisted Clock-in','报表':'Reports','人力分析':'Workforce Analytics','员工管理':'Staff',
'全部员工':'All employees','全部部门':'All departments','时间':'Time','类型':'Type','方式':'Method','来源':'Source','备注':'Note','距离':'Distance','人脸':'Face','状态':'Status','班次':'Shift','日期':'Date','内容':'Details','动作':'Action','操作人':'By','名称':'Name','颜色':'Colour','姓名':'Name','邮箱':'Email','角色':'Role','直属主管':'Reports to','在职':'Active','已停用':'Deactivated','本人':'Self','人工修改':'Manually edited','是':'Yes','否':'No','人数':'Headcount',
'上班卡 ':'Clock-in','密码':'Password','设置码':'Setup code','你的名字':'Your name','登录':'Log in','管理员':'Admin','重试':'Retry','重新登录':'Log in again',
'时薪':'Hourly rate','倍率':'Multiplier','纬度':'Latitude','经度':'Longitude','办公室':'Office','暂无':'None','没有':'None','本周':'This week','工时':'Hours','今天':'Today','月度考勤总表':'Monthly attendance summary','迟到早退明细':'Late / early-leave details','加班报表':'Overtime report','缺勤/请假/漏卡明细':'Absence / leave / missed-punch details',
'待我审批':'Awaiting my approval','全部申请':'All requests','原始打卡记录':'Raw clock records','每日汇总':'Daily summary','修改日志':'Edit log','上一周':'Previous week','下一周':'Next week'
};

/* 2) 句子/词组：在一段文字里按"长的先换"替换 */
const PH=[
['发布草稿（','Publish drafts ('],['生成这个月的工资单草稿','Generate this month’s draft payslips'],['重新生成草稿','Regenerate drafts'],['实发合计 (RM)','Total net pay (RM)'],['有提醒的草稿','Drafts with warnings'],
['流程：先在「员工薪资设定」填好每个人的月薪 → 上传「缴费表」 → 点「生成草稿」，系统按考勤、加班、请假、报销自动算 → 你逐份检查、需要的话修改 → 点「发布」，员工才看得到。已发布的不能再改。重新生成只会替换草稿，不会动已发布的。','Steps: set each person’s salary under “Salary setup” → upload the contribution tables → click “Generate drafts” (the system works out pay from attendance, overtime, leave and claims) → review and edit each draft → click “Publish” so staff can see them. Published payslips cannot be changed. Regenerating only replaces drafts.'],
['还没有设定月薪（不会生成工资单）：','No salary set yet (no payslip will be generated): '],['这个月还没有工资单，点上面的按钮生成。','No payslips for this month yet. Use the button above to generate them.'],
['每位员工的基本月薪、固定津贴、固定扣款（例如预支）、要不要缴 EPF / SOCSO / EIS，以及每月的 PCB（所得税）金额。这些资料只有 HR 看得到。','Each employee’s basic salary, fixed allowances, fixed deductions (e.g. advances), whether they pay EPF / SOCSO / EIS, and their monthly PCB (income tax). Only HR can see this.'],
['固定津贴（每个月都有，例如交通津贴）','Fixed allowances (every month, e.g. transport allowance)'],['固定扣款（每个月都扣，例如预支还款）','Fixed deductions (every month, e.g. advance repayment)'],['＋ 加津贴','+ Add allowance'],['＋ 加扣款','+ Add deduction'],['＋ 加一项收入','+ Add an earning'],['＋ 加一项扣款','+ Add a deduction'],['要缴 EPF','Pays EPF'],['要缴 SOCSO','Pays SOCSO'],['要缴 EIS','Pays EIS'],['基本月薪 RM','Basic salary RM'],['每月 PCB（所得税）RM','Monthly PCB (income tax) RM'],['公司另外缴纳：','Employer also pays: '],['公司另外缴纳（不从你的工资扣）','Employer also pays (not deducted from your pay)'],['实发：','Net pay: '],
['把 EPF、SOCSO、EIS 的缴费表上传到这里（Excel、CSV，或者直接粘贴表格内容）。系统会按每个人的工资落在哪一档，自动扣员工那一份，并记下公司缴纳的那一份。三张表分开上传。','Upload the EPF, SOCSO and EIS contribution tables here (Excel, CSV, or paste the table). The system finds each person’s wage bracket, deducts the employee share and records the employer share. Upload the three tables separately.'],
['EPF 缴费表','EPF table'],['SOCSO 缴费表','SOCSO table'],['EIS 缴费表','EIS table'],['只显示前 4 档','Showing the first 4 brackets only'],['输入一个月工资','Enter a monthly wage'],['没表','no table'],['超出范围','out of range'],
['请对一下每一列是什么','check what each column is'],['工资「从」那一列','“Wage from” column'],['工资「到」那一列','“Wage to” column'],['如果「从-到」在同一列（例如 30.01 - 40.00）','If from–to is in one column (e.g. 30.01 - 40.00)'],['员工缴的那一列','Employee contribution column'],['公司缴的那一列','Employer contribution column'],['（没有）','(none)'],['（请选择）','(choose)'],['预览前 6 档：','Preview of the first 6 brackets:'],['还没有读到内容，请调整上面的列','Nothing read yet. Please adjust the columns above.'],['导入','Import'],['粘贴 ','Paste '],['把表格内容（包括表头）粘贴到这里','Paste the table here (including the header row)'],['表里没有内容','The table is empty'],['读取 Excel 的工具下载失败','Could not load the Excel reader'],
['EPF 员工扣 %','EPF – employee deduction %'],['EPF 公司出 %（一般员工）','EPF – employer % (regular staff)'],['EPF 公司出 %（特别比例的员工）','EPF – employer % (special-rate staff)'],['套用特别比例的员工：','Staff on the special rate:'],['EPF（员工）','EPF (employee)'],['EPF（公司缴纳）','EPF (employer)'],['，进位到整数',', rounded up to whole RM'],['每月按几天算日薪（马来西亚常用 26）','Days per month for daily pay (26 is common in Malaysia)'],['这份工资单已经发布，不能再修改','This payslip is already published and cannot be changed'],['正常日加班倍数','Overtime multiplier (normal days)'],['休息日出勤的加班倍数','Overtime multiplier (rest-day work)'],['缺勤（没打卡也没请假）要扣当天日薪','Deduct a day’s pay for absence (no clock-in, no leave)'],['无薪假、无薪缺席要扣当天日薪','Deduct a day’s pay for unpaid leave / unpaid absence'],['加班费直接按打卡时间自动算（不用等加班申请批准）','Calculate overtime pay automatically from clock-in/out times (no need to wait for OT approval)'],['迟到要按分钟扣钱','Deduct pay for lateness by the minute'],
['小时工资 = 基本月薪 ÷ 天数 ÷ 8（如果在「员工管理」里填了某人的时薪，就用他的时薪）。日薪 = 基本月薪 ÷ 天数。公共假期的加班倍数目前没有单独处理，请在草稿里手动调整。','Hourly pay = basic salary ÷ days ÷ 8 (if an hourly rate is set for someone under Staff, that rate is used). Daily pay = basic salary ÷ days. Public-holiday overtime is not handled separately; adjust it manually in the draft.'],
['发布后员工马上能在手机上看到，而且发布后不能再修改。确定吗？','Staff will see it on their phones immediately, and it cannot be changed after publishing. Continue?'],['删除这份草稿','Delete this draft'],['删除后可以重新生成。确定吗？','You can regenerate it afterwards. Continue?'],['只有 HR 可以管理薪资','Only HR can manage payroll'],['草稿','Draft'],
['还没有设定基本月薪','Basic salary not set yet'],['（员工）',' (employee)'],['（公司缴纳）',' (employer)'],['还没有工资单。HR 发布后会显示在这里。','No payslips yet. They appear here once HR publishes them.'],['打印 / 存为 PDF','Print / save as PDF'],['工资单','payslip'],['休息日','rest day'],
['全公司','Whole company'],
['发布新通告','Post a new memo'],['已发布的通告','Posted memos'],['还没有发布过通告','No memos posted yet'],['还没有通告','No memos yet'],['发给谁','Send to'],['标题','Title'],['内容','Content'],['置顶（显示在最前面）','Pin (show first)'],['附件（可不填，图片或 PDF，最多 3 个）','Attachments (optional, images or PDF, up to 3)'],['看谁没读','Who has not read'],['还没读的人','Not yet read'],['所有人都读过了 👍','Everyone has read it 👍'],['删除这条通告','Delete this memo'],['确定要删除吗？员工就看不到它了。','Delete it? Staff will no longer see it.'],['请填写标题','Please enter a title'],['只有 HR 可以发布通告','Only HR can post memos'],['已发布','Posted'],['附件加载中…','Loading attachments…'],['打开 PDF 附件','Open PDF attachment'],['打开 PDF','Open PDF'],['附件太大，请少选几个，或选小一点的文件','Attachments too large; choose fewer or smaller files'],['文件打不开','Cannot open this file'],['✅ 已读','Read'],['已读','Read'],
['拍一张清楚、平整的收据，系统会自动填写日期、收据号码、金额和税额。请核对后再提交。','Take a clear, flat photo of the receipt. The date, receipt no., amount and GST are filled in automatically. Please check them before submitting.'],['正在读取照片…','Reading the photo…'],['正在识别…','Recognising…'],['第一次使用，正在加载识别工具（约 10 MB），请稍候…','First use: loading the scanner (about 10 MB), please wait…'],['没有读到有用的内容，请重拍一张更清楚的，或者自己填写。','Nothing useful was read. Please retake a clearer photo, or fill it in yourself.'],['识别工具下载失败，请检查网络','Could not load the scanner, please check the network'],
['费用类别 › 费用项目','Claim group › Claim name'],['这个月没有报销单','No claims this month'],['报销明细','Claims detail'],['每一行是一个费用类别，冒号后面是这个类别下的费用项目，用逗号隔开。员工报销时从这里选择。','Each line is a claim group; after the colon, list its items separated by commas. Employees choose from these when claiming.'],['保存报销类别','Save claim categories'],['至少要有一个费用类别','At least one claim group is required'],
['费用类别','Claim group'],['费用项目','Claim name'],['收据日期','Receipt date'],['收据号码','Receipt no.'],['收据金额（税前）RM','Receipt amount (before GST) RM'],['税额 GST RM','GST amount RM'],['可报销金额 RM','Claimable amount RM'],['备注（可不填）','Remarks (optional)'],['备注：','Remarks: '],['附件（收据照片）','Attachment (receipt photo)'],['拍收据','Scan receipt'],['提交报销','Submit claim'],['新增报销','New claim'],['按类别（今年，含待审批）','By category (this year, incl. pending)'],['还没有报销记录','No claims yet'],['请填写收据号码','Please enter the receipt number'],['请填写收据金额','Please enter the receipt amount'],['请填写可报销金额','Please enter the claimable amount'],['金额不对','Invalid amount'],['可报销金额不能超过收据金额加税额','Claimable amount cannot exceed receipt amount plus GST'],['收据日期不能是将来','Receipt date cannot be in the future'],['这张收据已经报销过了（同一个收据号码和金额）','This receipt has already been claimed (same receipt number and amount)'],['没有需要审批的报销单 🎉','No claims to approve 🎉'],['找不到报销单','Claim not found'],['这张报销单现在不需要你审批','This claim does not need your approval now'],
['交通费','Transport'],['招待费','Entertainment'],['医药费','Medical'],['办公费用','Office expenses'],['差旅费','Travel'],['其他费用','Other expenses'],['油费','Fuel'],['停车费','Parking'],['过路费','Toll'],['公共交通','Public transport'],['客户招待','Client entertainment'],['员工聚餐','Staff meal'],['门诊','Clinic visit'],['药费','Medicine'],['文具','Stationery'],['电话/网络','Phone / internet'],['住宿','Accommodation'],['机票/车票','Flight / ticket'],['津贴','Allowance'],['其他','Other'],
['提交报销申请，查看报销额度和进度。','Submit expense claims and track your claim balance and progress.'],['每个月在这里查看自己的工资单。','View your payslip here every month.'],['公司和 HR 发布的通告会显示在这里。','Notices from the company and HR will appear here.'],['‹ 首页','‹ Home'],
['入职日期（用来按工龄计算年假、病假）','Hire date (used to work out leave by years of service)'],['年假、病假的天数，按入职年数计算（默认是马来西亚法定标准，可以按你们公司的规定修改）。要先在「员工管理」里填每位员工的入职日期。','Annual and sick leave days depend on years of service (defaults follow the Malaysian statutory minimum; change them to match your company policy). Fill in each employee’s hire date under Staff first.'],['HR 还没有填你的入职日期，暂时按工龄不满 2 年计算','HR has not entered your hire date yet, so under-2-years rules apply for now'],
['假期余额表','Leave balance report'],
['工号（员工编号，可不填）','Employee No. (optional)'],['年假天数（每年）','Annual leave days (per year)'],['病假天数（每年）','Sick leave days (per year)'],['橙色数字 = 当天请假（含申请中）的人数。点一天看名单。','Orange number = people on leave that day (including pending). Click a day to see the list.'],['没有人请假','No one on leave'],['请先勾选要处理的申请','Please tick the requests first'],['批量批准','Bulk approve'],['批量拒绝','Bulk reject'],
['紧急缺席','Emergency absence'],['无薪缺席','Unpaid absence'],['其他缺席','Other absence'],['紧急年假','Urgent annual leave'],['无薪假','Unpaid leave'],
['天剩余','days left'],['全年','Total'],['已用','used'],['待批准','pending'],['附件太大','Attachment too large'],['请少选几张，或选小一点的照片','Please choose fewer or smaller photos'],['附件（可不填，例如医生证明）','Attachment (optional, e.g. medical certificate)'],['附件','Attachment'],['批准','Approve'],['拒绝','Reject'],['例如：发烧，需要休息','e.g. Fever, need rest'],['读取失败','Could not load'],['请先勾选','Please select first'],['在要处理的申请前面打勾','Tick the requests you want to process'],['还没有请假记录','No leave records yet'],['没有附件','No attachment'],['没有需要审批的申请 🎉','Nothing to approve 🎉'],['这个工号已经有人用了','This employee number is already in use'],['图片打不开','Cannot open this image'],
['不限位置','any location'],
['上班请在公司打卡，下班可在任何地方','Clock in at the company; clock out from anywhere'],['上班要在公司范围内打卡，下班可以在任何地方打卡（系统会记录你打卡时的位置）。','Clock in within the company area; you can clock out from anywhere. Your location is recorded.'],['只能在公司范围内打卡','Company area only'],['上班要在公司，下班可以在任何地方','Clock in at the company, clock out anywhere'],['上班、下班都可以在任何地方','Clock in and out from anywhere'],['只能在公司','Company only'],['上班在公司，下班不限','In: company, Out: anywhere'],['上下班都不限','In and out: anywhere'],
['星期六从哪一天开始算工作日（留空 = 星期六休息）','Saturday counts as a working day from (leave empty = Saturday is a rest day)'],
['你是外勤人员，可以在任何地方打卡（系统会记录你打卡时的位置）。','You are field staff and can clock in from anywhere. Your location is recorded when you clock in.'],['可以在任何地方打卡（外勤，如安装工、司机）','Can clock in from anywhere (field staff, e.g. installers, drivers)'],['在地图上查看打卡位置','View clock-in location on map'],['外勤','Field'],
['头像照片（可不填）','Profile photo (optional)'],['图片格式不对','Invalid image format'],
['日班','Day shift'],['早班','Early shift'],['晚班','Night shift'],['新班次','New shift'],
['＋ ','+ '],['＋','+'],['⬇ 导出 Excel(CSV)','⬇ Export to Excel (CSV)'],['导出 Excel(CSV)','Export to Excel (CSV)'],['导出','Export'],['手机没电','Phone out of battery'],
['工时(h)','Hours (h)'],['上一周','Previous week'],['下一周','Next week'],['待我审批','Awaiting my approval'],['全部申请','All requests'],
['年假','Annual leave'],['病假','Sick leave'],['事假','Personal leave'],
['未上班','not started'],['未到岗','not arrived'],['上班中','working'],['休息日出勤','rest-day work'],['迟到早退','late & left early'],['漏打卡','missed punch'],['缺勤','absent'],['未开始','upcoming'],['正常','normal'],['今天','today '],['销售部','Sales'],['生产部','Production'],['财务部','Finance'],['人事部','Human Resources'],['行政部','Admin'],['管理部','Management'],
['应出勤','Scheduled days'],['时薪(RM)','Hourly (RM)'],['人脸','Face'],['语言 / Language','Language'],
['周日','Sun'],['周一','Mon'],['周二','Tue'],['周三','Wed'],['周四','Thu'],['周五','Fri'],['周六','Sat'],['打印','Print'],['发送','Send'],

['你好，','Hello, '],['办公室未设定（去设置里设定）','Office not set (go to Settings)'],['今天请假','On leave today'],['今天休息 😴','Day off today 😴'],['已上班，下班时再点一次','Clocked in. Tap again when you finish work.'],['还没上班打卡','Not clocked in yet'],
['点红色按钮：下班打卡','Tap the red button to clock out'],['点橙色按钮：上班打卡（定位 + 自拍）','Tap the orange button to clock in (location + selfie)'],
['打卡自拍','Clock-in selfie'],['没有打卡记录，可以提交补卡申请','No punches. You can submit a make-up punch request.'],['没有打卡记录','No punches'],['还没有打卡记录','No clock records yet'],['还没有申请','No requests yet'],
['主管协助','Supervisor-assisted'],['人工修改','Manually edited'],['补卡','make-up punch'],['人工','Manual'],['GPS定位','GPS'],['定位','location'],
['新密码（至少8位）','New password (at least 8 characters)'],['新密码（至少 8 位）','New password (at least 8 characters)'],['新密码','New password'],['密码太短','Password too short'],['至少8位','At least 8 characters'],['密码至少8位','Password must be at least 8 characters'],['密码至少 8 位','Password must be at least 8 characters'],['密码已修改','Password changed'],['没成功','Failed'],
['打不开','Cannot open'],['日期不对','Invalid date'],['结束日期不能早于开始日期','End date cannot be before start date'],['已提交','Submitted'],['提交没成功','Could not submit'],['请填写原因','Please enter a reason'],['例如：忘记打卡','e.g. forgot to clock'],['忘记打卡','Forgot to clock'],
['这个浏览器不支持定位','This browser does not support location'],['你没有允许定位，请在浏览器里打开定位权限','You did not allow location access. Please turn it on in your browser'],['暂时拿不到位置，请到信号好的地方再试','Cannot get your location. Please try again where the signal is better'],
['你今天请假，不需要打卡','You are on leave today, no need to clock in'],['HR 还没有设定办公室位置，暂时不能打卡。','HR has not set the office location yet, so clocking in is not available.'],['HR 还没有设定办公室位置，暂时不能打卡','HR has not set the office location yet, so clocking in is not available'],
['正在定位…','Locating…'],['正在提交…','Submitting…'],['已取消打卡','Clock-in cancelled'],['人脸已验证','Face verified'],['已拍照记录','Photo recorded'],['打卡没成功','Clock-in failed'],
['打不开摄像头，请允许浏览器使用摄像头','Cannot open the camera. Please allow camera access'],['没看到人脸，请正对镜头再拍','No face detected. Please face the camera and try again'],
['WiFi 打卡','Wi-Fi clock-in'],['网页读不到WiFi名称，需要做成手机App才能用','A web page cannot read the Wi-Fi name. This needs a mobile app.'],['这台手机/浏览器不支持（安卓 Chrome 才行）','Not supported on this phone/browser (Android Chrome only)'],['NFC 打卡','NFC clock-in'],['请把手机靠近打卡贴纸','Hold your phone near the clock-in tag'],['NFC 没打开','NFC is off'],
['点任意一行，查看这个人整月的日历','Click any row to see that person’s monthly calendar'],['已批准加班(小时)','Approved overtime (h)'],['应出勤(天)','Scheduled (days)'],['迟到(次/分钟)','Late (times / min)'],['总工时(h)','Total hours (h)'],['加班(h)','Overtime (h)'],['出勤率','Attendance rate'],['早退','Left early'],['缺勤','Absent'],['请假','Leave'],
['考勤日历','attendance calendar'],['你是普通员工，没有后台权限','You are a regular employee and do not have console access'],['请在右上角"登录身份"换成主管（例如 Daniel Lim）或 HR（Shannie Lee）。','Please log in with a supervisor or HR account.'],['回员工手机端','Back to the staff app'],['员工手机端','Staff app'],['改密码','Change password'],['退出登录','Log out'],
['每10秒自动刷新','Auto-refresh every 10 s'],['现在','now'],['今日应到','Due today'],['已到岗','Arrived'],['今日状态','Today’s status'],['方式/距离','Method / distance'],['异常提醒','Alerts'],['今天一切正常 👍','All normal today 👍'],['最新打卡动态','Latest clock activity'],
['所有对考勤记录的修改都会留下痕迹','Every change to attendance records is logged'],['暂时没有修改记录','No edits yet'],['每日考勤汇总','Daily attendance summary'],['迟到分','Late min'],['早退分','Early min'],['打卡原始记录','Raw clock records'],['距离米','Distance m'],['新增一条记录','Add a record'],
['修改、删除都需要填写原因，并会记入"修改日志"','Edits and deletions need a reason and are written to the Edit log'],['编辑打卡记录','Edit clock record'],['新增打卡记录','Add clock record'],['原因（必填，会记录下来）','Reason (required, will be logged)'],['例如：员工忘记打卡，已核实','e.g. Employee forgot to clock, verified'],['时间不对','Invalid time'],['删除这条打卡记录','Delete this clock record'],['为什么要删除？（必填，会记入修改日志）','Why delete it? (required, logged)'],
['选择后自动保存。蓝色底 = 与默认不同（手动调整过）','Saved automatically. Blue = changed from default.'],['整周套用：','Apply to the whole week: '],['选择班次…','Choose shift…'],['(周一至周五)','(Mon–Fri)'],['班次设定','Shift settings'],['新增班次','Add shift'],['修改班次时间会影响迟到/早退的计算','Changing shift times affects late / early-leave calculations'],
['系统检测到的超时(小时)','Overtime detected (h)'],['待审批加班单','Pending OT requests'],['加班费估算(RM)','Estimated OT pay (RM)'],['待审批的加班申请','Pending overtime requests'],['每人加班统计（加班费按时薪 × ','Overtime per person (pay = hourly rate × '],[' 倍估算）',' estimate)'],['系统检测超时(h)','Detected OT (h)'],['已批准(h)','Approved (h)'],['未批准(h)','Unapproved (h)'],['估算加班费(RM)','Est. OT pay (RM)'],
['超时下班，但没提交加班申请','Worked past shift end with no overtime request'],['下班时间','Clock-out time'],['超时','Over by'],['已批准','Approved'],['未批准','Not approved'],['已拒绝','Rejected'],['待主管审批','Awaiting supervisor approval'],['待HR审批','Awaiting HR approval'],['提交于','Submitted'],['提交','Submit'],
['拒绝申请','Reject request'],['拒绝原因（可不填）','Reason for rejecting (optional)'],['没有需要处理的申请 🎉','Nothing to review 🎉'],
['审批规则：加班 → 主管批准即可；请假、补卡 → 主管批准后，再交 HR 终审。主管自己的申请直接交 HR。补卡批准后，系统会自动补上那条打卡记录。','Approval rules: overtime needs supervisor approval only. Leave and make-up punches need supervisor approval, then final HR approval. A supervisor’s own requests go straight to HR. Once a make-up punch is approved, the clock record is added automatically.'],
['替员工打卡','Clock in for an employee'],['员工手机没电、忘带手机、定位出问题时，由主管代打。记录会标明"主管协助"并写明原因，HR 可以追溯。','Use this when an employee’s phone is dead, forgotten or location fails. The record is marked "Supervisor-assisted" with the reason, so HR can trace it.'],['原因（必填）','Reason (required)'],['例如：手机没电','e.g. Phone out of battery'],['确认协助打卡','Confirm assisted clock-in'],['最近的协助打卡','Recent assisted clock-ins'],['协助','assisted by'],['没有可协助的员工','No employees to assist'],['已协助打卡','Assisted clock-in recorded'],
['月度考勤总表','Monthly attendance summary'],['迟到次','Late times'],['迟到分钟','Late minutes'],['早退次','Early times'],['检测超时h','Detected OT h'],['批准加班h','Approved OT h'],['加班费RM','OT pay RM'],['时薪RM','Hourly RM'],['迟到分','Late min'],['总工时h','Total h'],['加班h','OT h'],['工时h','Hours h'],['这个月没有符合的记录','No matching records this month'],
['缺勤/请假/漏卡明细','Absence / leave / missed-punch details'],['迟到早退明细','Late / early-leave details'],['缺勤请假漏卡明细','Absence / leave / missed-punch details'],['加班报表','Overtime report'],['假别','Leave type'],
['在职人数','Headcount'],['平均出勤率','Avg attendance rate'],['人均日工时(h)','Avg daily hours (h)'],['人均加班(h)','Avg overtime / person (h)'],['迟到率','Late rate'],['自动洞察','Automatic insights'],['数据还不够','Not enough data yet'],['各部门出勤率','Attendance rate by department'],['各部门加班小时','Overtime hours by department'],['每日出勤率走势','Daily attendance trend'],['一周中哪天最容易迟到','Which weekday has the most lateness'],['各部门人数 / 加班费(RM)','Headcount / OT pay (RM) by department'],['迟到时间最长 Top5','Most late minutes – Top 5'],['加班最多 Top5','Most overtime – Top 5'],['数据不足','Not enough data'],
['出勤率最低的部门是','Lowest attendance rate:'],['加班最多的是','Most overtime:'],['迟到最容易发生在','Lateness most often happens on'],['加班费','OT pay'],['部门','Department'],['迟到次','Late times'],
['办公室打卡范围','Office clock-in area'],['员工只有在这个范围内，才能用手机定位打卡。','Employees can only clock in by phone location within this area.'],['多少米内可打卡','Allowed distance (m)'],['用我现在的位置','Use my current location'],['办公室名称','Office name'],['考勤规则','Attendance rules'],['迟到/早退宽限（分钟）','Late / early grace (minutes)'],['超过多少分钟才算加班','Minutes past shift end before overtime counts'],['加班费倍率','Overtime pay multiplier'],['登录邮箱：','Login email: '],['修改我的密码','Change my password'],
['拿不到位置，请允许浏览器定位','Cannot get location. Please allow location in your browser'],['请填写位置，或点"用我现在的位置"','Enter a location or tap "Use my current location"'],['已保存','Saved'],
['只有 HR 可以管理员工账号','Only HR can manage staff accounts'],['新增员工账号','Add staff account'],['新增后，把邮箱和临时密码告诉员工，员工就能登录。建议员工第一次登录后自己改密码。','After adding, give the employee the email and temporary password. Ask them to change the password after first login.'],['编辑员工','Edit employee'],['邮箱（不能改）','Email (cannot change)'],['登录邮箱','Login email'],['临时密码（至少8位）','Temporary password (at least 8 characters)'],['默认班次','Default shift'],['时薪 RM（算加班费用，只有 HR 看得到）','Hourly rate RM (for OT pay, visible to HR only)'],['停用（不能再登录）','Deactivate (can no longer log in)'],['重设密码','Reset password'],['请填写姓名','Please enter a name'],['已创建。邮箱：','Created. Email: '],['临时密码：','Temporary password: '],['已重设，请把新密码告诉员工','Reset. Please tell the employee the new password'],['（无）','(none)'],['状态','Status'],['在职','Active'],
['设置码','Setup code'],['首次设置：创建管理员','First-time setup: create admin'],['考勤系统登录','Attendance system login'],['这是第一次使用。请输入设置码，并创建你自己的管理员（HR）账号。','This is the first use. Enter the setup code and create your own admin (HR) account.'],['请用公司给你的邮箱和密码登录。','Please log in with the email and password your company gave you.'],['（至少 8 位）','(at least 8 characters)'],['创建并登录','Create & log in'],['已经有账号？去登录','Already have an account? Log in'],['第一次使用？去设置','First time? Set up'],['邮箱或密码不对','Wrong email or password'],['这个账号还没有开通权限，请联系 HR。','This account has no access yet. Please contact HR.'],['连接失败：','Connection failed: '],
['账号','account'],['打卡成功','successful'],['上班打卡成功','clocked in successfully'],['下班打卡成功','clocked out successfully'],['未到岗','Not arrived'],
['缺上班卡','Missing clock-in'],['缺下班卡','Missing clock-out'],['已更正','Corrected'],['协助打卡','Assisted clock-in'],['新增员工','Add staff'],['修改','Edit'],['新增','Add'],
['只能替自己打卡','You can only clock in for yourself'],['管理员还没有设定办公室位置，暂时不能打卡','The office location has not been set yet, so clocking in is not available'],['需要定位才能打卡','Location is required to clock in'],['找不到记录','Record not found'],['没有权限','No permission'],['不能协助自己打卡','You cannot assist your own clock-in'],['找不到申请','Request not found'],['这张申请现在不需要你审批','This request does not need your approval now'],['邮箱格式不对','Invalid email format'],['只有 HR 可以新增员工','Only HR can add staff'],['角色不对','Invalid role'],['只有 HR 可以重设密码','Only HR can reset passwords'],['系统已经设置过了','The system is already set up'],['设置码不对','Wrong setup code'],['不支持的类型','Unsupported type'],['这个邮箱已经注册过了','This email is already registered'],
['办公室','Office'],['小时','h'],['分钟','min'],['打卡','clock'],['迟到','late'],['加班','overtime'],['请假','leave'],['班次','shift'],['上班','clock-in'],['下班','clock-out'],['休息','rest'],
['员工','Employee'],['主管','Supervisor'],['原因：','Reason: '],['原因','Reason'],['我的','My'],['申请','request']
];
/* 3) 带数字/名字的句子：正则 */
const RX=[
[/发布 (\d{4}-\d{2}) 的工资单/g,'Publish payslips for $1'],[/已发布 (\d+) 份/g,'Published $1'],[/已生成 (\d+) 份草稿；(\d+) 位没处理（没设定月薪或已发布）/g,'Generated $1 draft(s); $2 skipped (no salary set, or already published)'],[/已上传 (\d+) 档 · /g,'Uploaded $1 brackets · '],[/读到 (\d+) 档，有 (\d+) 行读不懂（已跳过，例如合计行或标题行）/g,'Read $1 brackets; $2 row(s) skipped (e.g. totals or titles)'],[/读到 (\d+) 档/g,'Read $1 brackets'],[/已保存，共 (\d+) 档/g,'Saved, $1 brackets'],[/第 (\d+) 列/g,'Column $1'],[/员工 (\S+) \/ 公司 (\S+)/g,'employee $1 / employer $2'],[/(.+?) 的薪资设定/g,'$1 – salary setup'],[/还没有上传 (EPF|SOCSO|EIS) 缴费表，(EPF|SOCSO|EIS) 暂时没有扣/g,'No $1 table uploaded yet, so $1 is not deducted'],[/工资 RM ([\d.]+) 超出 (EPF|SOCSO|EIS) 缴费表的范围，请手动填写 (EPF|SOCSO|EIS)/g,'Wage RM $1 is outside the $2 table; please enter $2 manually'],[/(\d+(?:\.\d+)?) 倍/g,'$1x'],[/(\d+(?:\.\d+)?) 小时 × /g,'$1 h × '],[/ \+ 休息日 /g,' + rest day '],
[/✅ 已自动填写：(.+?)。请核对后再提交。/g,(m,l)=>'✅ Filled in automatically: '+l.split('、').map(w=>({收据号码:'receipt no.',日期:'date',金额:'amount'}[w]||w)).join(', ')+'. Please check before submitting.'],[/没读到：(.+?)，请自己填写。/g,(m,l)=>'Not read: '+l.split('、').map(w=>({收据号码:'receipt no.',日期:'date',金额:'amount'}[w]||w)).join(', ')+' — please fill in yourself.'],
[/共 (\d+) 张等你审批/g,'$1 waiting for your approval'],
[/(\d+) 次（(\d+) 分钟）/g,'$1 times ($2 min)'],[/(\d+) 次/g,'$1 times'],
[/工龄 (\d+) 年/g,'Service $1 yr'],
[/共 (\d+) 人请假/g,'$1 on leave'],[/(已批准|已拒绝) (\d+) 张/g,(m,a,n)=>(a==='已批准'?'Approved ':'Rejected ')+n],
[/(\d{4}) 年 (\d+) 月/g,(m,y,mo)=>['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+mo-1]+' '+y],[/(\d{4}) 年度/g,'$1 leave year'],[/当天 (\d+) 位员工请假/g,'$1 on leave that day'],[/本次 (\d+(?:\.\d+)?) 天/g,'This request: $1 d'],[/，?(年假|病假)还剩 (\S+?) 天/g,(m,k,n)=>', '+(k==='病假'?'sick':'annual')+' leave left: '+n+' d'],[/。⚠️ 假期余额不足/g,'. ⚠️ Not enough balance'],[/(\d+) 张/g,'$1 request(s)'],[/(\d+(?:\.\d+)?) 天/g,'$1 d'],
[/你离(.+?)还有约(\d+)米，需要在(\d+)米内才能打卡/g,'You are about $2 m from $1. You must be within $3 m to clock in'],
[/(.+?) ?上班打卡成功$/,'$1 clocked in'],[/(.+?) ?下班打卡成功$/,'$1 clocked out'],
[/(.+?)，(\d+)米内可打卡（由HR设定）/,'$1, clock in within $2 m (set by HR)'],[/(.+?)，(\d+)米内可打卡/,'$1, clock in within $2 m'],
[/打卡记录（近(\d+)天）/,'Clock history (last $1 days)'],
[/迟到(\d+)分钟/g,'Late $1 min'],[/早退(\d+)分钟/g,'Left early $1 min'],[/加班(\d+(?:\.\d+)?)小时/g,'Overtime $1 h'],
[/（迟到(\d+)分）/g,' (late $1 min)'],[/迟(\d+)/g,'L$1'],[/早(\d+)/g,'E$1'],
[/(\d+)小时(\d+)分/g,'$1h $2m'],[/(\d+(?:\.\d+)?)\s*小时/g,'$1 h'],[/(\d+)\s*分钟/g,'$1 min'],[/(\d+)\s*分(?![钟])/g,'$1 min'],
[/(\d+)米/g,'$1 m'],[/（(\d+(?:\.\d+)?)天）/g,' ($1 d)'],[/(\d+)天/g,'$1 d'],[/共 (\d+) 条/g,'$1 records'],[/共 (\d+) 人/g,'$1 people'],
[/(.+) 已过上班时间，还没打卡/,'$1 is past start time and has not clocked in'],
[/(.+) 迟到 (\d+) 分钟/,'$1 late by $2 min'],
[/(.+) 打卡位置离办公室 (\d+) 米（偏远）/,'$1 clocked $2 m from the office (far)'],
[/(.+) (\d{2}:\d{2}) 的打卡没有通过人脸检测/,'$1 clock at $2 failed face detection'],
[/(.+) 由 (.+) 协助打卡：(.*)/,'$1 assisted by $2: $3'],
[/由 (.+?) 协助 · (.*)/,'Assisted by $1 · $2'],
[/，合计 (.+?) 小时，加班费约 RM (\d+)。/,', total $1 h, OT pay approx. RM $2.'],[/（(\d+) 次）。/,' ($1 times).'],[/（(.+?%)）。/,' ($1).'],
[/⚠️ (.+) 本月加班超过 20 小时，注意过劳风险。/,'⚠️ $1 worked over 20 h overtime this month. Watch for burnout.'],
[/ 本月迟到 (\d+) 次，建议面谈了解原因。/,' was late $1 times this month. Consider a conversation.'],
[/^(✅|❌) (.+) 批准(：.*)?$/,'$1 $2 approved$3'],[/^(✅|❌) (.+) 拒绝(：.*)?$/,'$1 $2 rejected$3'],
[/原因：(.*)/,'Reason: $1'],
[/补(上|下)班卡/g,(m,a)=>a==='上'?'Make-up clock-in':'Make-up clock-out'],
[/📝 补卡/g,'📝 Make-up punch'],
[/(\d{4}-\d{2}-\d{2}) 周(.)/g,(m,d,w)=>d+' '+({日:'Sun',一:'Mon',二:'Tue',三:'Wed',四:'Thu',五:'Fri',六:'Sat'}[w]||w)],
[/(\d{4}-\d{2}-\d{2}) ~ (\d{4}-\d{2}-\d{2})/g,'$1 ~ $2']
];
const PHS=PH.slice().sort((a,b)=>b[0].length-a[0].length);
const PUNC=[['（',' ('],['）',')'],['，',', '],['。','.'],['：',': '],['；','; '],['、',', '],['？','?'],['！','!'],['·','·']];
const cache=new Map();
function tr(s){
  if(lang==='zh'||!s||!CJK.test(s))return s;
  if(cache.has(s))return cache.get(s);
  const lead=s.match(/^\s*/)[0],trail=s.match(/\s*$/)[0],core=s.trim();
  let out;
  const pm=core.match(/^([^\u3400-\u9fff\uff00-\uffef\s0-9A-Za-z]{1,5}) (.+)$/);
  if(EXACT[core]!==undefined)out=EXACT[core];
  else if(pm&&EXACT[pm[2]]!==undefined)out=pm[1]+' '+EXACT[pm[2]];
  else{
    out=core;
    for(const [re,to] of RX)out=out.replace(re,to);
    for(const [zh,en] of PHS){if(out.includes(zh))out=out.split(zh).join(en)}
    for(const [zh,en] of PUNC)out=out.split(zh).join(en);
    out=out.replace(/  +/g,' ').replace(/\( /g,'(').replace(/ \)/g,')').replace(/ ([,.;:?!])/g,'$1');
  }
  out=out.trim();const r=lead+out+trail;cache.set(s,r);return r}

/* 把页面上的文字换成英文 */
const ATTRS=['placeholder','title','aria-label','alt','label'];
function fix(n){
  if(n.nodeType===3){const p=n.parentNode&&n.parentNode.nodeName;if(p==='SCRIPT'||p==='STYLE'||p==='TEXTAREA')return;const v=n.nodeValue;if(CJK.test(v)){const t=tr(v);if(t!==v)n.nodeValue=t}return}
  if(n.nodeType!==1||n.nodeName==='SCRIPT'||n.nodeName==='STYLE')return;
  for(const a of ATTRS){if(n.hasAttribute&&n.hasAttribute(a)){const v=n.getAttribute(a);if(CJK.test(v)){const t=tr(v);if(t!==v)n.setAttribute(a,t)}}}
  for(let c=n.firstChild;c;c=c.nextSibling)fix(c)}
function start(){
  document.documentElement.lang=lang==='en'?'en':'zh';
  if(lang!=='en')return;
  document.title=tr(document.title);fix(document.body);
  new MutationObserver(ms=>{for(const m of ms){
    if(m.type==='characterData')fix(m.target);
    else if(m.type==='attributes')fix(m.target);
    else m.addedNodes.forEach(fix)}}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
function set(l){try{localStorage.setItem(KEY,l)}catch(e){}location.reload()}
return {lang,tr,set,toggle:()=>set(lang==='en'?'zh':'en'),label:()=>lang==='en'?'中文':'English'};
})();
