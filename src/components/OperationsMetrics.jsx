import React from 'react';
import * as XLSX from 'xlsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
  ComposedChart,
  Area,
  AreaChart,
  PieChart,
  Pie,
  Cell,
  Legend // Imported Legend component
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  UserPlus,
  UserMinus,
  DollarSign,
  PiggyBank,
  Receipt,
  Shield,
  FileText,
  Users,
  ArrowUp,
  ArrowDown,
  IndianRupee,
  Download,
  Plus,
  Minus,
  ReceiptText,
  ReceiptTextIcon,
  MinusSquare,
  ReceiptIndianRupee,
  Hospital
} from 'lucide-react';

const OperationsMetrics = () => {
  // Mock data for the last 6 months
  const data = [
    {
      month: 'January 2024',
      shortMonth: 'Jan',
      netEmployeeAddition: 120,
      netEmployeeReduction: 85,
      grossEarnings: 185600000,
      netPayable: 152300000,
      pfPayable: 15600000,
      ptPayable: 3200000,
      esicPayable: 9800000,
      itPayable: 5600000
    },
    {
      month: 'February 2024',
      shortMonth: 'Feb',
      netEmployeeAddition: 95,
      netEmployeeReduction: 78,
      grossEarnings: 192400000,
      netPayable: 157800000,
      pfPayable: 16200000,
      ptPayable: 3300000,
      esicPayable: 10200000,
      itPayable: 6100000
    },
    {
      month: 'March 2024',
      shortMonth: 'Mar',
      netEmployeeAddition: 110,
      netEmployeeReduction: 92,
      grossEarnings: 201500000,
      netPayable: 165200000,
      pfPayable: 17000000,
      ptPayable: 3450000,
      esicPayable: 10800000,
      itPayable: 6800000
    },
    {
      month: 'April 2024',
      shortMonth: 'Apr',
      netEmployeeAddition: 105,
      netEmployeeReduction: 88,
      grossEarnings: 208700000,
      netPayable: 171100000,
      pfPayable: 17600000,
      ptPayable: 3600000,
      esicPayable: 11200000,
      itPayable: 7200000
    },
    {
      month: 'May 2024',
      shortMonth: 'May',
      netEmployeeAddition: 115,
      netEmployeeReduction: 95,
      grossEarnings: 215200000,
      netPayable: 176500000,
      pfPayable: 18100000,
      ptPayable: 3720000,
      esicPayable: 11800000,
      itPayable: 7800000
    },
    {
      month: 'June 2024',
      shortMonth: 'Jun',
      netEmployeeAddition: 125,
      netEmployeeReduction: 82,
      grossEarnings: 223600000,
      netPayable: 183400000,
      pfPayable: 18800000,
      ptPayable: 3850000,
      esicPayable: 12400000,
      itPayable: 8200000
    }
  ];

  // Calculate MoM change function
  const calculateMoMChange = (current, previous) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous * 100).toFixed(1);
  };

  const currentMonth = data[data.length - 1]; // June 2024
  const previousMonth = data[data.length - 2]; // May 2024

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-IN').format(value);
  };

  // Pastel colors for charts
  const pastelColors = [
    '#93c5fd', '#6ee7b7', '#fcd34d', '#fca5a5', '#d8b4fe',
    '#f9a8d4', '#5eead4', '#fdba74', '#c4b5fd', '#67e8f9',
    '#86efac', '#fda4af', '#a5b4fc', '#fde68a', '#bae6fd'
  ];

  // Calculate MoM changes for all metrics
  const metrics = {
    netAddition: {
      value: currentMonth.netEmployeeAddition,
      change: calculateMoMChange(currentMonth.netEmployeeAddition, previousMonth.netEmployeeAddition)
    },
    netReduction: {
      value: currentMonth.netEmployeeReduction,
      change: calculateMoMChange(currentMonth.netEmployeeReduction, previousMonth.netEmployeeReduction)
    },
    grossEarnings: {
      value: currentMonth.grossEarnings,
      change: calculateMoMChange(currentMonth.grossEarnings, previousMonth.grossEarnings)
    },
    netPayable: {
      value: currentMonth.netPayable,
      change: calculateMoMChange(currentMonth.netPayable, previousMonth.netPayable)
    },
    pfPayable: {
      value: currentMonth.pfPayable,
      change: calculateMoMChange(currentMonth.pfPayable, previousMonth.pfPayable)
    },
    ptPayable: {
      value: currentMonth.ptPayable,
      change: calculateMoMChange(currentMonth.ptPayable, previousMonth.ptPayable)
    },
    esicPayable: {
      value: currentMonth.esicPayable,
      change: calculateMoMChange(currentMonth.esicPayable, previousMonth.esicPayable)
    },
    itPayable: {
      value: currentMonth.itPayable,
      change: calculateMoMChange(currentMonth.itPayable, previousMonth.itPayable)
    }
  };

  // Prepare data for employee movement chart
  const employeeMovementData = data.map(item => ({
    month: item.shortMonth,
    additions: item.netEmployeeAddition > 0 ? item.netEmployeeAddition : 0,
    reductions: item.netEmployeeReduction,
    netChange: item.netEmployeeAddition - item.netEmployeeReduction
  }));

  // Prepare data for payroll components
  const payrollData = data.map(item => ({
    month: item.shortMonth,
    gross: item.grossEarnings / 1000000, // Convert to millions (Crores)
    net: item.netPayable / 1000000,
    pf: item.pfPayable / 100000, // Convert to lakhs
    pt: item.ptPayable / 100000,
    esic: item.esicPayable / 100000,
    it: item.itPayable / 100000
  }));

  // Prepare data for deductions breakdown
  const deductionsData = data.map(item => ({
    month: item.shortMonth,
    pf: item.pfPayable / 100000,
    pt: item.ptPayable / 100000,
    esic: item.esicPayable / 100000,
    it: item.itPayable / 100000
  }));

  // Prepare data for deductions pie chart
  const deductionsPieData = [
    { name: 'Provident Fund', value: currentMonth.pfPayable, color: pastelColors[0] },
    { name: 'Professional Tax', value: currentMonth.ptPayable, color: pastelColors[1] },
    { name: 'ESIC', value: currentMonth.esicPayable, color: pastelColors[2] },
    { name: 'Income Tax', value: currentMonth.itPayable, color: pastelColors[3] }
  ];

  // Function to export data as Excel
  const exportToExcel = (data, filename) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  };

  return (
    <div className="space-y-6">
      {/* Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-blue-700 mb-1">Total Employees</p>
                <h3 className="text-3xl font-bold text-blue-900">18,099</h3>
                <div className="flex items-center mt-2 text-blue-600">
                  <Users className="h-4 w-4 mr-1" />
                  <span className="text-sm">Across all stores</span>
                </div>
              </div>
              <div className="bg-blue-200 p-3 rounded-full">
                <Users className="h-6 w-6 text-blue-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-green-700 mb-1">Gross Earnings</p>
                <h3 className="text-3xl font-bold text-green-900">{formatCurrency(currentMonth.grossEarnings)}</h3>
                <div className={`flex items-center mt-2 ${metrics.grossEarnings.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.grossEarnings.change >= 0 ? (
                    <ArrowUp className="h-4 w-4 mr-1" />
                  ) : (
                    <ArrowDown className="h-4 w-4 mr-1" />
                  )}
                  <span className="text-sm font-medium">{Math.abs(metrics.grossEarnings.change).toFixed(1)}%</span>
                  <span className="text-sm text-green-600 ml-1">from last month</span>
                </div>
              </div>
              <div className="bg-green-200 p-3 rounded-full">
                <Plus className="h-6 w-6 text-green-700" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-red-50 to-red-100 border-red-200">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-red-700 mb-1">Total Deductions</p>
                <h3 className="text-3xl font-bold text-red-900">{formatCurrency(
                  currentMonth.pfPayable + currentMonth.ptPayable + currentMonth.esicPayable + currentMonth.itPayable
                )}</h3>
                <div className="flex items-center mt-2 text-red-600">
                  <Minus className="h-4 w-4 mr-1" />
                  <span className="text-sm">PF, PT, ESIC & IT</span>
                </div>
              </div>
              <div className="bg-red-200 p-3 rounded-full">
                <Minus className="h-6 w-6 text-red-700" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-purple-700 mb-1">Net Payable</p>
                <h3 className="text-3xl font-bold text-purple-900">{formatCurrency(currentMonth.netPayable)}</h3>
                <div className={`flex items-center mt-2 ${metrics.netPayable.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.netPayable.change >= 0 ? (
                    <ArrowUp className="h-4 w-4 mr-1" />
                  ) : (
                    <ArrowDown className="h-4 w-4 mr-1" />
                  )}
                  <span className="text-sm font-medium">{Math.abs(metrics.netPayable.change).toFixed(1)}%</span>
                  <span className="text-sm text-purple-600 ml-1">from last month</span>
                </div>
              </div>
              <div className="bg-purple-200 p-3 rounded-full">
                <ReceiptIndianRupee className="h-6 w-6 text-purple-700" />
              </div>
            </div>
          </CardContent>
        </Card>


      </div>

      {/* Employee Movement Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Net Employee Addition */}
        <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 hover:shadow-md hover:shadow-emerald-100 transition-all duration-300 rounded-xl overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-700">Net Employee Addition</p>
                <div className="flex items-baseline mt-1">
                  <h3 className="text-3xl font-bold text-emerald-900">{metrics.netAddition.value}</h3>
                </div>
                <div className={`flex items-center mt-3 text-emerald-600`}>
                  <ArrowUp className="h-4 w-4 mr-1.5" />
                  <span className="text-sm font-semibold">{Math.abs(metrics.netAddition.change).toFixed(1)}%</span>
                  <span className="text-sm text-emerald-600 ml-1">vs last month</span>
                </div>
                <p className="text-xs text-emerald-500 mt-2 flex items-center">
                  <UserPlus className="h-3.5 w-3.5 mr-1" />
                  New hires this month
                </p>
              </div>
              <div className="bg-emerald-100 p-3 rounded-full">
                <UserPlus className="h-6 w-6 text-emerald-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Net Employee Reduction */}
        <Card className="bg-gradient-to-br from-rose-50 to-red-50 border border-rose-200 hover:shadow-md hover:shadow-rose-100 transition-all duration-300 rounded-xl overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-rose-700">Net Employee Reduction</p>
                <div className="flex items-baseline mt-1">
                  <h3 className="text-3xl font-bold text-rose-900">{metrics.netReduction.value}</h3>
                </div>
                <div className={`flex items-center mt-3 ${metrics.netReduction.change >= 0 ? 'text-green-600' : 'text-rose-600'}`}>
                  {metrics.netReduction.change >= 0 ? (
                    <ArrowUp className="h-4 w-4 mr-1.5" />
                  ) : (
                    <ArrowDown className="h-4 w-4 mr-1.5" />
                  )}
                  <span className="text-sm font-semibold">
                    {Math.abs(metrics.netReduction.change).toFixed(1)}%
                  </span>
                  <span className="text-sm text-rose-600 ml-1">vs last month</span>
                </div>
                <p className="text-xs text-rose-500 mt-2 flex items-center">
                  <UserMinus className="h-3.5 w-3.5 mr-1" />
                  Exits this month
                </p>
              </div>
              <div className="bg-rose-100 p-3 rounded-full">
                <UserMinus className="h-6 w-6 text-rose-700" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Employee Movement Chart */}
      <Card className="shadow-lg border border-gray-100 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl">
        <CardHeader className="rounded-t-xl border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-blue-100 rounded-lg">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-gray-800 font-semibold">Employee Movement Trend</CardTitle>
                <CardDescription className="text-gray-500 text-sm mt-1">
                  Monthly addition, reduction, and net change in workforce
                </CardDescription>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center space-x-1.5 text-gray-700 border-gray-300 hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200 h-9"
              onClick={() => exportToExcel(employeeMovementData, 'Employee Movement')}
            >
              <Download className="h-4 w-4" />
              <span className="font-medium">Export Excel</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6 px-2 pb-2">
          <ResponsiveContainer width="100%" height={350}>
            <ComposedChart
              data={employeeMovementData}
              margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="6 6" stroke="#f3f4f6" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: '#6b7280', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#6b7280', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                allowDecimals={true}
              />
              {/* Fixed Tooltip with Proper Labels */}
              <Tooltip
                formatter={(value, name) => {
                  const labelMap = {
                    additions: 'New Hires',
                    reductions: 'Exit',
                  };
                  const displayLabel = labelMap[name] || name;
                  return [formatNumber(value), displayLabel];
                }}
                contentStyle={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                  fontSize: '14px',
                  fontWeight: '500',
                  padding: '12px 16px',
                }}
                cursor={{ fill: '#f8fafc', opacity: 0.6 }}
                labelStyle={{ fontWeight: '600', color: '#111827' }}
              />
              <Bar
                dataKey="additions"
                name="Additions"
                fill={pastelColors[1]}
                radius={[8, 8, 0, 0]}
                stroke={pastelColors[1]}
                strokeWidth={1}
              />
              <Bar
                dataKey="reductions"
                name="Reductions"
                fill={pastelColors[3]}
                radius={[8, 8, 0, 0]}
                stroke={pastelColors[3]}
                strokeWidth={1}
              />
              <Line
                type="monotone"
                dataKey="netChange"
                name="Net Change"
                stroke={pastelColors[0]}
                strokeWidth={3}
                dot={{
                  fill: pastelColors[3],
                  stroke: '#fff',
                  strokeWidth: 2,
                  r: 4,
                }}
                activeDot={{
                  r: 6,
                  fill: pastelColors[3],
                  stroke: '#fff',
                  strokeWidth: 2,
                }}
              />
              <Legend
                wrapperStyle={{ paddingTop: '10px' }}
                iconType="circle"
                formatter={(value) => <span style={{ color: '#6b7280', fontSize: '12px' }}>{value}</span>}
              />
              <defs>
                <linearGradient id="netGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={pastelColors[0]} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={pastelColors[2]} stopOpacity={0.05} />
                </linearGradient>
              </defs>
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Payroll Components Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-teal-50 to-cyan-50 border border-teal-200 hover:shadow-md hover:shadow-teal-100 transition-all duration-300 rounded-xl overflow-hidden">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-teal-700">ESIC Payable</p>
                <h3 className="text-2xl font-bold text-teal-900 mt-1">
                  {formatCurrency(metrics.esicPayable.value)}
                </h3>
                <div className={`flex items-center mt-3 ${metrics.esicPayable.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.esicPayable.change >= 0 ? (
                    <ArrowUp className="h-4 w-4 mr-1.5" />
                  ) : (
                    <ArrowDown className="h-4 w-4 mr-1.5" />
                  )}
                  <span className="text-sm font-semibold">
                    {Math.abs(metrics.esicPayable.change).toFixed(1)}%
                  </span>
                  <span className="text-xs text-teal-600 ml-1">vs last month</span>
                </div>
                <p className="text-xs text-teal-500 mt-2 flex items-center">
                  Employee State Insurance
                </p>
              </div>
              <div className="bg-teal-200/70 p-3 rounded-full">
                <Hospital className="h-6 w-6 text-teal-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-rose-50 to-pink-50 border border-rose-200 hover:shadow-md hover:shadow-rose-100 transition-all duration-300 rounded-xl overflow-hidden">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-rose-700">Income Tax Payable</p>
                <h3 className="text-2xl font-bold text-rose-900 mt-1">
                  {formatCurrency(metrics.itPayable.value)}
                </h3>
                <div className={`flex items-center mt-3 ${metrics.itPayable.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.itPayable.change >= 0 ? (
                    <ArrowUp className="h-4 w-4 mr-1.5" />
                  ) : (
                    <ArrowDown className="h-4 w-4 mr-1.5" />
                  )}
                  <span className="text-sm font-semibold">
                    {Math.abs(metrics.itPayable.change).toFixed(1)}%
                  </span>
                  <span className="text-xs text-rose-600 ml-1">vs last month</span>
                </div>
                <p className="text-xs text-rose-500 mt-2 flex items-center">
                  TDS deductions
                </p>
              </div>
              <div className="bg-rose-200/70 p-3 rounded-full">
                <FileText className="h-6 w-6 text-rose-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-200 hover:shadow-md hover:shadow-violet-100 transition-all duration-300 rounded-xl overflow-hidden">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-violet-700">Provident Fund</p>
                <h3 className="text-2xl font-bold text-violet-900 mt-1">
                  {formatCurrency(metrics.pfPayable.value)}
                </h3>
                <div className={`flex items-center mt-3 ${metrics.pfPayable.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.pfPayable.change >= 0 ? (
                    <ArrowUp className="h-4 w-4 mr-1.5" />
                  ) : (
                    <ArrowDown className="h-4 w-4 mr-1.5" />
                  )}
                  <span className="text-sm font-semibold">
                    {Math.abs(metrics.pfPayable.change).toFixed(1)}%
                  </span>
                  <span className="text-xs text-violet-600 ml-1">vs last month</span>
                </div>
                <p className="text-xs text-violet-500 mt-2 flex items-center">
                  PF contributions
                </p>
              </div>
              <div className="bg-violet-200/70 p-3 rounded-full">
                <PiggyBank className="h-6 w-6 text-violet-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 hover:shadow-md hover:shadow-amber-100 transition-all duration-300 rounded-xl overflow-hidden">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-amber-700">Professional Tax</p>
                <h3 className="text-2xl font-bold text-amber-900 mt-1">
                  {formatCurrency(metrics.ptPayable.value)}
                </h3>
                <div className={`flex items-center mt-3 ${metrics.ptPayable.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.ptPayable.change >= 0 ? (
                    <ArrowUp className="h-4 w-4 mr-1.5" />
                  ) : (
                    <ArrowDown className="h-4 w-4 mr-1.5" />
                  )}
                  <span className="text-sm font-semibold">
                    {Math.abs(metrics.ptPayable.change).toFixed(1)}%
                  </span>
                  <span className="text-xs text-amber-600 ml-1">vs last month</span>
                </div>
                <p className="text-xs text-amber-500 mt-2 flex items-center">
                  PT deductions
                </p>
              </div>
              <div className="bg-amber-200/70 p-3 rounded-full">
                <ReceiptText className="h-6 w-6 text-amber-700" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Payroll Components */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      </div>

      {/* Payroll Trend Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gross vs Net Earnings Trend */}
        <Card className="shadow-lg border border-gray-100 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl">
          <CardHeader className="rounded-t-xl border-b border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-blue-100 rounded-lg">
                  <IndianRupee className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-gray-800 font-semibold">Gross vs Net Earnings Trend</CardTitle>
                  <CardDescription className="text-gray-500 text-sm mt-1">
                    Monthly comparison of gross and net payables (in Crores)
                  </CardDescription>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center space-x-1.5 text-gray-700 border-gray-300 hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200 h-9"
                onClick={() => exportToExcel(payrollData, 'Earnings Trend')}
              >
                <Download className="h-4 w-4" />
                <span className="font-medium">Export Excel</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-6 px-2 pb-2">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={payrollData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="6 6" stroke="#f3f4f6" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `₹${value}Cr`}
                />
                <Tooltip
                  formatter={(value, name) => [
                    `₹${Number(value).toFixed(1)}Cr`,
                    name === 'gross' ? 'Gross Earnings' : 'Net Payable'
                  ]}
                  contentStyle={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                    fontSize: '14px',
                    fontWeight: '500',
                    padding: '12px 16px',
                  }}
                  labelStyle={{ fontWeight: '600', color: '#111827' }}
                  cursor={{ stroke: '#d1d5db', strokeDasharray: '6 4' }}
                />
                <Area
                  type="monotone"
                  dataKey="gross"
                  stackId="1"
                  stroke={pastelColors[0]}
                  fill="url(#grossGradient)"
                  strokeWidth={2}
                  dot={{ fill: pastelColors[0], stroke: '#fff', strokeWidth: 2, r: 4 }}
                />
                <Area
                  type="monotone"
                  dataKey="net"
                  stackId="2"
                  stroke={pastelColors[1]}
                  fill="url(#netGradient)"
                  strokeWidth={2}
                  dot={{ fill: pastelColors[1], stroke: '#fff', strokeWidth: 2, r: 4 }}
                />
                <Legend
                  wrapperStyle={{ paddingTop: '2px' }}
                  iconType="circle"
                  formatter={(value) => <span style={{ color: '#6b7280', fontSize: '12px', textTransform: 'capitalize' }}>{value}</span>} />
                <defs>
                  <linearGradient id="grossGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={pastelColors[0]} stopOpacity={0.6} />
                    <stop offset="100%" stopColor={pastelColors[0]} stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id="netGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={pastelColors[1]} stopOpacity={0.6} />
                    <stop offset="100%" stopColor={pastelColors[1]} stopOpacity={0.1} />
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Deductions Breakdown */}
        <Card className="shadow-lg border border-gray-100 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl">
          <CardHeader className="rounded-t-xl border-b border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-amber-100 rounded-lg">
                  <Minus className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <CardTitle className="text-gray-800 font-semibold">Deductions Breakdown</CardTitle>
                  <CardDescription className="text-gray-500 text-sm mt-1">
                    Monthly deductions by category (in Lakhs)
                  </CardDescription>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center space-x-1.5 text-gray-700 border-gray-300 hover:bg-amber-50 hover:text-amber-700 transition-colors duration-200 h-9"
                onClick={() => exportToExcel(deductionsData, 'Deductions Breakdown')}
              >
                <Download className="h-4 w-4" />
                <span className="font-medium">Export Excel</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-6 px-2 pb-2">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={deductionsData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="6 6" stroke="#f3f4f6" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `₹${value}L`}
                />
                <Tooltip
                  formatter={(value, name) => [
                    `₹${Number(value).toFixed(1)}L`,
                    ({
                      pf: 'Provident Fund',
                      pt: 'Professional Tax',
                      esic: 'ESIC',
                      it: 'Income Tax'
                    }[name] || name)
                  ]}
                  contentStyle={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                    fontSize: '14px',
                    fontWeight: '500',
                    padding: '12px 16px',
                  }}
                  labelStyle={{ fontWeight: '600', color: '#111827' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="pf" stackId="a" fill={pastelColors[0]} name="PF" radius={[8, 8, 0, 0]} />
                <Bar dataKey="pt" stackId="a" fill={pastelColors[1]} name="PT" radius={[8, 8, 0, 0]} />
                <Bar dataKey="esic" stackId="a" fill={pastelColors[2]} name="ESIC" radius={[8, 8, 0, 0]} />
                <Bar dataKey="it" stackId="a" fill={pastelColors[3]} name="IT" radius={[8, 8, 0, 0]} />
                <Legend
                  wrapperStyle={{ paddingTop: '10px' }}
                  iconType="circle"
                  formatter={(value) => <span style={{ color: '#6b7280', fontSize: '12px' }}>{value}</span>}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Deductions Distribution */}
      <Card className="border border-amber-50 rounded-lg overflow-hidden transition-all duration-300">
        <CardHeader className="rounded-t-xl border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-amber-100 rounded-lg">
                <Minus className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <CardTitle className="text-gray-800 font-semibold">
                  Current Month Deductions Distribution
                </CardTitle>
                <CardDescription className="text-gray-500 text-sm mt-1">
                  Breakdown of all payroll deductions
                </CardDescription>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center space-x-1.5 text-gray-700 border-gray-300 hover:bg-amber-50 hover:text-amber-700 transition-colors duration-200 h-9"
              onClick={() => exportToExcel(deductionsPieData, 'Deductions Distribution')}
            >
              <Download className="h-4 w-4" />
              <span className="font-medium">Export Excel</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={deductionsPieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={65}
                  paddingAngle={1}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: '#d1d5db', strokeWidth: 1 }}
                  isAnimationActive={true}
                  animationDuration={1000}
                >
                  {deductionsPieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      stroke="#fff"
                      strokeWidth={2}
                      className="transition-all duration-200 hover:stroke-amber-300 hover:stroke-4"
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [formatCurrency(value), 'Amount']}
                  contentStyle={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                    fontSize: '14px',
                    fontWeight: '500',
                    padding: '12px 16px',
                  }}
                  labelStyle={{ fontWeight: '600', color: '#111827' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">
                Deduction Categories
              </h4>
              {deductionsPieData.map((category, index) => (
                <div
                  key={category.name}
                  className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors duration-150 group"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full ring-1 ring-gray-300 group-hover:ring-2 group-hover:ring-offset-1 transition-all duration-150"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="text-sm font-medium text-gray-800">{category.name}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 tabular-nums">
                    {formatCurrency(category.value)}
                  </span>
                </div>
              ))}
              <div className="mt-6 pt-4 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-transparent rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-800">Total Deductions</span>
                  <span className="text-sm font-bold text-gray-900 tabular-nums">
                    {formatCurrency(
                      deductionsPieData.reduce((sum, item) => sum + item.value, 0)
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payroll Summary Table */}
      <Card className="border border-slate-50 rounded-lg overflow-hidden transition-all duration-300">
        <CardHeader className="rounded-t-xl border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <FileText className="h-5 w-5 text-slate-600" />
              </div>
              <div>
                <CardTitle className="text-gray-800 font-semibold">Current Month Payroll Summary</CardTitle>
                <CardDescription className="text-gray-500 text-sm mt-1">
                  Detailed breakdown of all payroll components
                </CardDescription>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center space-x-1.5 text-gray-700 border-gray-300 hover:bg-slate-50 hover:text-slate-700 transition-colors duration-200 h-9"
              onClick={() => exportToExcel([
                { name: 'Gross Earnings', current: currentMonth.grossEarnings, previous: previousMonth.grossEarnings },
                { name: 'Net Payable', current: currentMonth.netPayable, previous: previousMonth.netPayable },
                { name: 'Provident Fund', current: currentMonth.pfPayable, previous: previousMonth.pfPayable },
                { name: 'Professional Tax', current: currentMonth.ptPayable, previous: previousMonth.ptPayable },
                { name: 'ESIC', current: currentMonth.esicPayable, previous: previousMonth.esicPayable },
                { name: 'Income Tax', current: currentMonth.itPayable, previous: previousMonth.itPayable },
              ], 'Payroll Summary')}
            >
              <Download className="h-4 w-4" />
              <span className="font-medium">Export Excel</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-4 pb-2">
          <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
            <table className="w-full border-collapse bg-white">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    Component
                  </th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    Current Month
                  </th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    Previous Month
                  </th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    Change
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Gross Earnings', current: currentMonth.grossEarnings, previous: previousMonth.grossEarnings },
                  { name: 'Net Payable', current: currentMonth.netPayable, previous: previousMonth.netPayable },
                  { name: 'Provident Fund', current: currentMonth.pfPayable, previous: previousMonth.pfPayable },
                  { name: 'Professional Tax', current: currentMonth.ptPayable, previous: previousMonth.ptPayable },
                  { name: 'ESIC', current: currentMonth.esicPayable, previous: previousMonth.esicPayable },
                  { name: 'Income Tax', current: currentMonth.itPayable, previous: previousMonth.itPayable },
                ].map((row, index) => {
                  const change = calculateMoMChange(row.current, row.previous);
                  const isPositive = parseFloat(change) >= 0;
                  return (
                    <tr
                      key={index}
                      className="border-b border-gray-100 hover:bg-blue-50 transition-colors duration-150 last:border-b-0"
                    >
                      <td className="px-5 py-4 text-sm font-medium text-gray-800">{row.name}</td>
                      <td className="px-5 py-4 text-right text-sm  text-gray-900 tabular-nums">
                        {formatCurrency(row.current)}
                      </td>
                      <td className="px-5 py-4 text-right text-sm  text-gray-600 tabular-nums">
                        {formatCurrency(row.previous)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end space-x-1">
                          {isPositive ? (
                            <ArrowUp className="h-3.5 w-3.5 text-green-600 flex-shrink-0" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-red-600 flex-shrink-0" />
                          )}
                          <span
                            className={`text-xs font-semibold whitespace-nowrap ${isPositive ? 'text-green-600' : 'text-red-600'}`}
                          >
                            {isPositive ? '+' : ''}{change}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OperationsMetrics;