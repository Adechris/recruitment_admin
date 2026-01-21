import React, { useState, useEffect } from 'react';
import { Users, Briefcase, FileText, TrendingUp, Clock, CheckCircle, TrendingDown } from 'lucide-react';
import { dashboardService } from '../services/apiService';

interface DashboardStats {
  totalApplications: number;
  totalJobs: number;
  totalCandidates: number;
  hiredThisMonth: number;
  growthPercentage: number;
}

interface RecentApplication {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  job_title: string;
  department_name: string;
  status: string;
  applied_at: string;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentApplications, setRecentApplications] = useState<RecentApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, recentResponse] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getRecentApplications(4)
      ]);
      
      setStats(statsResponse.data.data);
      setRecentApplications(recentResponse.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const growthPercentage = stats?.growthPercentage || 0;
  
  const dashboardStats = [
    {
      name: 'Total Applications',
      value: stats?.totalApplications.toString() || '0',
      change: `${growthPercentage >= 0 ? '+' : ''}${growthPercentage}%`,
      changeType: growthPercentage >= 0 ? 'increase' : 'decrease',
      icon: FileText,
      color: 'bg-blue-500',
    },
    {
      name: 'Active Jobs',
      value: stats?.totalJobs.toString() || '0',
      change: 'Active',
      changeType: 'neutral',
      icon: Briefcase,
      color: 'bg-green-500',
    },
    {
      name: 'Total Candidates',
      value: stats?.totalCandidates.toString() || '0',
      change: 'Registered',
      changeType: 'neutral',
      icon: Users,
      color: 'bg-purple-500',
    },
    {
      name: 'Hired This Month',
      value: stats?.hiredThisMonth.toString() || '0',
      change: 'This month',
      changeType: 'neutral',
      icon: CheckCircle,
      color: 'bg-emerald-500',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'shortlisted':
        return 'bg-blue-100 text-blue-800';
      case 'interview':
        return 'bg-purple-100 text-purple-800';
      case 'exam':
        return 'bg-orange-100 text-orange-800';
      case 'hired':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with your recruitment.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardStats.map((stat) => {
          const Icon = stat.icon;
          const TrendIcon = stat.changeType === 'increase' ? TrendingUp : stat.changeType === 'decrease' ? TrendingDown : Clock;
          const trendColor = stat.changeType === 'increase' ? 'text-green-600' : stat.changeType === 'decrease' ? 'text-red-600' : 'text-gray-600';
          
          return (
            <div key={stat.name} className="card">
              <div className="flex items-center">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <div className="flex items-center">
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    <span className={`ml-2 flex items-center text-sm ${trendColor}`}>
                      <TrendIcon className="w-4 h-4 mr-1" />
                      {stat.change}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Recent Applications</h2>
            <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View all
            </button>
          </div>
          <div className="space-y-4">
            {recentApplications.map((application) => (
              <div key={application.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 font-medium text-sm">
                      {application.firstname[0]}{application.lastname[0]}
                    </span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">{application.firstname} {application.lastname}</p>
                    <p className="text-sm text-gray-600">{application.job_title}</p>
                    <p className="text-xs text-gray-500">{application.department_name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(application.status)}`}>
                    {application.status}
                  </span>
                  <p className="text-xs text-gray-500 mt-1 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatTimeAgo(application.applied_at)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
          <div className="space-y-3">
            <button className="w-full flex items-center p-4 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors duration-200">
              <Briefcase className="w-5 h-5 text-primary-600 mr-3" />
              <span className="text-primary-700 font-medium">Create New Job Position</span>
            </button>
            <button className="w-full flex items-center p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors duration-200">
              <FileText className="w-5 h-5 text-green-600 mr-3" />
              <span className="text-green-700 font-medium">Review Applications</span>
            </button>
            <button className="w-full flex items-center p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors duration-200">
              <Users className="w-5 h-5 text-purple-600 mr-3" />
              <span className="text-purple-700 font-medium">Manage Candidates</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;