import React, { useEffect, useState, useMemo } from 'react';
import * as Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import mapModule from 'highcharts/modules/map';

// Initialize map module safely
if (typeof window !== 'undefined' && !Highcharts.geojson) {
  mapModule(Highcharts);
}

console.log('✅ Highcharts.geojson available:', !!Highcharts.geojson);

const INDIA_MAP_URL = 'https://code.highcharts.com/mapdata/countries/in/in-all.geo.json';

const IndiaHeatMap = ({ data, metric, timeRange, onStateClick, onStateHover }) => {
  const [mapData, setMapData] = useState(null);

  useEffect(() => {
    fetch(INDIA_MAP_URL)
      .then((res) => {
        console.log('📡 Fetch Response Status:', res.status);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((geojson) => {
        console.log('🗺️ Raw GeoJSON received. Features count:', geojson?.features?.length);

        if (!Highcharts.geojson) {
          console.error('❌ Highcharts.geojson not available. Map module failed to load.');
          return;
        }

        const convertedMap = Highcharts.geojson(geojson);
        console.log('✅ Converted map regions:', convertedMap.length);

        // Assign IDs from hc-key
        convertedMap.forEach(point => {
          if (point.properties?.['hc-key']) {
            point.id = point.properties['hc-key'];
          }
        });

        // Log first region for debugging
        if (convertedMap[0]) {
          console.log('🔎 Sample region ID:', convertedMap[0].id);
          console.log('🔎 Sample region props:', convertedMap[0].properties);
        }

        setMapData(convertedMap);
      })
      .catch((err) => console.error('💥 Error loading India map:', err));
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

    let hcData = [];

    try {
      if (timeRange === 'monthly') {
        hcData = data.map((item) => {
          const id = stateToId[item.state];
          if (!id) {
            console.warn(`⚠️ No map ID for state: ${item.state}`);
            return null;
          }
          return { id, value: item[metric], ...item };
        }).filter(Boolean);
      } else if (timeRange === 'quarterly') {
        hcData = data.slice(0, 3).map((item) => {
          const id = stateToId[item.state];
          if (!id) {
            console.warn(`⚠️ No map ID for state: ${item.state}`);
            return null;
          }
          return { id, value: item[metric] * 3, ...item };
        }).filter(Boolean);
      } else if (timeRange === 'ytd') {
        const stateMap = {};
        data.forEach(item => {
          const id = stateToId[item.state];
          if (!id) return;
          if (!stateMap[id]) stateMap[id] = { ...item, id, value: 0 };
          stateMap[id].value += item[metric];
        });
        hcData = Object.values(stateMap);
      }
    } catch (err) {
      console.error('Error processing data:', err);
      hcData = [];
    }

    if (hcData.length === 0) {
      console.warn('EmptyEntries in hcData. Check state names and IDs.');
    }

    const values = hcData.map(d => d.value).filter(v => v != null);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);

    const formatValue = (value) => {
      return value ?? 0;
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
          const label = metric === 'additions' ? 'New Hires' :
                        metric === 'departures' ? 'Attrition' :
                        metric === 'incentives' ? 'Incentive Recipients' : 'Employees';
          return `<b>${this.point.name || this.point.properties?.name}</b><br/>${label}: <b>${formatValue(this.point.value)}</b>`;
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
          joinBy: ['hc-key', 'id'], // ← Make sure point.properties['hc-key'] === data.id
          borderColor: '#eee',
          borderWidth: 0.5,
          dataLabels: {
            enabled: true,
            format: '{point.properties.name}', // ← Critical fix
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

  if (!mapData) {
    return <div className="p-8 text-center">Loading India map...</div>;
  }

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