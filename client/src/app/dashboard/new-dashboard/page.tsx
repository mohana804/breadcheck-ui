'use client';
import React, { useState } from 'react';

import styles from '../../../components/dashboard/dashboard.module.scss';

const FinancialDashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('1M');
  const [activeTab, setActiveTab] = useState('Savings summary');
  const [hoveredBar, setHoveredBar] = useState<any>(null);

  const periodOptions = ['1M', '3M', '6M', '1Y', 'ALL'];
  const tabOptions = ['Savings summary', 'Savings plan', 'Reserved instances'];

  const serviceData = [
    { name: 'RDS', amount: '$12,100.50', color: '#007bff', value: 12100.5 },
    { name: 'ORS', amount: '$8,250.75', color: '#17a2b8', value: 8250.75 },
    { name: 'TUV', amount: '$15,300.20', color: '#ffc107', value: 15300.2 },
    { name: 'XYZ', amount: '$22,450.75', color: '#e83e8c', value: 22450.75 },
    { name: 'ABC', amount: '$8,900.00', color: '#28a745', value: 8900.0 },
    { name: 'Other (422)', amount: '$17,250.30', color: '#6c757d', value: 17250.3 },
    { name: 'Savings', amount: '$5,600.40', color: '#343a40', value: 5600.4 }
  ];

  // Generate chart data for 31 days of January
  const generateChartData = () => {
    const days = [];
    for (let i = 1; i <= 31; i++) {
      const dayData = {
        day: i,
        date: `Jan ${i}`,
        services: serviceData.map((service) => ({
          name: service.name,
          value: Math.random() * service.value * 0.3 + service.value * 0.1, // Random daily values
          color: service.color,
          amount: `${(Math.random() * service.value * 0.3 + service.value * 0.1).toLocaleString('en-US', { maximumFractionDigits: 0 })}`
        })),
        total: 0
      };
      dayData.total = dayData.services.reduce((sum, s) => sum + s.value, 0);
      days.push(dayData);
    }
    return days;
  };

  const chartData = generateChartData();
  const maxValue = Math.max(...chartData.map((d) => d.total));

  const yAxisLabels = ['$2000', '$1500', '$1000', '$500', '0'];

  const tableData = [
    {
      service: 'SHIB1000USDT',
      account: '1130215010',
      date: 'Jan 20, 2025',
      demandCost: '$920',
      savings: '$359.12',
      netCost: '$561.31',
      status: 'Pending Approval',
      owner: 'Jenny Wilson'
    },
    {
      service: '[SONIC-2345] Astral Symp...',
      account: '1140616004',
      date: 'Jan 20, 2025',
      demandCost: '$920',
      savings: '$359.12',
      netCost: '$561.31',
      status: 'Approved',
      owner: 'Jenny Wilson'
    },
    {
      service: 'VisionaryViva Contracts',
      account: '3200303002',
      date: 'Jan 20, 2025',
      demandCost: '$920',
      savings: '$359.12',
      netCost: '$561.31',
      status: 'Under Review',
      owner: 'Wade Warren'
    },
    {
      service: 'FutureFlare Collaborative C...',
      account: '3191223002',
      date: 'Jan 20, 2025',
      demandCost: '$920',
      savings: '$359.12',
      netCost: '$561.31',
      status: 'Accepted',
      owner: 'Brooklyn Simmons'
    }
  ];

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending approval':
        return styles.statusPending;
      case 'approved':
        return styles.statusApproved;
      case 'under review':
        return styles.statusReview;
      case 'accepted':
        return styles.statusAccepted;
      default:
        return '';
    }
  };

  return (
    <div className={styles.dashboard}>
      {/* Header */}
      <div className={styles.header}>
        <h1>Home</h1>
        <div className={styles.periodSelector}>
          {periodOptions.map((period) => (
            <button
              key={period}
              className={`${styles.periodBtn} ${selectedPeriod === period ? styles.active : ''}`}
              onClick={() => setSelectedPeriod(period)}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Overview Section */}
        <div className={styles.overviewSection}>
          <div className={styles.overviewCard}>
            <h3>Overview</h3>
            <div className={styles.overviewStats}>
              <div className={styles.stat}>
                <div className={styles.statValue}>$50,104</div>
                <div className={styles.statLabel}>
                  <span className={styles.colorIndicator} style={{ backgroundColor: '#007bff' }}></span>
                  Net spend
                </div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statValue}>$20,062</div>
                <div className={styles.statLabel}>
                  <span className={styles.colorIndicator} style={{ backgroundColor: '#6c757d' }}></span>
                  Saved
                </div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statValue}>$5,910</div>
                <div className={styles.statLabel}>
                  <span className={styles.colorIndicator} style={{ backgroundColor: '#ffc107' }}></span>
                  Pending savings
                </div>
              </div>
            </div>
            <a href="#" className={styles.viewLink}>
              View pending savings →
            </a>
          </div>

          {/* Budget Section */}
          <div className={styles.budgetCard}>
            <h3>Budget</h3>
            <div className={styles.budgetStatus}>
              <span className={styles.onTrack}>On track</span>
            </div>
            <div className={styles.budgetValues}>
              <div className={styles.budgetStat}>
                <div className={styles.budgetValue}>$20k</div>
                <div className={styles.budgetLabel}>$2,500 left</div>
              </div>
              <div className={styles.budgetStat}>
                <div className={styles.budgetValue}>$17.5k</div>
                <div className={styles.budgetLabel}>Projected</div>
              </div>
            </div>
            <div className={styles.budgetChart}>
              <div className={styles.chartLine}></div>
            </div>
          </div>

          {/* Guardrails Section */}
          <div className={styles.guardrailsCard}>
            <h3>Guardrails</h3>
            <div className={styles.guardrailsChart}>
              <div className={styles.circularProgress}>
                <div className={styles.progressValue}>10</div>
                <div className={styles.progressLabel}>Alerts</div>
              </div>
            </div>
          </div>
        </div>

        {/* Service Breakdown */}
        <div className={styles.serviceSection}>
          <h3>Spend after saving by service</h3>
          <div className={styles.dateRange}>Jan 1 - Jan 31, 2025</div>

          <div className={styles.serviceCards}>
            {serviceData.map((service, index) => (
              <div key={index} className={styles.serviceCard}>
                <div className={styles.serviceHeader}>
                  <span className={styles.serviceIndicator} style={{ backgroundColor: service.color }}></span>
                  <span className={styles.serviceName}>{service.name}</span>
                </div>
                <div className={styles.serviceAmount}>{service.amount}</div>
              </div>
            ))}
          </div>

          {/* Chart with Axis Labels */}
          <div className={styles.chartContainer}>
            <div className={styles.chartWrapper}>
              {/* Y-axis labels */}
              <div className={styles.yAxis}>
                {yAxisLabels.map((label, index) => (
                  <div key={index} className={styles.yAxisLabel}>
                    {label}
                  </div>
                ))}
              </div>

              {/* Chart area */}
              <div className={styles.chartArea}>
                <div className={styles.chartBars}>
                  {chartData.map((dayData, index) => (
                    <div
                      key={index}
                      className={styles.chartBarContainer}
                      onMouseEnter={() => setHoveredBar(index)}
                      onMouseLeave={() => setHoveredBar(null)}
                    >
                      <div className={styles.chartBar} style={{ height: `${(dayData.total / maxValue) * 100}%` }}>
                        {dayData.services.map((service, serviceIndex) => {
                          const height = (service.value / dayData.total) * 100;
                          return (
                            <div
                              key={serviceIndex}
                              className={styles.barSegment}
                              style={{
                                backgroundColor: service.color,
                                height: `${height}%`
                              }}
                            />
                          );
                        })}
                      </div>

                      {/* Tooltip */}
                      {hoveredBar === index && (
                        <div className={styles.tooltip}>
                          <div className={styles.tooltipHeader}>
                            <strong>{dayData.date}</strong>
                          </div>
                          <div className={styles.tooltipContent}>
                            {dayData.services.map((service, serviceIndex) => (
                              <div key={serviceIndex} className={styles.tooltipItem}>
                                <span
                                  className={styles.tooltipIndicator}
                                  style={{ backgroundColor: service.color }}
                                ></span>
                                <span className={styles.tooltipLabel}>{service.name}:</span>
                                <span className={styles.tooltipValue}>{service.amount}</span>
                              </div>
                            ))}
                            <div className={styles.tooltipTotal}>
                              <strong>
                                Total: ${dayData.total.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                              </strong>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* X-axis labels */}
                <div className={styles.xAxis}>
                  <span>Jan 1</span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span>Jan 31</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className={styles.tableSection}>
          <div className={styles.tableTabs}>
            {tabOptions.map((tab) => (
              <button
                key={tab}
                className={`${styles.tabBtn} ${activeTab === tab ? styles.active : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className={styles.tableContainer}>
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Account</th>
                  <th>Date</th>
                  <th>Demand Cost</th>
                  <th>Savings</th>
                  <th>Net Cost</th>
                  <th>Status</th>
                  <th>Owner</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {tableData.map((row, index) => (
                  <tr key={index}>
                    <td>{row.service}</td>
                    <td>{row.account}</td>
                    <td>{row.date}</td>
                    <td>{row.demandCost}</td>
                    <td>{row.savings}</td>
                    <td>{row.netCost}</td>
                    <td>
                      <span className={`${styles.statusBadge} ${getStatusClass(row.status)}`}>{row.status}</span>
                    </td>
                    <td>
                      <div className={styles.ownerCell}>
                        <div className={styles.avatar}></div>
                        {row.owner}
                      </div>
                    </td>
                    <td>
                      <button className={styles.actionBtn}>⋯</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialDashboard;
