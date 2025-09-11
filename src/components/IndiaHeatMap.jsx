import React, { useEffect, useState, useMemo } from 'react';
import * as Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import Map from 'highcharts/modules/map';

// Initialize map module
if (typeof window !== 'undefined' && Highcharts && typeof Map === 'function') {
  Map(Highcharts);
}

const INDIA_MAP_URL = 'https://code.highcharts.com/mapdata/countries/in/in-all.geo.json';

const IndiaHeatMap = ({ data, metric, timeRange, onStateClick, onStateHover }) => {
  const [mapData, setMapData] = useState(null);

  useEffect(() => {
    fetch(INDIA_MAP_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to load map`);
        return res.json();
      })
      .then((geojson) => {
        // ✅ CRITICAL: Convert GeoJSON to Highcharts map format
        const convertedMap = Highcharts.geojson(geojson);
        
        // Optional: Ensure each region has an id for joinBy
        convertedMap.forEach(point => {
          if (!point.id && point.properties) {
            point.id = point.properties['hc-key'] || point.properties['name'];
          }
        });

        setMapData(convertedMap); // ← Store converted data
      })
      .catch((err) => console.error('Error loading India map:', err));
  }, []);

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

  const options = useMemo(() => {
    if (!mapData) return {};

    let hcData;

    if (timeRange === 'monthly') {
      hcData = data.map((item) => ({
        id: stateToId[item.state],
        value: item[metric],
        ...item,
      })).filter((item) => item.id);
    } else if (timeRange === 'quarterly') {
      hcData = data.slice(0, 3).map((item) => ({
        id: stateToId[item.state],
        value: item[metric] * 3,
        ...item,
      })).filter((item) => item.id);
    } else if (timeRange === 'ytd') {
      hcData = data.reduce((acc, curr) => {
        const existing = acc.find(d => d.id === stateToId[curr.state]);
        if (existing) {
          existing.value += curr[metric];
        } else {
          acc.push({
            id: stateToId[curr.state],
            value: curr[metric],
            ...curr,
          });
        }
        return acc;
      }, []).filter((item) => item.id);
    }

    const values = hcData.map((d) => d.value);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);

    const formatValue = (value) => {
      if (metric === 'additions' || metric === 'departures') return value;
      if (metric === 'incentives') return value;
      return value;
    };

    return {
      chart: { 
        map: mapData, // ✅ Now this is converted Highcharts map format
        height: 700 
      },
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
          const label = metric === 'additions' ? 'New Hires' :
                        metric === 'departures' ? 'Attrition' :
                        metric === 'incentives' ? 'Incentive Recipients' : 'Employees';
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
          mapData: mapData, // ✅ Same here — must be converted format
          data: hcData,
          joinBy: ['hc-key', 'id'], // ✅ Make sure your data.id matches point.properties['hc-key']
          borderColor: '#eee',
          borderWidth: 0.5,
          dataLabels: {
            enabled: true,
            format: '{point.properties.name}', // ✅ Use properties.name if available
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
  }, [mapData, data, metric, timeRange, stateToId, onStateClick, onStateHover]);

  if (!mapData) return <div className="p-4">Loading India map...</div>;

  return (
    <div className="w-full">
      <HighchartsReact 
        highcharts={Highcharts} 
        constructorType={'mapChart'} 
        options={options} 
        immutable={true} 
      />
      <div className="mt-2 text-center text-sm text-gray-500">
        {metric === 'additions' && 'Color Intensity: New Hires'}
        {metric === 'departures' && 'Color Intensity: Attrition'}
        {metric === 'incentives' && 'Color Intensity: Incentive Recipients'}
      </div>
    </div>
  );
};

export default IndiaHeatMap;