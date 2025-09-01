'use client';
import React, { useState, useEffect } from 'react';

import {
  SearchOutlined,
  FilterOutlined,
  PlusOutlined,
  EditOutlined,
  EyeOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  DollarOutlined,
  BankOutlined,
  RiseOutlined,
  StarOutlined,
  LineChartOutlined
} from '@ant-design/icons';

const CPQWorkspace = () => {
  const [activeTab, setActiveTab] = useState('recent');
  const [searchTerm, setSearchTerm] = useState('');
  //const [filterStatus, setFilterStatus] = useState('all');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Mouse tracking for gradient effects
  useEffect(() => {
    const handleMouseMove = (e: { clientX: any; clientY: any }) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Sample data
  const [recentQuotes] = useState([
    {
      id: 'Q-2024-001',
      customerName: 'Acme Corporation',
      opportunity: 'Enterprise Software License',
      amount: 125000,
      status: 'sent',
      createdDate: '2024-12-15',
      expiryDate: '2025-01-15',
      products: ['Enterprise Suite', 'Support Package'],
      salesRep: 'John Smith',
      growth: 15
    },
    {
      id: 'Q-2024-002',
      customerName: 'TechStart Inc',
      opportunity: 'Cloud Migration Project',
      amount: 75000,
      status: 'draft',
      createdDate: '2024-12-10',
      expiryDate: '2025-01-10',
      products: ['Cloud Services', 'Migration Tools'],
      salesRep: 'Sarah Johnson',
      growth: -5
    },
    {
      id: 'Q-2024-003',
      customerName: 'Global Retail Ltd',
      opportunity: 'POS System Upgrade',
      amount: 200000,
      status: 'won',
      createdDate: '2024-11-28',
      expiryDate: '2024-12-28',
      products: ['POS Hardware', 'Software License'],
      salesRep: 'Mike Davis',
      growth: 32
    },
    {
      id: 'Q-2024-004',
      customerName: 'Manufacturing Co',
      opportunity: 'ERP Implementation',
      amount: 350000,
      status: 'negotiation',
      createdDate: '2024-12-01',
      expiryDate: '2025-01-31',
      products: ['ERP System', 'Implementation Services'],
      salesRep: 'Lisa Chen',
      growth: 8
    }
  ]);

  const [opportunities] = useState([
    {
      id: 'OPP-2024-101',
      name: 'Healthcare System Integration',
      customer: 'MedTech Solutions',
      value: 450000,
      stage: 'proposal',
      probability: 75,
      closeDate: '2025-02-15',
      salesRep: 'John Smith',
      lastActivity: '2024-12-20',
      trend: 'up'
    },
    {
      id: 'OPP-2024-102',
      name: 'Digital Transformation',
      customer: 'Legacy Bank',
      value: 680000,
      stage: 'negotiation',
      probability: 60,
      closeDate: '2025-03-30',
      salesRep: 'Sarah Johnson',
      lastActivity: '2024-12-18',
      trend: 'down'
    },
    {
      id: 'OPP-2024-103',
      name: 'AI Platform License',
      customer: 'DataDriven Corp',
      value: 95000,
      stage: 'qualification',
      probability: 40,
      closeDate: '2025-01-20',
      salesRep: 'Mike Davis',
      lastActivity: '2024-12-22',
      trend: 'up'
    }
  ]);

  const [pendingApprovals] = useState([
    {
      id: 'Q-2024-005',
      customerName: 'Enterprise Solutions Ltd',
      opportunity: 'Multi-year License Deal',
      amount: 890000,
      requestedBy: 'Sarah Johnson',
      submittedDate: '2024-12-20',
      approvalType: 'discount',
      discountRequested: 15,
      currentApprover: 'Regional Manager',
      urgency: 'high',
      priority: 5
    },
    {
      id: 'Q-2024-006',
      customerName: 'Startup Innovations',
      opportunity: 'Custom Development',
      amount: 145000,
      requestedBy: 'Mike Davis',
      submittedDate: '2024-12-18',
      approvalType: 'terms',
      currentApprover: 'Legal Team',
      urgency: 'medium',
      priority: 3
    },
    {
      id: 'Q-2024-007',
      customerName: 'Global Manufacturing',
      opportunity: 'Volume Licensing',
      amount: 520000,
      requestedBy: 'Lisa Chen',
      submittedDate: '2024-12-15',
      approvalType: 'pricing',
      currentApprover: 'VP Sales',
      urgency: 'low',
      priority: 2
    }
  ]);

  const getStatusGradient = (status: string) => {
    switch (status) {
      case 'draft':
        return 'from-slate-500 to-slate-600';
      case 'sent':
        return 'from-blue-500 to-cyan-500';
      case 'negotiation':
        return 'from-amber-500 to-orange-500';
      case 'won':
        return 'from-emerald-500 to-green-500';
      case 'lost':
        return 'from-red-500 to-rose-500';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getStageGradient = (stage: string) => {
    switch (stage) {
      case 'qualification':
        return 'from-purple-500 to-violet-500';
      case 'proposal':
        return 'from-blue-500 to-indigo-500';
      case 'negotiation':
        return 'from-yellow-500 to-amber-500';
      case 'closed-won':
        return 'from-green-500 to-emerald-500';
      case 'closed-lost':
        return 'from-red-500 to-pink-500';
      default:
        return 'from-gray-500 to-slate-500';
    }
  };

  const getUrgencyGradient = (urgency: string) => {
    switch (urgency) {
      case 'high':
        return 'from-red-500 to-pink-500';
      case 'medium':
        return 'from-yellow-500 to-orange-500';
      case 'low':
        return 'from-green-500 to-teal-500';
      default:
        return 'from-gray-500 to-slate-500';
    }
  };

  const formatCurrency = (amount: string | number | bigint) => {
    const numericAmount = typeof amount === 'string' ? Number(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(numericAmount);
  };

  const formatDate = (dateString: string | number | Date) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -inset-10 opacity-50">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
        </div>

        {/* Dynamic mouse gradient */}
        <div
          className="absolute w-96 h-96 bg-gradient-radial from-cyan-500/20 to-transparent rounded-full pointer-events-none transition-all duration-300 ease-out"
          style={{
            left: mousePosition.x - 192,
            top: mousePosition.y - 192
          }}
        ></div>
      </div>

      {/* Header */}
      <div className="relative z-10 backdrop-blur-xl bg-white/10 border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-8">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-cyan-200 to-blue-200 bg-clip-text text-transparent">
                CPQ Workspace
              </h1>
              <p className="text-white/70 mt-2 text-lg">Next-generation quote management</p>
            </div>
            <button className="group relative overflow-hidden bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white px-6 py-3 rounded-2xl font-medium transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/25">
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
              <div className="relative flex items-center gap-2">
                <PlusOutlined />
                New Quote
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="relative z-10 backdrop-blur-xl bg-white/5 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'recent', label: 'Recent Quotes', count: recentQuotes.length, icon: LineChartOutlined },
              { id: 'opportunities', label: 'Opportunities', count: opportunities.length, icon: RiseOutlined },
              { id: 'approvals', label: 'Pending Approvals', count: pendingApprovals.length, icon: ClockCircleOutlined }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`group py-6 px-4 font-medium text-sm transition-all duration-300 relative ${
                  activeTab === tab.id ? 'text-cyan-400' : 'text-white/60 hover:text-white/90'
                }`}
              >
                <div className="flex items-center gap-3">
                  <tab.icon className="text-lg" />
                  {tab.label}
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-bold transition-all duration-300 ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
                        : 'bg-white/10 text-white/60 group-hover:bg-white/20'
                    }`}
                  >
                    {tab.count}
                  </span>
                </div>
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full"></div>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter */}
        <div className="mb-8 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 group">
            <SearchOutlined className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/40 group-focus-within:text-cyan-400 transition-colors duration-300" />
            <input
              type="text"
              placeholder="Search quotes, customers, or opportunities..."
              className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl focus:ring-2 focus:ring-cyan-400 focus:border-transparent text-white placeholder-white/50 transition-all duration-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <select className="px-6 py-4 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl focus:ring-2 focus:ring-cyan-400 focus:border-transparent text-white transition-all duration-300">
              <option value="all" className="bg-slate-800">
                All Status
              </option>
              <option value="draft" className="bg-slate-800">
                Draft
              </option>
              <option value="sent" className="bg-slate-800">
                Sent
              </option>
              <option value="negotiation" className="bg-slate-800">
                Negotiation
              </option>
              <option value="won" className="bg-slate-800">
                Won
              </option>
            </select>
            <button className="px-6 py-4 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl hover:bg-white/20 text-white flex items-center gap-2 transition-all duration-300 hover:scale-105">
              <FilterOutlined />
              Filter
            </button>
          </div>
        </div>

        {/* Recent Quotes Tab */}
        {activeTab === 'recent' && (
          <div className="backdrop-blur-xl bg-white/10 rounded-3xl border border-white/20 overflow-hidden shadow-2xl">
            <div className="px-8 py-6 border-b border-white/20">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <LineChartOutlined className="text-cyan-400" />
                Recent Quotes (Last 6 Months)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <div className="grid gap-4 p-6">
                {recentQuotes.map((quote, index) => (
                  <div
                    key={quote.id}
                    className="group relative overflow-hidden bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 hover:from-white/10 hover:to-white/15 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>

                    <div className="relative flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="flex flex-col">
                          <span className="text-cyan-400 font-bold text-lg">{quote.id}</span>
                          <span className="text-white/60 text-sm">{formatDate(quote.createdDate)}</span>
                        </div>

                        <div className="flex items-center gap-3">
                          <BankOutlined className="w-5 h-5 text-white/40" />
                          <div>
                            <div className="text-white font-semibold">{quote.customerName}</div>
                            <div className="text-white/60 text-sm">{quote.opportunity}</div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <div className="text-white font-bold text-xl">{formatCurrency(quote.amount)}</div>
                          <div
                            className={`flex items-center gap-1 text-sm ${quote.growth > 0 ? 'text-green-400' : 'text-red-400'}`}
                          >
                            <RiseOutlined size={14} className={quote.growth < 0 ? 'rotate-180' : ''} />
                            {Math.abs(quote.growth)}%
                          </div>
                        </div>

                        <div
                          className={`px-4 py-2 rounded-full bg-gradient-to-r ${getStatusGradient(quote.status)} text-white font-medium text-sm shadow-lg`}
                        >
                          {quote.status.charAt(0).toUpperCase() + quote.status.slice(1)}
                        </div>

                        <div className="flex gap-2">
                          <button className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-all duration-300 hover:scale-110">
                            <EyeOutlined className="text-white" />
                          </button>
                          <button className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-all duration-300 hover:scale-110">
                            <EditOutlined className="text-white" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Opportunities Tab */}
        {activeTab === 'opportunities' && (
          <div className="backdrop-blur-xl bg-white/10 rounded-3xl border border-white/20 overflow-hidden shadow-2xl">
            <div className="px-8 py-6 border-b border-white/20">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <RiseOutlined className="text-green-400" />
                Active Opportunities
              </h2>
            </div>
            <div className="grid gap-4 p-6">
              {opportunities.map((opp, index) => (
                <div
                  key={opp.id}
                  className="group relative overflow-hidden bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 hover:from-white/10 hover:to-white/15 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>

                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="flex flex-col">
                        <span className="text-green-400 font-bold text-lg">{opp.id}</span>
                        <span className="text-white/60 text-sm">{opp.salesRep}</span>
                      </div>

                      <div>
                        <div className="text-white font-semibold text-lg">{opp.name}</div>
                        <div className="text-white/60">{opp.customer}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-white font-bold text-xl">{formatCurrency(opp.value)}</div>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-white/20 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-green-400 to-blue-400 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${opp.probability}%` }}
                            ></div>
                          </div>
                          <span className="text-white/80 text-sm font-medium">{opp.probability}%</span>
                        </div>
                      </div>

                      <div
                        className={`px-4 py-2 rounded-full bg-gradient-to-r ${getStageGradient(opp.stage)} text-white font-medium text-sm shadow-lg`}
                      >
                        {opp.stage.charAt(0).toUpperCase() + opp.stage.slice(1)}
                      </div>

                      <button className="group/btn relative overflow-hidden bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-500 hover:to-blue-500 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 hover:shadow-xl">
                        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700"></div>
                        <span className="relative">Create Quote</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pending Approvals Tab */}
        {activeTab === 'approvals' && (
          <div className="backdrop-blur-xl bg-white/10 rounded-3xl border border-white/20 overflow-hidden shadow-2xl">
            <div className="px-8 py-6 border-b border-white/20">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <ClockCircleOutlined className="text-yellow-400" />
                Quotes Awaiting Approval
              </h2>
            </div>
            <div className="grid gap-4 p-6">
              {pendingApprovals.map((approval, index) => (
                <div
                  key={approval.id}
                  className="group relative overflow-hidden bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 hover:from-white/10 hover:to-white/15 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>

                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="flex flex-col">
                        <span className="text-yellow-400 font-bold text-lg">{approval.id}</span>
                        <span className="text-white/60 text-sm">{formatDate(approval.submittedDate)}</span>
                      </div>

                      <div>
                        <div className="text-white font-semibold">{approval.customerName}</div>
                        <div className="text-white/60">{approval.opportunity}</div>
                        <div className="text-white/50 text-sm">Requested by {approval.requestedBy}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-white font-bold text-xl">{formatCurrency(approval.amount)}</div>
                        <div className="text-white/60 text-sm capitalize">{approval.approvalType}</div>
                        {approval.discountRequested && (
                          <div className="text-yellow-400 text-sm">{approval.discountRequested}% discount</div>
                        )}
                      </div>

                      <div
                        className={`px-4 py-2 rounded-full bg-gradient-to-r ${getUrgencyGradient(approval.urgency)} text-white font-medium text-sm shadow-lg flex items-center gap-2`}
                      >
                        <div className="flex">
                          {[...Array(approval.priority)].map((_, i) => (
                            <StarOutlined key={i} className="text-sm fill-current" />
                          ))}
                        </div>
                        {approval.urgency.charAt(0).toUpperCase() + approval.urgency.slice(1)}
                      </div>

                      <div className="flex gap-2">
                        <button className="p-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400 rounded-full transition-all duration-300 hover:scale-110 hover:shadow-lg">
                          <CheckCircleOutlined className="text-lg" />
                        </button>
                        <button className="p-3 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-400 hover:to-pink-400 rounded-full transition-all duration-300 hover:scale-110 hover:shadow-lg">
                          <CloseCircleOutlined className="text-lg" />
                        </button>
                        <button className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all duration-300 hover:scale-110">
                          <EyeOutlined className="text-lg" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Enhanced Stats Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              title: 'Total Quote Value',
              value: formatCurrency(recentQuotes.reduce((sum, quote) => sum + quote.amount, 0)),
              icon: DollarOutlined,
              gradient: 'from-blue-500 to-cyan-500',
              change: '+12.5%'
            },
            {
              title: 'Won Quotes',
              value: recentQuotes.filter((q) => q.status === 'won').length.toString(),
              icon: CheckCircleOutlined,
              gradient: 'from-green-500 to-emerald-500',
              change: '+8.3%'
            },
            {
              title: 'Pending Approvals',
              value: pendingApprovals.length.toString(),
              icon: ClockCircleOutlined,
              gradient: 'from-yellow-500 to-orange-500',
              change: '-2.1%'
            },
            {
              title: 'Active Opportunities',
              value: opportunities.length.toString(),
              icon: ExclamationCircleOutlined,
              gradient: 'from-purple-500 to-pink-500',
              change: '+15.7%'
            }
          ].map((stat, index) => (
            <div
              key={stat.title}
              className="group relative overflow-hidden backdrop-blur-xl bg-white/10 rounded-3xl border border-white/20 p-8 hover:bg-white/15 transition-all duration-500 hover:scale-105 hover:shadow-2xl"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>

              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm font-medium mb-2">{stat.title}</p>
                  <p className="text-3xl font-bold text-white mb-2">{stat.value}</p>
                  <div
                    className={`flex items-center gap-1 text-sm ${stat.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}
                  >
                    <RiseOutlined size={14} className={stat.change.startsWith('-') ? 'rotate-180' : ''} />
                    {stat.change}
                  </div>
                </div>
                <div className={`p-4 bg-gradient-to-r ${stat.gradient} rounded-2xl shadow-lg`}>
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CPQWorkspace;
