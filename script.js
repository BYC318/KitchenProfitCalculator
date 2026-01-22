// 获取DOM元素
const orderTypeSelect = document.getElementById('orderType');
const packagePriceSelect = document.getElementById('packagePrice');
const tableCountInput = document.getElementById('tableCount');
const totalCostInput = document.getElementById('totalCost');
const chefCountInput = document.getElementById('chefCount');
const helperCountInput = document.getElementById('helperCount');
const externalHelperCountInput = document.getElementById('externalHelperCount');
const chefSalaryInput = document.getElementById('chefSalary');
const helperSalaryInput = document.getElementById('helperSalary');
const reservedFundInput = document.getElementById('reservedFund');
const fullOrderRewardInput = document.getElementById('fullOrderReward');
const halfOrderRewardInput = document.getElementById('halfOrderReward');
const accountingRewardInput = document.getElementById('accountingReward');
const shareholderCountInput = document.getElementById('shareholderCount');
const investmentPerPersonInput = document.getElementById('investmentPerPerson');
const orderGetterSelect = document.getElementById('orderGetter');
const accountantSelect = document.getElementById('accountant');
const calculateBtn = document.getElementById('calculateBtn');
const resultSection = document.getElementById('resultSection');
const packageRow = document.getElementById('packageRow');
const totalCostRow = document.getElementById('totalCostRow');

// 订单类型变化时，显示/隐藏相关字段
orderTypeSelect.addEventListener('change', function() {
    const isFull = this.value === 'full';
    packageRow.style.display = isFull ? 'flex' : 'none';
    totalCostRow.style.display = isFull ? 'flex' : 'none';
});

// 股东人数变化时，更新下拉选项
shareholderCountInput.addEventListener('change', function() {
    updateShareholderOptions();
});

function updateShareholderOptions() {
    const count = parseInt(shareholderCountInput.value) || 4;
    const selects = [orderGetterSelect, accountantSelect];
    
    selects.forEach(select => {
        const currentValue = select.value;
        select.innerHTML = '';
        
        for (let i = 1; i <= count; i++) {
            const option = document.createElement('option');
            option.value = `股东${String.fromCharCode(64 + i)}`;
            option.textContent = `股东${String.fromCharCode(64 + i)}`;
            if (option.value === currentValue || (i === 1 && !currentValue)) {
                option.selected = true;
            }
            select.appendChild(option);
        }
    });
}

// 初始化股东选项
updateShareholderOptions();

// 计算函数
function calculate() {
    // 获取所有参数
    const orderType = orderTypeSelect.value;
    const packagePrice = parseFloat(packagePriceSelect.value) || 0;
    const tableCount = parseInt(tableCountInput.value) || 0;
    const totalCost = parseFloat(totalCostInput.value) || 0;
    const chefCount = parseInt(chefCountInput.value) || 0;
    const helperCount = parseInt(helperCountInput.value) || 0;
    const externalHelperCount = parseInt(externalHelperCountInput.value) || 0;
    const chefSalary = parseFloat(chefSalaryInput.value) || 0;
    const helperSalary = parseFloat(helperSalaryInput.value) || 0;
    const reservedFund = parseFloat(reservedFundInput.value) || 0;
    const fullOrderReward = parseFloat(fullOrderRewardInput.value) || 0;
    const halfOrderReward = parseFloat(halfOrderRewardInput.value) || 0;
    const accountingReward = parseFloat(accountingRewardInput.value) || 0;
    const shareholderCount = parseInt(shareholderCountInput.value) || 4;
    const investmentPerPerson = parseFloat(investmentPerPersonInput.value) || 0;
    const orderGetter = orderGetterSelect.value;
    const accountant = accountantSelect.value;
    
    // 计算总收入和总利润
    let totalRevenue = 0;
    let totalProfit = 0;
    
    if (orderType === 'full') {
        // 全包模式：满十送一
        const actualTables = tableCount - Math.floor(tableCount / 10);
        totalRevenue = packagePrice * actualTables;
        totalProfit = totalRevenue - totalCost;
    } else {
        // 半包模式
        if (tableCount <= 20) {
            totalRevenue = 1600;
        } else {
            totalRevenue = 1600 + (tableCount - 20) * 50;
        }
        totalProfit = totalRevenue; // 半包模式总成本为0
    }
    
    // 计算可分配利润
    const reservedFundAmount = orderType === 'full' ? reservedFund : 0;
    const orderReward = orderType === 'full' 
        ? tableCount * fullOrderReward 
        : halfOrderReward;
    
    const distributableProfit = totalProfit - reservedFundAmount - orderReward - accountingReward;
    
    // 计算固定工资
    const totalChefSalary = chefCount * chefSalary;
    const totalHelperSalary = (helperCount + externalHelperCount) * helperSalary;
    const totalFixedSalary = totalChefSalary + totalHelperSalary;
    
    // 计算剩余利润（用于股份分红）
    const remainingProfit = distributableProfit - totalFixedSalary;
    
    // 计算股份分红（每人平均分配）
    const sharePerPerson = remainingProfit / shareholderCount;
    
    // 构建股东收入明细
    const shareholders = [];
    const shareholderNames = [];
    for (let i = 1; i <= shareholderCount; i++) {
        shareholderNames.push(`股东${String.fromCharCode(64 + i)}`);
    }
    
    // 分配角色
    shareholderNames.forEach(name => {
        const shareholder = {
            name: name,
            orderReward: 0,
            accountingReward: 0,
            fixedSalary: 0,
            shareDividend: sharePerPerson,
            totalIncome: sharePerPerson
        };
        
        // 拉单奖励
        if (name === orderGetter) {
            shareholder.orderReward = orderReward;
            shareholder.totalIncome += orderReward;
        }
        
        // 做账贡献
        if (name === accountant) {
            shareholder.accountingReward = accountingReward;
            shareholder.totalIncome += accountingReward;
        }
        
        shareholders.push(shareholder);
    });
    
    // 分配固定工资（假设前N个股东是厨师和帮厨）
    let salaryIndex = 0;
    for (let i = 0; i < chefCount && i < shareholders.length; i++) {
        shareholders[i].fixedSalary += chefSalary;
        shareholders[i].totalIncome += chefSalary;
    }
    salaryIndex = chefCount;
    
    for (let i = salaryIndex; i < salaryIndex + helperCount && i < shareholders.length; i++) {
        shareholders[i].fixedSalary += helperSalary;
        shareholders[i].totalIncome += helperSalary;
    }
    
    // 外聘帮厨工资（不计入股东收入）
    const externalHelperSalary = externalHelperCount * helperSalary;
    
    // 显示结果
    displayResults({
        orderType,
        packagePrice,
        tableCount,
        totalCost,
        totalRevenue,
        totalProfit,
        reservedFundAmount,
        orderReward,
        accountingReward,
        distributableProfit,
        totalFixedSalary,
        remainingProfit,
        sharePerPerson,
        shareholders,
        externalHelperSalary,
        chefCount,
        helperCount,
        externalHelperCount,
        chefSalary,
        helperSalary
    });
}

// 显示结果
function displayResults(data) {
    // 显示基础信息
    const basicInfoHtml = `
        <div class="info-item">
            <div class="info-label">订单类型</div>
            <div class="info-value">${data.orderType === 'full' ? '全包模式' : '半包模式'}</div>
        </div>
        <div class="info-item">
            <div class="info-label">订单桌数</div>
            <div class="info-value">${data.tableCount}桌</div>
        </div>
        ${data.orderType === 'full' ? `
        <div class="info-item">
            <div class="info-label">套餐价格</div>
            <div class="info-value">${data.packagePrice}元/桌</div>
        </div>
        <div class="info-item">
            <div class="info-label">实际收费桌数</div>
            <div class="info-value">${data.tableCount - Math.floor(data.tableCount / 10)}桌（满十送一）</div>
        </div>
        ` : ''}
        <div class="info-item">
            <div class="info-label">厨师人数</div>
            <div class="info-value">${data.chefCount}人</div>
        </div>
        <div class="info-item">
            <div class="info-label">帮厨人数</div>
            <div class="info-value">${data.helperCount}人（股东）</div>
        </div>
        ${data.externalHelperCount > 0 ? `
        <div class="info-item">
            <div class="info-label">外聘帮厨</div>
            <div class="info-value">${data.externalHelperCount}人</div>
        </div>
        ` : ''}
    `;
    document.getElementById('basicInfo').innerHTML = basicInfoHtml;
    
    // 显示利润计算
    const profitInfoHtml = `
        <div class="info-item">
            <div class="info-label">总收入</div>
            <div class="info-value positive">${formatMoney(data.totalRevenue)}</div>
        </div>
        ${data.orderType === 'full' ? `
        <div class="info-item">
            <div class="info-label">总成本</div>
            <div class="info-value negative">-${formatMoney(data.totalCost)}</div>
        </div>
        ` : ''}
        <div class="info-item">
            <div class="info-label">总利润</div>
            <div class="info-value positive">${formatMoney(data.totalProfit)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">预留资金</div>
            <div class="info-value negative">-${formatMoney(data.reservedFundAmount)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">拉单奖励</div>
            <div class="info-value negative">-${formatMoney(data.orderReward)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">做账贡献</div>
            <div class="info-value negative">-${formatMoney(data.accountingReward)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">可分配利润</div>
            <div class="info-value positive">${formatMoney(data.distributableProfit)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">固定工资总额</div>
            <div class="info-value negative">-${formatMoney(data.totalFixedSalary)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">剩余利润（股份分红）</div>
            <div class="info-value positive">${formatMoney(data.remainingProfit)}</div>
        </div>
    `;
    document.getElementById('profitInfo').innerHTML = profitInfoHtml;
    
    // 显示分配明细
    const distributionInfoHtml = `
        <div class="info-item">
            <div class="info-label">厨师工资总额</div>
            <div class="info-value">${formatMoney(data.chefCount * data.chefSalary)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">帮厨工资总额</div>
            <div class="info-value">${formatMoney((data.helperCount + data.externalHelperCount) * data.helperSalary)}</div>
        </div>
        ${data.externalHelperCount > 0 ? `
        <div class="info-item">
            <div class="info-label">外聘帮厨工资</div>
            <div class="info-value">${formatMoney(data.externalHelperSalary)}</div>
        </div>
        ` : ''}
        <div class="info-item">
            <div class="info-label">每人股份分红</div>
            <div class="info-value positive">${formatMoney(data.sharePerPerson)}</div>
        </div>
    `;
    document.getElementById('distributionInfo').innerHTML = distributionInfoHtml;
    
    // 显示股东收入表格
    const tableBody = document.getElementById('shareholderTableBody');
    tableBody.innerHTML = '';
    
    data.shareholders.forEach(shareholder => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${shareholder.name}</td>
            <td>${formatMoney(shareholder.orderReward)}</td>
            <td>${formatMoney(shareholder.accountingReward)}</td>
            <td>${formatMoney(shareholder.fixedSalary)}</td>
            <td>${formatMoney(shareholder.shareDividend)}</td>
            <td>${formatMoney(shareholder.totalIncome)}</td>
        `;
        tableBody.appendChild(row);
    });
    
    // 如果有外聘帮厨，添加一行
    if (data.externalHelperCount > 0) {
        const row = document.createElement('tr');
        row.style.background = '#fff3cd';
        row.innerHTML = `
            <td>外聘帮厨</td>
            <td>-</td>
            <td>-</td>
            <td>${formatMoney(data.externalHelperSalary)}</td>
            <td>-</td>
            <td>${formatMoney(data.externalHelperSalary)}</td>
        `;
        tableBody.appendChild(row);
    }
    
    // 验证
    const totalShareholderIncome = data.shareholders.reduce((sum, s) => sum + s.totalIncome, 0);
    const totalDistributed = totalShareholderIncome + data.externalHelperSalary + data.reservedFundAmount;
    const isCorrect = Math.abs(totalDistributed - data.totalProfit) < 0.01;
    
    const verificationHtml = `
        <div class="info-item">
            <div class="info-label">股东收入合计</div>
            <div class="info-value">${formatMoney(totalShareholderIncome)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">外聘帮厨工资</div>
            <div class="info-value">${formatMoney(data.externalHelperSalary)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">预留资金</div>
            <div class="info-value">${formatMoney(data.reservedFundAmount)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">分配总额</div>
            <div class="info-value">${formatMoney(totalDistributed)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">总利润</div>
            <div class="info-value">${formatMoney(data.totalProfit)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">验证结果</div>
            <div class="info-value ${isCorrect ? 'verification-success' : 'verification-error'}">
                ${isCorrect ? '✓ 分配正确' : '✗ 分配有误'}
            </div>
        </div>
    `;
    document.getElementById('verificationInfo').innerHTML = verificationHtml;
    
    // 显示结果区域
    resultSection.style.display = 'block';
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 格式化金额
function formatMoney(amount) {
    return '¥' + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// 绑定计算按钮
calculateBtn.addEventListener('click', calculate);

// 页面加载时，如果是全包模式，确保相关字段显示
if (orderTypeSelect.value === 'full') {
    packageRow.style.display = 'flex';
    totalCostRow.style.display = 'flex';
} else {
    packageRow.style.display = 'none';
    totalCostRow.style.display = 'none';
}
