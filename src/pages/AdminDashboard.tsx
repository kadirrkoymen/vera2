import React, { useState, useEffect } from 'react';
import { Users, MessageCircle, AlertTriangle, TrendingUp, Eye, Search, Filter, Download, MoreVertical, Shield, CheckCircle, X, Clock, Ban, User, Phone, Mail, Bug, Briefcase } from 'lucide-react';

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  dailyRegistrations: number;
  pendingComplaints: number;
  systemStatus: 'healthy' | 'warning' | 'error';
}

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'banned';
  registrationDate: string;
  lastActive: string;
  profileCompletion: number;
  verificationStatus: 'verified' | 'pending' | 'rejected';
}

interface Complaint {
  id: string;
  ticketNumber: string;
  type: string;
  complainantId: string;
  complainantName: string;
  reportedUserId: string;
  reportedUserName: string;
  description: string;
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdAt: string;
  assignedTo?: string;
}

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'complaints' | 'reports'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [showComplaintDetail, setShowComplaintDetail] = useState(false);

  // Mock data
  const [stats] = useState<DashboardStats>({
    totalUsers: 12547,
    activeUsers: 3421,
    dailyRegistrations: 89,
    pendingComplaints: 23,
    systemStatus: 'healthy'
  });

  const [users] = useState<User[]>([
    {
      id: '1',
      name: 'Ayşe Yılmaz',
      email: 'ayse@email.com',
      phone: '+90 555 123 4567',
      status: 'active',
      registrationDate: '2024-01-15',
      lastActive: '2 saat önce',
      profileCompletion: 85,
      verificationStatus: 'verified'
    },
    {
      id: '2',
      name: 'Mehmet Kaya',
      email: 'mehmet@email.com',
      phone: '+90 555 987 6543',
      status: 'inactive',
      registrationDate: '2024-01-10',
      lastActive: '5 gün önce',
      profileCompletion: 45,
      verificationStatus: 'pending'
    }
  ]);

  const [complaints] = useState<Complaint[]>([
    {
      id: '1',
      ticketNumber: 'VR123456',
      type: 'Kullanıcı Şikayeti',
      complainantId: '1',
      complainantName: 'Ayşe Y.',
      reportedUserId: '3',
      reportedUserName: 'Ali K.',
      description: 'Uygunsuz mesajlar gönderiyor ve rahatsız ediyor.',
      status: 'pending',
      priority: 'high',
      createdAt: '2024-01-20 14:30',
      assignedTo: 'Admin1'
    },
    {
      id: '2',
      ticketNumber: 'VR123457',
      type: 'Teknik Sorun',
      complainantId: '2',
      complainantName: 'Mehmet K.',
      reportedUserId: '',
      reportedUserName: '',
      description: 'Mesajlar gönderilmiyor, uygulama donuyor.',
      status: 'investigating',
      priority: 'medium',
      createdAt: '2024-01-20 10:15'
    }
  ]);

  const handleComplaintAction = (complaintId: string, action: string) => {
    console.log(`Şikayet ${complaintId} için ${action} işlemi yapılıyor`);
    alert(`${action} işlemi başarıyla tamamlandı!`);
  };

  const handleUserAction = (userId: string, action: string) => {
    console.log(`Kullanıcı ${userId} için ${action} işlemi yapılıyor`);
    alert(`${action} işlemi başarıyla tamamlandı!`);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'inactive': return 'text-gray-600 bg-gray-100';
      case 'banned': return 'text-red-600 bg-red-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'investigating': return 'text-blue-600 bg-blue-100';
      case 'resolved': return 'text-green-600 bg-green-100';
      case 'dismissed': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">Vera Admin Panel</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Sistem Sağlıklı</span>
              </div>
              <button className="p-2 hover:bg-gray-100 rounded-full">
                <MoreVertical className="w-6 h-6 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { key: 'dashboard', label: 'Dashboard', icon: TrendingUp },
                { key: 'users', label: 'Kullanıcılar', icon: Users },
                { key: 'complaints', label: 'Şikayetler', icon: AlertTriangle },
                { key: 'reports', label: 'Raporlar', icon: Eye }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key as any)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                      activeTab === tab.key
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Users className="w-8 h-8 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Toplam Kullanıcı</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.totalUsers.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <TrendingUp className="w-8 h-8 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Aktif Kullanıcı</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.activeUsers.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Users className="w-8 h-8 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Günlük Kayıt</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.dailyRegistrations}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <AlertTriangle className="w-8 h-8 text-red-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Bekleyen Şikayet</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.pendingComplaints}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Son Aktiviteler</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">Yeni kullanıcı kaydı: Zeynep K.</span>
                    <span className="text-xs text-gray-400">5 dk önce</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">Yeni şikayet: VR123456</span>
                    <span className="text-xs text-gray-400">15 dk önce</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">Profil onaylandı: Ahmet Y.</span>
                    <span className="text-xs text-gray-400">1 saat önce</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1 relative">
                  <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Kullanıcı ara..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Filter className="w-5 h-5 text-gray-500" />
                  <span>Filtrele</span>
                </button>
                <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  <Download className="w-5 h-5" />
                  <span>Export</span>
                </button>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Kullanıcı Listesi</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kullanıcı</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Durum</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Profil</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Son Aktivite</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-gray-600" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{user.name}</div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(user.status)}`}>
                            {user.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${user.profileCompletion}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600">{user.profileCompletion}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {user.lastActive}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button 
                              onClick={() => handleUserAction(user.id, 'view')}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              Görüntüle
                            </button>
                            <button 
                              onClick={() => handleUserAction(user.id, 'suspend')}
                              className="text-orange-600 hover:text-orange-900"
                            >
                              Askıya Al
                            </button>
                            <button 
                              onClick={() => handleUserAction(user.id, 'ban')}
                              className="text-red-600 hover:text-red-900"
                            >
                              Yasakla
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Complaints Tab */}
        {activeTab === 'complaints' && (
          <div className="space-y-6">
            {/* Complaints List */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Şikayet Listesi</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Talep No</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tür</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Şikayet Eden</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Şikayet Edilen</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Durum</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Öncelik</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {complaints.map((complaint) => (
                      <tr key={complaint.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {complaint.ticketNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {complaint.type}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {complaint.complainantName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {complaint.reportedUserName || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(complaint.status)}`}>
                            {complaint.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(complaint.priority)}`}>
                            {complaint.priority}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button 
                              onClick={() => {
                                setSelectedComplaint(complaint);
                                setShowComplaintDetail(true);
                              }}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              Detay
                            </button>
                            <button 
                              onClick={() => handleComplaintAction(complaint.id, 'assign')}
                              className="text-green-600 hover:text-green-900"
                            >
                              Al
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h4 className="text-lg font-medium text-gray-900 mb-4">Cinsiyet Dağılımı</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Kadın</span>
                    <span className="text-sm font-medium">%52</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Erkek</span>
                    <span className="text-sm font-medium">%48</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h4 className="text-lg font-medium text-gray-900 mb-4">Yaş Grupları</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">18-25</span>
                    <span className="text-sm font-medium">%35</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">26-35</span>
                    <span className="text-sm font-medium">%45</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">36+</span>
                    <span className="text-sm font-medium">%20</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h4 className="text-lg font-medium text-gray-900 mb-4">Şikayet Türleri</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Uygunsuz Davranış</span>
                    <span className="text-sm font-medium">%40</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Sahte Profil</span>
                    <span className="text-sm font-medium">%30</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Teknik Sorun</span>
                    <span className="text-sm font-medium">%30</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Complaint Detail Modal */}
      {showComplaintDetail && selectedComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Şikayet Detayı</h2>
                <p className="text-sm text-gray-600">{selectedComplaint.ticketNumber}</p>
              </div>
              <button
                onClick={() => setShowComplaintDetail(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Complaint Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Şikayet Eden</label>
                  <p className="text-gray-900">{selectedComplaint.complainantName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Şikayet Edilen</label>
                  <p className="text-gray-900">{selectedComplaint.reportedUserName || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Durum</label>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedComplaint.status)}`}>
                    {selectedComplaint.status}
                  </span>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Öncelik</label>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(selectedComplaint.priority)}`}>
                    {selectedComplaint.priority}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-sm font-medium text-gray-500">Açıklama</label>
                <div className="mt-1 p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-900">{selectedComplaint.description}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <button 
                  onClick={() => handleComplaintAction(selectedComplaint.id, 'investigate')}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Eye className="w-4 h-4" />
                  <span>İncelemeye Al</span>
                </button>
                <button 
                  onClick={() => handleComplaintAction(selectedComplaint.id, 'warn')}
                  className="flex items-center space-x-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Kullanıcıyı Uyar</span>
                </button>
                <button 
                  onClick={() => handleComplaintAction(selectedComplaint.id, 'suspend')}
                  className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                >
                  <Clock className="w-4 h-4" />
                  <span>Geçici Yasak</span>
                </button>
                <button 
                  onClick={() => handleComplaintAction(selectedComplaint.id, 'ban')}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  <Ban className="w-4 h-4" />
                  <span>Kalıcı Yasak</span>
                </button>
                <button 
                  onClick={() => handleComplaintAction(selectedComplaint.id, 'dismiss')}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  <X className="w-4 h-4" />
                  <span>Reddet</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;