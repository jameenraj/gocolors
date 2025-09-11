import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Rectangle,
} from 'recharts';
import { TrendingUp, TrendingDown, MapPin, Users, Store, ChevronRight, ArrowUp, ArrowDown, Trophy, Calendar } from 'lucide-react';
import IndiaHeatMap from './IndiaHeatMap';

const HRDashboard = ({ data, stateWiseData, topStores }) => {
  const [selectedState, setSelectedState] = useState(null);
  const [hoveredState, setHoveredState] = useState(null);
  const [selectedMetric, setSelectedMetric] = useState('additions');
  const [timeRange, setTimeRange] = useState('monthly'); // monthly, quarterly, ytd

  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-IN').format(value);
  };

  const pastelColors = [
    '#93c5fd', '#6ee7b7', '#fcd34d', '#fca5a5', '#d8b4fe',
    '#f9a8d4', '#5eead4', '#fdba74', '#c4b5fd', '#67e8f9',
    '#86efac', '#fda4af', '#a5b4fc', '#fde68a', '#bae6fd'
  ];

  // Calculate month-over-month changes
  const monthlyComparisonData = useMemo(() => {
    return data.map((item, index) => {
      if (index === 0) {
        return {
          ...item,
          additionsChange: 0,
          ExitsChange: 0,
          netChange: 0,
          previousMonthAdditions: 0,
          previousMonthExits: 0,
        };
      }

      const prev = data[index - 1];
      const additionsChange = ((item.additions || 0) - (prev.additions || 0)) / (prev.additions || 1) * 100;
      const ExitsChange = ((item.Exits || 0) - (prev.Exits || 0)) / (prev.Exits || 1) * 100;
      const netChange = ((item.additions || 0) - (item.Exits || 0)) - ((prev.additions || 0) - (prev.Exits || 0));

      return {
        ...item,
        additionsChange: isFinite(additionsChange) ? additionsChange : 0,
        ExitsChange: isFinite(ExitsChange) ? ExitsChange : 0,
        netChange,
        previousMonthAdditions: prev.additions || 0,
        previousMonthExits: prev.Exits || 0,
      };
    });
  }, [data]);

  // Monthly net changes
  const netChangeData = monthlyComparisonData.map(item => ({
    month: item.shortMonth,
    additions: item.additions || 0,
    Exits: -Math.abs(item.Exits || 0),
    netChange: (item.additions || 0) - (item.Exits || 0),
    additionsChange: item.additionsChange,
    ExitsChange: item.ExitsChange,
  }));

  // Quarterly aggregation (mocked)
  const quarterlyNetChange = [
    { quarter: 'Q1', additions: 120, Exits: -45, netChange: 75 },
    { quarter: 'Q2', additions: 150, Exits: -38, netChange: 112 },
    { quarter: 'Q3', additions: 135, Exits: -42, netChange: 93 },
    { quarter: 'Q4', additions: 160, Exits: -35, netChange: 125 }
  ];

  // YTD aggregation
  const ytdNetChange = {
    additions: data.reduce((sum, item) => sum + (item.additions || 0), 0),
    Exits: -data.reduce((sum, item) => sum + Math.abs(item.Exits || 0), 0),
    netChange: data.reduce((sum, item) => sum + ((item.additions || 0) - (item.Exits || 0)), 0),
  };

  const performanceData = timeRange === 'monthly' ? netChangeData :
    timeRange === 'quarterly' ? quarterlyNetChange :
      [{ year: 'YTD', ...ytdNetChange }];
  const dataXKey = timeRange === 'monthly' ? 'month' : timeRange === 'quarterly' ? 'quarter' : 'year';

  // Overall stats
  const totalEmployees = data[data.length - 1]?.totalHeadcount || 0;
  const totalAdditions = data.reduce((sum, item) => sum + (item.additions || 0), 0);
  const totalExits = data.reduce((sum, item) => sum + Math.abs(item.Exits || 0), 0);
  const netEmployeeChange = totalAdditions - totalExits;

  const employeeChange = data.length > 1
    ? ((data[data.length - 1].totalHeadcount - data[data.length - 2].totalHeadcount) / data[data.length - 2].totalHeadcount) * 100
    : 0;

  // Last month vs current month comparison
  const lastMonth = data.length > 1 ? data[data.length - 2] : null;
  const currentMonth = data[data.length - 1];

  const additionsComparison = lastMonth
    ? ((currentMonth.additions || 0) - (lastMonth.additions || 0)) / (lastMonth.additions || 1) * 100
    : 0;

  const ExitsComparison = lastMonth
    ? ((currentMonth.Exits || 0) - (lastMonth.Exits || 0)) / (lastMonth.Exits || 1) * 100
    : 0;

  // Top 10 states by selected metric (for heatmap, affected by timeRange)
  const top10States = useMemo(() => {
    const filteredData = stateWiseData.map(state => {
      let value = 0;
      if (timeRange === 'monthly') value = state.additions;
      else if (timeRange === 'quarterly') value = state.additionsQtr || state.additions; // fallback
      else if (timeRange === 'ytd') value = state.additionsYtd || state.additions;
      return { ...state, value };
    }).filter(s => s.value > 0).sort((a, b) => b.value - a.value).slice(0, 10);
    return filteredData;
  }, [stateWiseData, timeRange]);

  // Top 10 states by headcount (for bar chart, NOT affected by timeRange)
  const top10ByHeadcount = useMemo(() => {
    return stateWiseData
      .filter(s => s.headcount > 0)
      .sort((a, b) => b.headcount - a.headcount)
      .slice(0, 10);
  }, [stateWiseData]);

  // High attrition stores
  const highAttritionStores = useMemo(() => {
    return topStores
      .sort((a, b) => b.attritionRate - a.attritionRate)
      .slice(0, 10);
  }, [topStores]);

  return (
    <div className="space-y-6 px-4 py-6">
      {/* Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-blue-700 mb-1">Total Employees</p>
                <h3 className="text-3xl font-bold text-blue-900">{formatNumber(totalEmployees)}</h3>
                <div className={`flex items-center mt-2 ${employeeChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {employeeChange >= 0 ? (
                    <ArrowUp className="h-4 w-4 mr-1" />
                  ) : (
                    <ArrowDown className="h-4 w-4 mr-1" />
                  )}
                  <span className="text-sm font-medium">{Math.abs(employeeChange).toFixed(1)}%</span>
                  <span className="text-sm text-blue-600 ml-1">from last month</span>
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
                <p className="text-sm font-medium text-green-700 mb-1">New Hires</p>
                <h3 className="text-3xl font-bold text-green-900">{formatNumber(totalAdditions)}</h3>
                <div className={`flex items-center mt-1 ${additionsComparison >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {additionsComparison >= 0 ? (
                    <ArrowUp className="h-3 w-3 mr-1" />
                  ) : (
                    <ArrowDown className="h-3 w-3 mr-1" />
                  )}
                  <span className="text-xs font-medium">
                    {Math.abs(additionsComparison).toFixed(1)}% {additionsComparison >= 0 ? 'increase' : 'decrease'}
                  </span>
                </div>
              </div>
              <div className="bg-green-200 p-3 rounded-full">
                <ArrowUp className="h-6 w-6 text-green-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-red-50 to-red-100 border-red-200">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-red-700 mb-1">Exits</p>
                <h3 className="text-3xl font-bold text-red-900">{formatNumber(totalExits)}</h3>
                <div className={`flex items-center mt-1 ${ExitsComparison >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {ExitsComparison >= 0 ? (
                    <ArrowUp className="h-3 w-3 mr-1" />
                  ) : (
                    <ArrowDown className="h-3 w-3 mr-1" />
                  )}
                  <span className="text-xs font-medium">
                    {Math.abs(ExitsComparison).toFixed(1)}% {ExitsComparison >= 0 ? 'increase' : 'decrease'}
                  </span>
                </div>
              </div>
              <div className="bg-red-200 p-3 rounded-full">
                <ArrowDown className="h-6 w-6 text-red-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-purple-700 mb-1">Net Change</p>
                <h3 className={`text-3xl font-bold ${netEmployeeChange >= 0 ? 'text-purple-900' : 'text-red-700'}`}>
                  {netEmployeeChange >= 0 ? '+' : ''}{formatNumber(netEmployeeChange)}
                </h3>
                <div className="text-sm text-purple-600 mt-2">Hires minus Exits</div>
              </div>
              <div className={`p-3 rounded-full ${netEmployeeChange >= 0 ? 'bg-purple-200' : 'bg-red-200'}`}>
                {netEmployeeChange >= 0 ? (
                  <ArrowUp className="h-6 w-6 text-purple-700" />
                ) : (
                  <ArrowDown className="h-6 w-6 text-red-700" />
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      {/* Additions & Exits Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-lg border border-gray-100 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl">
          <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100 p-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-green-100 rounded-lg">
                <ArrowUp className="h-5 w-5 text-green-600" />
              </div>
              <CardTitle className="text-gray-800 font-semibold">Employee Additions</CardTitle>
            </div>
            <CardDescription className="text-gray-500 text-sm mt-1">
              {timeRange === 'monthly' && 'Monthly new Hires'}
              {timeRange === 'quarterly' && 'Quarterly new Hires'}
              {timeRange === 'ytd' && 'Year-to-date new Hires'}
            </CardDescription>
          </CardTitle>
          <CardContent className="pt-6 px-2 pb-2">
            <div className="flex justify-end mb-5">
              <Tabs value={timeRange} onValueChange={setTimeRange}>
                <TabsList className="grid grid-cols-3 bg-gray-100 p-1 rounded-xl w-fit shadow-sm">
                  <TabsTrigger
                    value="monthly"
                    className="text-sm py-1.5 px-3 data-[state=active]:bg-white data-[state=active]:text-green-700 data-[state=active]:shadow-sm rounded-lg transition-all duration-200 font-medium"
                  >
                    Monthly
                  </TabsTrigger>
                  <TabsTrigger
                    value="quarterly"
                    className="text-sm py-1.5 px-3 data-[state=active]:bg-white data-[state=active]:text-green-700 data-[state=active]:shadow-sm rounded-lg transition-all duration-200 font-medium"
                  >
                    Quarterly
                  </TabsTrigger>
                  <TabsTrigger
                    value="ytd"
                    className="text-sm py-1.5 px-3 data-[state=active]:bg-white data-[state=active]:text-green-700 data-[state=active]:shadow-sm rounded-lg transition-all duration-200 font-medium"
                  >
                    YTD
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={performanceData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="6 6" stroke="#f3f4f6" vertical={false} />
                <XAxis
                  dataKey={dataXKey}
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => Math.abs(value)}
                />
                <Tooltip
                  formatter={(value, name) => [
                    Math.abs(value),
                    name === 'additions' ? 'New Hires' : 'Exits'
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
                />
                <Area
                  type="monotone"
                  dataKey="additions"
                  stroke="#10b981"
                  strokeWidth={3}
                  fill="url(#colorAddition)"
                  dot={{
                    fill: '#10b981',
                    stroke: '#fff',
                    strokeWidth: 2,
                    r: 4,
                  }}
                  activeDot={{
                    r: 6,
                    fill: '#10b981',
                    stroke: '#fff',
                    strokeWidth: 2,
                  }}
                />
                <defs>
                  <linearGradient id="colorAddition" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-lg border border-gray-100 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl">
          <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100 p-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-red-100 rounded-lg">
                <ArrowDown className="h-5 w-5 text-red-600" />
              </div>
              <CardTitle className="text-gray-800 font-semibold">Employee Exits</CardTitle>
            </div>
            <CardDescription className="text-gray-500 text-sm mt-1">
              {timeRange === 'monthly' && 'Monthly attrition'}
              {timeRange === 'quarterly' && 'Quarterly attrition'}
              {timeRange === 'ytd' && 'Year-to-date attrition'}
            </CardDescription>
          </CardTitle>
          <CardContent className="pt-6 px-2 pb-2">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={performanceData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="6 6" stroke="#f3f4f6" vertical={false} />
                <XAxis
                  dataKey={dataXKey}
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  domain={['dataMin', 0]}
                  tickFormatter={(value) => Math.abs(value)}
                />
                <Tooltip
                  formatter={(value) => [Math.abs(value), 'Exits']}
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
                <Line
                  type="monotone"
                  dataKey="Exits"
                  stroke="#ef4444"
                  strokeWidth={3}
                  dot={{
                    fill: '#ef4444',
                    stroke: '#fff',
                    strokeWidth: 2,
                    r: 4,
                  }}
                  activeDot={{
                    r: 6,
                    fill: '#ef4444',
                    stroke: '#fff',
                    strokeWidth: 2,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="Exits"
                  fill="url(#colorReduction)"
                  stroke="none"
                />
                <defs>
                  <linearGradient id="colorReduction" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity={0.1} />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity={0.3} />
                  </linearGradient>
                </defs>
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Comparison Section */}
      <Card className="shadow-lg border border-gray-100 rounded-xl overflow-hidden">
        <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100 p-4">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-blue-100 rounded-lg">
              <Calendar className="h-5 w-5 text-blue-600" />
            </div>
            <CardTitle className="text-gray-800 font-semibold">Monthly Comparison</CardTitle>
          </div>
          <CardDescription className="text-gray-500 text-sm mt-1">
            New Hires and Exits compared to previous month
          </CardDescription>
        </CardTitle>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* New Hires Comparison */}
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
                <ArrowUp className="h-4 w-4 text-green-600 mr-2" />
                New Hires Comparison
              </h3>
              {monthlyComparisonData.slice(-6).map((item, index) => (
                <div key={item.month} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                  <span className="text-sm text-gray-600">{item.month}</span>
                  <div className="flex items-center">
                    <span className="font-medium text-gray-900 mr-2">{formatNumber(item.additions || 0)}</span>
                    {item.additionsChange !== 0 && (
                      <span className={`text-xs px-2 py-1 rounded-full ${item.additionsChange >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {item.additionsChange >= 0 ? '↑' : '↓'} {Math.abs(item.additionsChange).toFixed(1)}%
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Exits Comparison */}
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
                <ArrowDown className="h-4 w-4 text-red-600 mr-2" />
                Exits Comparison
              </h3>
              {monthlyComparisonData.slice(-6).map((item, index) => (
                <div key={item.month} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                  <span className="text-sm text-gray-600">{item.month}</span>
                  <div className="flex items-center">
                    <span className="font-medium text-gray-900 mr-2">{formatNumber(item.Exits || 0)}</span>
                    {item.ExitsChange !== 0 && (
                      <span className={`text-xs px-2 py-1 rounded-full ${item.ExitsChange >= 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                        {item.ExitsChange >= 0 ? '↑' : '↓'} {Math.abs(item.ExitsChange).toFixed(1)}%
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>


      {/* Net Change Chart */}
      <Card className="shadow-lg border border-gray-100 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl">
        <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100 p-4">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-purple-100 rounded-lg">
              <TrendingUp className="h-5 w-5 text-purple-600" />
            </div>
            <CardTitle className="text-gray-800 font-semibold">Net Employee Change</CardTitle>
          </div>
          <CardDescription className="text-gray-500 text-sm mt-1">
            Monthly net change (Hires minus Exits)
          </CardDescription>
        </CardTitle>
        <CardContent className="pt-6 px-2 pb-2">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={netChangeData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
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
              />
              <Tooltip
                formatter={(value) => [value, 'Net Change']}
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
              <Bar
                dataKey="netChange"
                fill="#8884d8"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* The rest of the dashboard components remain the same */}
      {/* State-wise Performance Heatmap */}
      <Card className="rounded-xl overflow-hidden transition-all duration-300">
        <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100 p-4">
          <div className="flex items-center space-x-2 mb-1">
            <div className="p-1.5 bg-blue-100 rounded-lg">
              <MapPin className="h-5 w-5 text-blue-600" />
            </div>
            <CardTitle className="text-gray-800 font-semibold">State-wise Employee Performance</CardTitle>
          </div>
          <CardDescription className="text-gray-500">
            Interactive India map showing employee trends across states
          </CardDescription>
        </CardTitle>
        <CardContent className="p-6">
          <Tabs value={selectedMetric} onValueChange={setSelectedMetric} className="space-y-6">
            <TabsList className="grid h-[50px] w-full grid-cols-3 bg-gray-100 p-1 rounded-xl shadow-sm">
              <TabsTrigger
                value="additions"
                className="py-2 text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-green-600 rounded-lg transition-all font-medium"
              >
                New Hires
              </TabsTrigger>
              <TabsTrigger
                value="Exits"
                className="py-2 text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-red-600 rounded-lg transition-all font-medium"
              >
                Attrition
              </TabsTrigger>
              <TabsTrigger
                value="incentives"
                className="py-2 text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-amber-600 rounded-lg transition-all font-medium"
              >
                Incentives
              </TabsTrigger>
            </TabsList>
            <div className="flex justify-center">
              <Tabs value={timeRange} onValueChange={setTimeRange}>
                <TabsList className="grid grid-cols-3 bg-gray-100 p-1 rounded-xl w-fit h-10 shadow-sm">
                  <TabsTrigger
                    value="monthly"
                    className="text-sm py-1.5 px-5 data-[state=active]:bg-white data-[state=active]:text-green-700 data-[state=active]:shadow-sm rounded-lg transition-all duration-200 font-medium"
                  >
                    Monthly
                  </TabsTrigger>
                  <TabsTrigger
                    value="quarterly"
                    className="text-sm py-1.5 px-3 data-[state=active]:bg-white data-[state=active]:text-green-700 data-[state=active]:shadow-sm rounded-lg transition-all duration-200 font-medium"
                  >
                    Quarterly
                  </TabsTrigger>
                  <TabsTrigger
                    value="ytd"
                    className="text-sm py-1.5 px-3 data-[state=active]:bg-white data-[state=active]:text-green-700 data-[state=active]:shadow-sm rounded-lg transition-all duration-200 font-medium"
                  >
                    YTD
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <div className="bg-white rounded-xl p-4 transition-shadow duration-300">
                  <IndiaHeatMap
                    data={stateWiseData}
                    metric={selectedMetric}
                    timeRange={timeRange}
                    onStateClick={setSelectedState}
                    onStateHover={setHoveredState}
                  />
                </div>
              </div>
              <div className="space-y-6">
                <div className="text-center p-5 bg-gradient-to-br from-slate-50 to-gray-50 rounded-xl border">
                  <h3 className="text-lg font-semibold text-gray-800 capitalize">
                    {selectedMetric === 'additions' && 'New Hires'}
                    {selectedMetric === 'Exits' && 'Attrition'}
                    {selectedMetric === 'incentives' && 'Incentive Recipients'}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Click or hover on a state to see details</p>
                </div>

                {selectedState || hoveredState ? (
                  <Card>
                    <div className="p-5">
                      <h4 className="font-semibold text-gray-800 flex items-center mb-4">
                        <MapPin className="h-5 w-5 mr-2 text-blue-600" />
                        <span className="text-base">{(selectedState || hoveredState).name || (selectedState || hoveredState).state || 'Unknown State'}</span>
                      </h4>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 bg-white rounded-lg">
                          <span className="text-sm text-gray-600">New Hires</span>
                          <div className="text-right">
                            {isNaN((selectedState || hoveredState).additions) || (selectedState || hoveredState).additions == null ? (
                              <p className="font-semibold text-gray-400 italic">No data</p>
                            ) : (
                              <>
                                <p className="font-semibold text-gray-900">
                                  {formatNumber((selectedState || hoveredState).additions)}
                                </p>
                                <div
                                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${(selectedState || hoveredState).additionsChange >= 0
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-red-100 text-red-700'
                                    }`}
                                >
                                  {(selectedState || hoveredState).additionsChange >= 0 ? (
                                    <TrendingUp className="h-3 w-3 mr-1" />
                                  ) : (
                                    <TrendingDown className="h-3 w-3 mr-1" />
                                  )}
                                  {(selectedState || hoveredState).additionsChange >= 0 ? '+' : ''}
                                  {isNaN((selectedState || hoveredState).additionsChange)
                                    ? '0%'
                                    : `${Math.abs((selectedState || hoveredState).additionsChange)}%`}
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex justify-between items-center p-2 bg-white rounded-lg">
                          <span className="text-sm text-gray-600">Attrition</span>
                          <div className="text-right">
                            {isNaN((selectedState || hoveredState).Exits) || (selectedState || hoveredState).Exits == null ? (
                              <p className="font-semibold text-gray-400 italic">No data</p>
                            ) : (
                              <>
                                <p className="font-semibold text-gray-900">
                                  {formatNumber((selectedState || hoveredState).Exits)}
                                </p>
                                <div
                                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${(selectedState || hoveredState).ExitsChange >= 0
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-green-100 text-green-700'
                                    }`}
                                >
                                  {(selectedState || hoveredState).ExitsChange >= 0 ? (
                                    <TrendingUp className="h-3 w-3 mr-1" />
                                  ) : (
                                    <TrendingDown className="h-3 w-3 mr-1" />
                                  )}
                                  {(selectedState || hoveredState).ExitsChange >= 0 ? '+' : ''}
                                  {isNaN((selectedState || hoveredState).ExitsChange)
                                    ? '0%'
                                    : `${Math.abs((selectedState || hoveredState).ExitsChange)}%`}
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                        {selectedMetric === 'incentives' && (
                          <div className="flex justify-between items-center p-2 bg-white rounded-lg">
                            <span className="text-sm text-gray-600">Incentive Recipients</span>
                            <div className="text-right">
                              {isNaN((selectedState || hoveredState).incentives) || (selectedState || hoveredState).incentives == null ? (
                                <p className="font-semibold text-gray-400 italic">No data</p>
                              ) : (
                                <p className="font-semibold text-gray-900">
                                  {formatNumber((selectedState || hoveredState).incentives)}
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ) : (
                  <Card className="bg-white border border-white text-center p-8">
                    <MapPin className="h-20 w-16 mx-auto mb-4 text-blue-300 opacity-90" />
                    <p className="text-gray-500 text-sm">Hover or click on a state</p>
                  </Card>
                )}

                {selectedState && (
                  <button
                    onClick={() => setSelectedState(null)}
                    className="w-full mt-2 text-xs text-blue-600 hover:text-blue-800 underline hover:bg-blue-50 py-1 rounded transition-colors"
                  >
                    Clear selection
                  </button>
                )}

                <Card className="bg-white border border-gray-200 shadow-sm">
                  <div className="p-5">
                    <h4 className="font-semibold text-gray-800 flex items-center mb-4">
                      <Trophy className="h-5 w-5 mr-2 text-amber-500" />
                      Top 5 States
                    </h4>
                    <div className="space-y-3">
                      {stateWiseData
                        .sort((a, b) => (b[selectedMetric] || 0) - (a[selectedMetric] || 0))
                        .slice(0, 5)
                        .map((state, index) => (
                          <div
                            key={state.state}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-white hover:shadow transition-all duration-200 group border border-transparent hover:border-gray-200"
                          >
                            <div className="flex items-center space-x-3">
                              <Badge
                                variant="secondary"
                                className={`w-7 h-7 text-xs font-bold flex items-center justify-center shadow-sm ${index === 0
                                  ? 'bg-amber-100 text-amber-800 ring-2 ring-amber-200'
                                  : index === 1
                                    ? 'bg-slate-100 text-slate-800'
                                    : index === 2
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-gray-100 text-gray-700'
                                  }`}
                              >
                                {index + 1}
                              </Badge>
                              <span className="text-sm font-medium text-gray-800 truncate group-hover:text-blue-700 transition-colors">
                                {state.state}
                              </span>
                            </div>
                            <span className="text-sm font-bold text-gray-900 tabular-nums">
                              {formatNumber(state[selectedMetric])}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </Tabs>
        </CardContent>
      </Card>

      {/* Employee Count by State (Top 10) - Unaffected by timeRange */}
      <Card className="shadow-lg border border-gray-100 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl">
        <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100 p-4">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-blue-100 rounded-lg">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <CardTitle className="text-gray-800 font-semibold">Employee Count by State (Top 10)</CardTitle>
          </div>
          <CardDescription className="text-gray-500 text-sm mt-1">
            Current employee headcount in top 10 states
          </CardDescription>
        </CardTitle>
        <CardContent className="pt-6 px-2 pb-2">
          <ResponsiveContainer width="100%" height={350}>
            <BarChart
              data={top10ByHeadcount}
              margin={{ top: 10, right: 25, left: 0, bottom: 70 }}
            >
              <CartesianGrid strokeDasharray="6 6" stroke="#f3f4f6" vertical={false} />
              <XAxis
                dataKey="state"
                interval={0}
                angle={-45}
                textAnchor="end"
                height={10}
                tick={{ fill: '#6b7280', fontSize: 12 }}
                axisLine={true}
                tickLine={true}
              />
              <YAxis
                tick={{ fill: '#6b7280', fontSize: 12 }}
                axisLine={true}
                tickLine={true}
                tickFormatter={(value) => value.toString()}
              />
              <Tooltip
                labelFormatter={(label) => `State: ${label}`}
                formatter={(value) => [value, 'Employees']}
                contentStyle={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                  fontSize: '14px',
                  fontWeight: '500',
                  padding: '12px 16px'
                }}
                cursor={{ fill: '#f8fafc' }}
              />
              <Bar
                dataKey="headcount"
                fill={pastelColors[8]}
                name="Employees"
                radius={[8, 8, 0, 0]}
                activeBar={<Rectangle fill={pastelColors[8]} stroke="#fff" strokeWidth={2} />}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* High Attrition Stores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-xl shadow-lg overflow-hidden">
          <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100 p-4">
            <div className="flex items-center space-x-2 mb-1">
              <div className="p-1.5 bg-red-100 rounded-lg">
                <TrendingDown className="h-5 w-5 text-red-600" />
              </div>
              <CardTitle className="text-gray-800 font-semibold">Top 10 Stores by Attrition Rate</CardTitle>
            </div>
            <CardDescription className="text-gray-500">
              Locations with highest employee turnover
            </CardDescription>
          </CardTitle>
          <CardContent className="pt-6">
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={highAttritionStores.map((store, index) => ({
                    name: `${store.name} (${store.state})`,
                    value: store.attritionRate || 5,
                    fill: pastelColors[index % pastelColors.length],
                  }))}
                  cx="50%"
                  cy="50%"
                  outerRadius={110}
                  innerRadius={65}
                  paddingAngle={1.5}
                  dataKey="value"
                  label={({ name, percent }) => {
                    const label = name.split(' (')[0];
                    return `${label} (${(percent * 100).toFixed(0)}%)`;
                  }}
                  labelLine={{
                    stroke: '#d1d5db',
                    strokeWidth: 1,
                  }}
                >
                  {highAttritionStores.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={pastelColors[index % pastelColors.length]}
                      stroke="#fff"
                      strokeWidth={2}
                      className="transition-all duration-200 hover:stroke-red-300 hover:stroke-3"
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [value, 'Attrition Rate (%)']}
                  content={({ payload }) => {
                    if (payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 shadow-lg border rounded-lg text-sm min-w-48">
                          <p className="font-semibold text-gray-800">{data.name}</p>
                          <p className="text-gray-600">
                            <span className="font-semibold">{data.value}%</span> attrition rate
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-lg rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl">
          <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100 p-4">
            <div className="flex items-center space-x-2 mb-1">
              <div className="p-1.5 bg-sky-100 rounded-lg">
                <Users className="h-5 w-5 text-sky-600" />
              </div>
              <CardTitle className="text-gray-800 font-semibold">Attrition Details</CardTitle>
            </div>
            <CardDescription className="text-gray-500">
              Monthly employee turnover by location
            </CardDescription>
          </CardTitle>
          <CardContent className="pt-6">
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
              {highAttritionStores.map((store, index) => (
                <div
                  key={store.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-white hover:shadow transition-all duration-200 group border border-transparent hover:border-gray-200"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full shadow-sm ring-2 ring-white group-hover:ring-3 transition-all duration-200"
                      style={{ backgroundColor: pastelColors[index % pastelColors.length] }}
                    />
                    <div>
                      <p className="font-semibold text-sm text-gray-800">{store.name}</p>
                      <p className="text-xs text-gray-500">
                        {store.city}, <span className="font-medium">{store.state}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm text-gray-900 tabular-nums">
                      {store.attritionRate.toFixed(1)}%
                    </p>
                    <p className="text-xs text-red-600 font-medium">Attrition Rate</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// === MOCK DATA ===
const mockData = [
  { month: 'January', shortMonth: 'Jan', totalHeadcount: 9200, additions: 12, Exits: 3 },
  { month: 'February', shortMonth: 'Feb', totalHeadcount: 9450, additions: 15, Exits: 2 },
  { month: 'March', shortMonth: 'Mar', totalHeadcount: 9700, additions: 18, Exits: 5 },
  { month: 'April', shortMonth: 'Apr', totalHeadcount: 10000, additions: 20, Exits: 4 },
  { month: 'May', shortMonth: 'May', totalHeadcount: 10300, additions: 25, Exits: 5 },
  { month: 'June', shortMonth: 'Jun', totalHeadcount: 10600, additions: 28, Exits: 3 },
  { month: 'July', shortMonth: 'Jul', totalHeadcount: 10900, additions: 22, Exits: 2 },
  { month: 'August', shortMonth: 'Aug', totalHeadcount: 11250, additions: 30, Exits: 4 },
  { month: 'September', shortMonth: 'Sep', totalHeadcount: 11600, additions: 28, Exits: 3 },
  { month: 'October', shortMonth: 'Oct', totalHeadcount: 12000, additions: 35, Exits: 2 },
  { month: 'November', shortMonth: 'Nov', totalHeadcount: 12350, additions: 30, Exits: 5 },
  { month: 'December', shortMonth: 'Dec', totalHeadcount: 12700, additions: 35, Exits: 4 }
];

const mockStateWiseData = [
  { state: 'Maharashtra', additions: 80, Exits: 15, incentives: 200, additionsChange: 10, ExitsChange: 5, headcount: 1250 },
  { state: 'Tamil Nadu', additions: 75, Exits: 12, incentives: 180, additionsChange: 12, ExitsChange: 3, headcount: 1100 },
  { state: 'Karnataka', additions: 70, Exits: 18, incentives: 170, additionsChange: 8, ExitsChange: 6, headcount: 1050 },
  { state: 'Uttar Pradesh', additions: 65, Exits: 10, incentives: 150, additionsChange: 5, ExitsChange: 2, headcount: 980 },
  { state: 'Gujarat', additions: 60, Exits: 12, incentives: 140, additionsChange: 4, ExitsChange: 4, headcount: 920 },
  { state: 'Delhi', additions: 55, Exits: 8, incentives: 130, additionsChange: 6, ExitsChange: 1, headcount: 890 },
  { state: 'Rajasthan', additions: 50, Exits: 15, incentives: 120, additionsChange: 7, ExitsChange: 5, headcount: 840 },
  { state: 'West Bengal', additions: 45, Exits: 10, incentives: 110, additionsChange: 3, ExitsChange: 2, headcount: 800 },
  { state: 'Punjab', additions: 40, Exits: 8, incentives: 100, additionsChange: 5, ExitsChange: 3, headcount: 750 },
  { state: 'Andhra Pradesh', additions: 35, Exits: 9, incentives: 95, additionsChange: 6, ExitsChange: 4, headcount: 700 },
];

const mockTopStores = [
  { id: 1, name: 'Mumbai Central', city: 'Mumbai', state: 'Maharashtra', attritionRate: 18.5 },
  { id: 2, name: 'Indira Nagar', city: 'Bangalore', state: 'Karnataka', attritionRate: 16.2 },
  { id: 3, name: 'Anna Nagar', city: 'Chennai', state: 'Tamil Nadu', attritionRate: 15.8 },
  { id: 4, name: 'Connaught Place', city: 'Delhi', state: 'Delhi', attritionRate: 14.5 },
  { id: 5, name: 'Salt Lake', city: 'Kolkata', state: 'West Bengal', attritionRate: 14.0 },
  { id: 6, name: 'Vadodara Main', city: 'Vadodara', state: 'Gujarat', attritionRate: 13.8 },
  { id: 7, name: 'Jaipur Central', city: 'Jaipur', state: 'Rajasthan', attritionRate: 13.5 },
  { id: 8, name: 'Ludhiana City', city: 'Ludhiana', state: 'Punjab', attritionRate: 13.0 },
  { id: 9, name: 'Visakhapatnam', city: 'Visakhapatnam', state: 'Andhra Pradesh', attritionRate: 12.8 },
  { id: 10, name: 'Noida Sector 18', city: 'Noida', state: 'Uttar Pradesh', attritionRate: 12.5 },
];

export default function HRDashboardDemo() {
  return (
    <HRDashboard
      data={mockData}
      stateWiseData={mockStateWiseData}
      topStores={mockTopStores}
    />
  );
}