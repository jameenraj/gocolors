import React, { useState } from 'react';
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
  Rectangle
} from 'recharts';
import { TrendingUp, TrendingDown, MapPin, Users, Store, ChevronRight, ArrowUp, ArrowDown, Trophy } from 'lucide-react';
import IndiaHeatMap from './IndiaHeatMap';

const StoreStatistics = ({ data, stateWiseData, topStores }) => {
  const [selectedState, setSelectedState] = useState(null); // Track clicked state
  const [hoveredState, setHoveredState] = useState(null);
  const [selectedMetric, setSelectedMetric] = useState('storeCount');
  const [timeRange, setTimeRange] = useState('monthly');

  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-IN').format(value);
  };

  // Pastel colors for charts
  const pastelColors = [
    '#93c5fd', '#6ee7b7', '#fcd34d', '#fca5a5', '#d8b4fe',
    '#f9a8d4', '#5eead4', '#fdba74', '#c4b5fd', '#67e8f9',
    '#86efac', '#fda4af', '#a5b4fc', '#fde68a', '#bae6fd'
  ];

  // Top 10 states by store count
  const top10States = stateWiseData
    .sort((a, b) => b.storeCount - a.storeCount)
    .slice(0, 10);

  // Monthly net change data (additions and reductions)
  const netChangeData = data.map((item, index) => {
    const netAddition = item.netAddition || 0;
    const netReduction = item.netReduction || 0;

    return {
      month: item.shortMonth,
      netAddition,
      netReduction: -Math.abs(netReduction), // Negative for downward bars
    };
  });

  // Quarterly aggregation
  const quarterlyNetChange = [
    { quarter: 'Q1', netAddition: 45, netReduction: -12 },
    { quarter: 'Q2', netAddition: 62, netReduction: -8 },
    { quarter: 'Q3', netAddition: 53, netReduction: -10 },
    { quarter: 'Q4', netAddition: 70, netReduction: -6 }
  ];

  const performanceData = timeRange === 'monthly' ? netChangeData : quarterlyNetChange;
  const dataXKey = timeRange === 'monthly' ? 'month' : 'quarter';

  // Calculate overall stats for the header
  const totalStores = data[data.length - 1]?.totalStores || 0;
  const totalEmployees = data[data.length - 1]?.totalHeadcount || 0;
  const totalNetAdditions = data.reduce((sum, item) => sum + (item.netAddition || 0), 0);
  const totalNetReductions = Math.abs(data.reduce((sum, item) => sum + (item.netReduction || 0), 0));

  // MoM changes
  const storeChange = data.length > 1
    ? ((data[data.length - 1].totalStores - data[data.length - 2].totalStores) / data[data.length - 2].totalStores) * 100
    : 0;

  const employeeChange = data.length > 1
    ? ((data[data.length - 1].totalHeadcount - data[data.length - 2].totalHeadcount) / data[data.length - 2].totalHeadcount) * 100
    : 0;

  return (
    <div className="space-y-6 px-4 py-6">
      {/* Header with overall stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-blue-700 mb-1">Total Stores</p>
                <h3 className="text-3xl font-bold text-blue-900">{formatNumber(totalStores)}</h3>
                <div className={`flex items-center mt-2 ${storeChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {storeChange >= 0 ? (
                    <ArrowUp className="h-4 w-4 mr-1" />
                  ) : (
                    <ArrowDown className="h-4 w-4 mr-1" />
                  )}
                  <span className="text-sm font-medium">{Math.abs(storeChange).toFixed(1)}%</span>
                  <span className="text-sm text-blue-600 ml-1">from last month</span>
                </div>
              </div>
              <div className="bg-blue-200 p-3 rounded-full">
                <Store className="h-6 w-6 text-blue-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-green-700 mb-1">Net Additions</p>
                <h3 className="text-3xl font-bold text-green-900">{formatNumber(totalNetAdditions)}</h3>
                <div className="text-sm text-green-600 mt-2">New stores opened</div>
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
                <p className="text-sm font-medium text-red-700 mb-1">Net Reductions</p>
                <h3 className="text-3xl font-bold text-red-900">{formatNumber(totalNetReductions)}</h3>
                <div className="text-sm text-red-600 mt-2">Stores closed</div>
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
                <p className="text-sm font-medium text-purple-700 mb-1">Total Employees</p>
                <h3 className="text-3xl font-bold text-purple-900">{formatNumber(totalEmployees)}</h3>
                <div className={`flex items-center mt-2 ${employeeChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {employeeChange >= 0 ? (
                    <ArrowUp className="h-4 w-4 mr-1" />
                  ) : (
                    <ArrowDown className="h-4 w-4 mr-1" />
                  )}
                  <span className="text-sm font-medium">{Math.abs(employeeChange).toFixed(1)}%</span>
                  <span className="text-sm text-purple-600 ml-1">from last month</span>
                </div>
              </div>
              <div className="bg-purple-200 p-3 rounded-full">
                <Users className="h-6 w-6 text-purple-700" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Net Addition & Reduction Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-lg border border-gray-100 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl">
          <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-green-100 rounded-lg">
                <ArrowUp className="h-5 w-5 text-green-600" />
              </div>
              <CardTitle className="text-gray-800 font-semibold">Net Store Additions</CardTitle>
            </div>
            <CardDescription className="text-gray-500 text-sm mt-1">
              Monthly number of new stores opened
            </CardDescription>
          </CardTitle>
          <CardContent className="pt-6 px-2 pb-2">
            <div className="flex justify-end mb-5">
              <Tabs value={timeRange} onValueChange={setTimeRange}>
                <TabsList className="grid grid-cols-2 bg-gray-100 p-1 rounded-xl w-fit shadow-sm">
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
                    name === 'netAddition' ? 'New Stores Opened' : 'Stores Closed'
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
                  dataKey="netAddition"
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
          <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-red-100 rounded-lg">
                <ArrowDown className="h-5 w-5 text-red-600" />
              </div>
              <CardTitle className="text-gray-800 font-semibold">Net Store Reductions</CardTitle>
            </div>
            <CardDescription className="text-gray-500 text-sm mt-1">
              Monthly number of stores closed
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
                  formatter={(value) => [Math.abs(value), 'Stores Closed']}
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
                  dataKey="netReduction"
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
                  dataKey="netReduction"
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

      {/* Store Count by State */}
      <Card className="shadow-lg border border-gray-100 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl">
        <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-blue-100 rounded-lg">
              <Store className="h-5 w-5 text-blue-600" />
            </div>
            <CardTitle className="text-gray-800 font-semibold">Store Count by State (Top 10)</CardTitle>
          </div>
          <CardDescription className="text-gray-500 text-sm mt-1">
            Distribution of stores across top performing states
          </CardDescription>
        </CardTitle>
        <CardContent className="pt-6 px-2 pb-2">
          <ResponsiveContainer width="100%" height={350}>
            <BarChart
              data={top10States}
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
                formatter={(value) => [value, 'Stores']}
                contentStyle={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                  fontSize: '14px',
                  fontWeight: '500',
                  padding: '12px 16px',
                }}
                cursor={{ fill: '#f8fafc' }}
              />
              <Bar
                dataKey="storeCount"
                fill={pastelColors[8]}
                name="Stores"
                radius={[8, 8, 0, 0]}
                activeBar={<Rectangle fill={pastelColors[8]} stroke="#fff" strokeWidth={2} />}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* State-wise Performance Heatmap */}
      <Card className="rounded-xl overflow-hidden transition-all duration-300">
        <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100">
          <div className="flex items-center space-x-2 mb-1">
            <div className="p-1.5 bg-blue-100 rounded-lg">
              <MapPin className="h-5 w-5 text-blue-600" />
            </div>
            <CardTitle className="text-gray-800 font-semibold">State-wise Performance Heatmap</CardTitle>
          </div>
          <CardDescription className="text-gray-500">
            Interactive India map showing store performance across states
          </CardDescription>
        </CardTitle>
        <CardContent className="p-6">
          <Tabs value={selectedMetric} onValueChange={setSelectedMetric} className="space-y-6">
            <TabsList className="grid h-[50px] w-full grid-cols-2 bg-gray-100 p-1 rounded-xl shadow-sm">
              <TabsTrigger
                value="storeCount"
                className="py-2 text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-blue-600 rounded-lg transition-all font-medium"
              >
                Store Count
              </TabsTrigger>
              <TabsTrigger
                value="headcount"
                className="py-2 text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-purple-600 rounded-lg transition-all font-medium"
              >
                Employee Count
              </TabsTrigger>
            </TabsList>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-300">
                  <IndiaHeatMap
                    data={stateWiseData}
                    metric={selectedMetric}
                    onStateClick={setSelectedState}
                  />
                </div>
              </div>
              <div className="space-y-6">
                <div className="text-center p-5 bg-gradient-to-br from-slate-50 to-gray-50 rounded-xl border">
                  <h3 className="text-lg font-semibold text-gray-800 capitalize">
                    {selectedMetric === 'storeCount' && 'Store Count'}
                    {selectedMetric === 'headcount' && 'Employee Count'}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Click or hover on a state to see details</p>
                </div>

                {/* State Details Card */}
                {selectedState || hoveredState ? (
                  <Card className="transition-all duration-300 transform hover:scale-[1.01]">
                    <div className="p-5">
                      <h4 className="font-semibold text-gray-800 flex items-center mb-4">
                        <MapPin className="h-5 w-5 mr-2 text-blue-600" />
                        <span className="text-base">{(selectedState || hoveredState).state}</span>
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm">
                          <span className="text-sm text-gray-600">Stores</span>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">
                              {formatNumber((selectedState || hoveredState).storeCount)}
                            </p>
                            <div
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                (selectedState || hoveredState).storeCountChange >= 0
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {(selectedState || hoveredState).storeCountChange >= 0 ? (
                                <TrendingUp className="h-3 w-3 mr-1" />
                              ) : (
                                <TrendingDown className="h-3 w-3 mr-1" />
                              )}
                              {(selectedState || hoveredState).storeCountChange >= 0 ? '+' : ''}
                              {Math.abs((selectedState || hoveredState).storeCountChange)}%
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm">
                          <span className="text-sm text-gray-600">Employees</span>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">
                              {formatNumber((selectedState || hoveredState).headcount)}
                            </p>
                            <div
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                (selectedState || hoveredState).headcountChange >= 0
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {(selectedState || hoveredState).headcountChange >= 0 ? (
                                <TrendingUp className="h-3 w-3 mr-1" />
                              ) : (
                                <TrendingDown className="h-3 w-3 mr-1" />
                              )}
                              {(selectedState || hoveredState).headcountChange >= 0 ? '+' : ''}
                              {Math.abs((selectedState || hoveredState).headcountChange)}%
                            </div>
                          </div>
                        </div>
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
                                className={`w-7 h-7 text-xs font-bold flex items-center justify-center shadow-sm ${
                                  index === 0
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

      {/* Top Performing Stores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-xl shadow-lg overflow-hidden">
          <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100">
            <div className="flex items-center space-x-2 mb-1">
              <div className="p-1.5 bg-emerald-100 rounded-lg">
                <Store className="h-5 w-5 text-emerald-600" />
              </div>
              <CardTitle className="text-gray-800 font-semibold">Top 10 Stores by Net Growth</CardTitle>
            </div>
            <CardDescription className="text-gray-500">
              Stores with highest net additions (opened - closed)
            </CardDescription>
          </CardTitle>
          <CardContent className="pt-6">
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={topStores.map((store, index) => ({
                    name: `${store.name} (${store.state})`,
                    value: store.netGrowth || 5,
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
                  {topStores.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={pastelColors[index % pastelColors.length]}
                      stroke="#fff"
                      strokeWidth={2}
                      className="transition-all duration-200 hover:stroke-emerald-300 hover:stroke-3"
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [value, 'Net Growth']}
                  content={({ payload }) => {
                    if (payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 shadow-lg border rounded-lg text-sm min-w-48">
                          <p className="font-semibold text-gray-800">{data.name}</p>
                          <p className="text-gray-600">
                            <span className="font-semibold">{data.value}</span> net stores added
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
          <CardTitle className="ml-2 rounded-t-xl border-b border-gray-100">
            <div className="flex items-center space-x-2 mb-1">
              <div className="p-1.5 bg-sky-100 rounded-lg">
                <Store className="h-5 w-5 text-sky-600" />
              </div>
              <CardTitle className="text-gray-800 font-semibold">Store Growth Details</CardTitle>
            </div>
            <CardDescription className="text-gray-500">
              Net store growth by location
            </CardDescription>
          </CardTitle>
          <CardContent className="pt-6">
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
              {topStores.map((store, index) => (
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
                      {store.netGrowth || 5}
                    </p>
                    <p className="text-xs text-green-600 font-medium">Net Growth</p>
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

// Mock Data
const mockData = [
  { month: 'January', shortMonth: 'Jan', totalStores: 450, totalHeadcount: 9200, netAddition: 12, netReduction: 3 },
  { month: 'February', shortMonth: 'Feb', totalStores: 462, totalHeadcount: 9450, netAddition: 15, netReduction: 2 },
  { month: 'March', shortMonth: 'Mar', totalStores: 475, totalHeadcount: 9700, netAddition: 18, netReduction: 5 },
  { month: 'April', shortMonth: 'Apr', totalStores: 490, totalHeadcount: 10000, netAddition: 20, netReduction: 4 },
  { month: 'May', shortMonth: 'May', totalStores: 510, totalHeadcount: 10300, netAddition: 25, netReduction: 5 },
  { month: 'June', shortMonth: 'Jun', totalStores: 530, totalHeadcount: 10600, netAddition: 28, netReduction: 3 },
  { month: 'July', shortMonth: 'Jul', totalStores: 550, totalHeadcount: 10900, netAddition: 22, netReduction: 2 },
  { month: 'August', shortMonth: 'Aug', totalStores: 570, totalHeadcount: 11250, netAddition: 30, netReduction: 4 },
  { month: 'September', shortMonth: 'Sep', totalStores: 590, totalHeadcount: 11600, netAddition: 28, netReduction: 3 },
  { month: 'October', shortMonth: 'Oct', totalStores: 615, totalHeadcount: 12000, netAddition: 35, netReduction: 2 },
  { month: 'November', shortMonth: 'Nov', totalStores: 640, totalHeadcount: 12350, netAddition: 30, netReduction: 5 },
  { month: 'December', shortMonth: 'Dec', totalStores: 660, totalHeadcount: 12700, netAddition: 35, netReduction: 4 }
];

const mockStateWiseData = [
  { state: 'Maharashtra', storeCount: 85, headcount: 1800, storeCountChange: 8, headcountChange: 6 },
  { state: 'Tamil Nadu', storeCount: 78, headcount: 1600, storeCountChange: 10, headcountChange: 8 },
  { state: 'Karnataka', storeCount: 75, headcount: 1550, storeCountChange: 12, headcountChange: 10 },
  { state: 'Uttar Pradesh', storeCount: 68, headcount: 1400, storeCountChange: 6, headcountChange: 4 },
  { state: 'Gujarat', storeCount: 62, headcount: 1300, storeCountChange: 5, headcountChange: 5 },
  { state: 'Delhi', storeCount: 58, headcount: 1200, storeCountChange: 4, headcountChange: 3 },
  { state: 'Rajasthan', storeCount: 52, headcount: 1100, storeCountChange: 7, headcountChange: 6 },
  { state: 'West Bengal', storeCount: 48, headcount: 1000, storeCountChange: 3, headcountChange: 2 },
  { state: 'Punjab', storeCount: 45, headcount: 950, storeCountChange: 5, headcountChange: 4 },
  { state: 'Andhra Pradesh', storeCount: 42, headcount: 900, storeCountChange: 6, headcountChange: 5 },
];

const mockTopStores = [
  { id: 1, name: 'Mumbai Central', city: 'Mumbai', state: 'Maharashtra', netGrowth: 12 },
  { id: 2, name: 'Indira Nagar', city: 'Bangalore', state: 'Karnataka', netGrowth: 10 },
  { id: 3, name: 'Anna Nagar', city: 'Chennai', state: 'Tamil Nadu', netGrowth: 9 },
  { id: 4, name: 'Connaught Place', city: 'Delhi', state: 'Delhi', netGrowth: 8 },
  { id: 5, name: 'Salt Lake', city: 'Kolkata', state: 'West Bengal', netGrowth: 7 },
  { id: 6, name: 'Vadodara Main', city: 'Vadodara', state: 'Gujarat', netGrowth: 6 },
  { id: 7, name: 'Jaipur Central', city: 'Jaipur', state: 'Rajasthan', netGrowth: 6 },
  { id: 8, name: 'Ludhiana City', city: 'Ludhiana', state: 'Punjab', netGrowth: 5 },
  { id: 9, name: 'Visakhapatnam', city: 'Visakhapatnam', state: 'Andhra Pradesh', netGrowth: 5 },
  { id: 10, name: 'Noida Sector 18', city: 'Noida', state: 'Uttar Pradesh', netGrowth: 4 },
];

// Default Export with Mock Data
export default function StoreStatisticsDemo() {
  return (
    <StoreStatistics
      data={mockData}
      stateWiseData={mockStateWiseData}
      topStores={mockTopStores}
    />
  );
}