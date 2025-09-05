// IndiaHeatMap.jsx
import React, { useEffect, useState } from 'react';
import * as Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import Map from 'highcharts/modules/map';

// Initialize Highcharts map module
if (typeof window !== 'undefined' && Highcharts && typeof Map === 'function') {
  Map(Highcharts);
}

const IndiaHeatMap = ({ data, metric = 'storeCount', onStateClick, onStateHover }) => {
  const [mapData, setMapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    // Try loading from local public folder first
    fetch('/maps/in-all.geo.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Local fetch failed: ${res.status}`);
        return res.json();
      })
      .then((json) => {
        setMapData(json);
        setLoading(false);
      })
      .catch((localError) => {
        console.warn('Failed to load local map, trying CDN...', localError);
        // Fallback to Highcharts CDN
        fetch('https://code.highcharts.com/mapdata/countries/in/in-all.geo.json')
          .then((res) => {
            if (!res.ok) throw new Error(`CDN fetch failed: ${res.status}`);
            return res.json();
          })
          .then((json) => {
            setMapData(json);
            setLoading(false);
          })
          .catch((cdnError) => {
            console.error('Map failed to load from both local and CDN:', cdnError);
            setError('Unable to load India map. Please check your connection or try again later.');
            setLoading(false);
          });
      });
  }, []);

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Loading map...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">{error}</div>;
  }

  if (!mapData) {
    return <div className="text-center py-8 text-gray-500">Map data not available</div>;
  }

  // Mapping state names to Highcharts hc-key
  const stateToId = {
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
  };

  // Prepare data for Highcharts
  const hcData = data
    .map((item) => ({
      ...item,
      id: stateToId[item.state],
      value: item[metric],
    }))
    .filter((item) => item.id);

  // Calculate color scale range
  const values = data.map((d) => d[metric]);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);

  // Format value for display
  const formatValue = (value) => {
    if (metric === 'revenue') return `₹${(value / 100000).toFixed(1)}L`;
    return value.toLocaleString();
  };

  // Chart options
  const options = {
    chart: {
      map: mapData,
      height: 600,
    },
    title: {
      text: null,
    },
    subtitle: {
      text: 'Click on a state to view details',
      align: 'center',
      style: { color: '#666', fontSize: '12px' },
    },
    mapNavigation: {
      enabled: true,
      buttonOptions: {
        verticalAlign: 'bottom',
      },
    },
    colorAxis: {
      min: minValue,
      max: maxValue,
      type: 'linear',
      stops: [
        [0, '#e3f2fd'],
        [1, '#1565c0'],
      ],
      labels: {
        formatter: function () {
          return formatValue(this.value);
        },
      },
    },
    tooltip: {
      useHTML: true,
      formatter: function () {
        const label = metric === 'storeCount' ? 'Stores' : metric === 'headcount' ? 'Employees' : 'Revenue';
        return `
          <b>${this.point.name}</b><br/>
          ${label}: <b>${formatValue(this.point.value)}</b>
        `;
      },
    },
    plotOptions: {
      map: {
        states: {
          hover: {
            borderColor: '#888',
            borderWidth: 1.5,
            color: '#cfe0ff',
          },
          select: {
            color: '#ffb7b7',
            borderColor: '#cc0000',
            borderWidth: 2,
          },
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
          style: {
            fontSize: '0.7rem',
            color: '#000',
            textOutline: 'none',
            fontWeight: 'normal',
            pointerEvents: 'none',
          },
        },
        point: {
          events: {
            click: function () {
              if (onStateClick) onStateClick(this);
            },
            mouseOver: function () {
              if (onStateHover) onStateHover(this);
            },
            mouseOut: function () {
              if (onStateHover) onStateHover(null);
            },
          },
        },
      },
    ],
  };

  return (
    <div className="w-full">
      <HighchartsReact highcharts={Highcharts} constructorType="mapChart" options={options} />
      <div className="mt-2 text-center text-sm text-gray-500">
        {metric === 'storeCount' && 'Color Intensity: Number of Stores'}
        {metric === 'headcount' && 'Color Intensity: Employee Count'}
        {metric === 'revenue' && 'Color Intensity: Revenue (in Lakhs)'}
      </div>
    </div>
  );
};

export default IndiaHeatMap;