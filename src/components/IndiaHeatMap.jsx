import React, { useEffect, useState, useMemo } from 'react';
import * as Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import Map from 'highcharts/modules/map';

if (typeof window !== 'undefined' && Highcharts && typeof Map === 'function') {
  Map(Highcharts);
}

const INDIA_MAP_URL = 'https://code.highcharts.com/mapdata/countries/in/in-all.geo.json';

const IndiaHeatMap = ({ data, metric = 'storeCount', onStateClick, onStateHover }) => {
  const [mapData, setMapData] = useState(null);

  useEffect(() => {
    fetch(INDIA_MAP_URL)
      .then((res) => res.json())
      .then((json) => setMapData(json))
      .catch((err) => console.error('Error loading India map:', err));
  }, []);

  // Memoize state ID mapping
  const stateToId = useMemo(() => ({
    'Andhra Pradesh': 'in-ap',
    'Arunachal Pradesh': 'in-ar',
    'Assam': 'in-as',
    'Bihar': 'in-br',
    'Chhattisgarh': 'in-ct',
    'Goa': 'in-ga',
    'Gujarat': 'in-gj',
    'Haryana': 'in-hr',
    'Himachal Pradesh': 'in-hp',
    'Jharkhand': 'in-jh',
    'Karnataka': 'in-ka',
    'Kerala': 'in-kl',
    'Madhya Pradesh': 'in-mp',
    'Maharashtra': 'in-mh',
    'Manipur': 'in-mn',
    'Meghalaya': 'in-ml',
    'Mizoram': 'in-mz',
    'Nagaland': 'in-nl',
    'Odisha': 'in-or',
    'Punjab': 'in-pb',
    'Rajasthan': 'in-rj',
    'Sikkim': 'in-sk',
    'Tamil Nadu': 'in-tn',
    'Telangana': 'in-tg',
    'Tripura': 'in-tr',
    'Uttar Pradesh': 'in-up',
    'Uttarakhand': 'in-ut',
    'West Bengal': 'in-wb',
    'Andaman and Nicobar Islands': 'in-an',
    'Chandigarh': 'in-ch',
    'Dadra and Nagar Haveli and Daman and Diu': 'in-dh',
    'Delhi': 'in-dl',
    'Jammu and Kashmir': 'in-jk',
    'Ladakh': 'in-la',
    'Lakshadweep': 'in-ld',
    'Puducherry': 'in-py',
  }), []);

  // Memoize chart options
  const options = useMemo(() => {
    if (!mapData) return {};

    const hcData = data
      .map((item) => ({
        id: stateToId[item.state],
        value: item[metric],
        ...item,
      }))
      .filter((item) => item.id);

    const values = data.map((d) => d[metric]);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);

    const formatValue = (value) => {
      if (metric === 'revenue') return `₹${(value / 100000).toFixed(1)}L`;
      return value;
    };

    return {
      chart: { map: mapData, height: 700 },
      title: { text: null },
      subtitle: {
        text: 'Click on a state to view details',
        align: 'center',
        style: { color: '#666', fontSize: '12px' },
      },
      mapNavigation: { enabled: true, buttonOptions: { verticalAlign: 'bottom' } },
      colorAxis: {
        min: minValue,
        max: maxValue,
        type: 'linear',
        stops: [
          [0, '#e3f2fd'],
          [1, '#1565c0'],
        ],
        labels: { formatter() { return formatValue(this.value); } },
      },
      tooltip: {
        useHTML: true,
        formatter() {
          const label = metric === 'storeCount' ? 'Stores' :
                        metric === 'headcount' ? 'Employees' : 'Revenue';
          return `<b>${this.point.name}</b><br/>${label}: <b>${formatValue(this.point.value)}</b>`;
        },
      },
      plotOptions: {
        map: {
          states: {
            hover: { borderColor: '#888', borderWidth: 1.5, color: '#cfe0ff' },
            select: { color: '#ffb7b7', borderColor: '#cc0000', borderWidth: 2 },
          },
          allowPointSelect: true,
        },
      },
      series: [
        {
          name: 'States',
          mapData: mapData,
          data: hcData,
          joinBy: ['hc-key', 'id'],
          borderColor: '#eee',
          borderWidth: 0.5,
          dataLabels: {
            enabled: true,
            format: '{point.state}',
            style: { fontSize: '0.7rem', color: '#000', textOutline: 'none', fontWeight: 'normal' },
          },
          point: {
            events: {
              click() { if (onStateClick) onStateClick(this); },
              mouseOver() { if (onStateHover) onStateHover(this); },
              mouseOut() { if (onStateHover) onStateHover(null); },
            },
          },
        },
      ],
    };
  }, [mapData, data, metric, stateToId, onStateClick, onStateHover]);

  if (!mapData) return <div>Loading map...</div>;

  return (
    <div className="w-full">
      <HighchartsReact highcharts={Highcharts} constructorType={'mapChart'} options={options} immutable={true} />
      <div className="mt-2 text-center text-sm text-gray-500">
        {metric === 'storeCount' && 'Color Intensity: Number of Stores'}
        {metric === 'headcount' && 'Color Intensity: Employee Count'}
        {metric === 'revenue' && 'Color Intensity: Revenue (in Lakhs)'}
      </div>
    </div>
  );
};

export default IndiaHeatMap;
