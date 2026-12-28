'use client';

import { useState, useEffect } from 'react';
import { Copy, RefreshCw, Mail, Inbox, Clock, User, Trash2, Eye } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Email {
  mail_id: number;
  mail_from: string;
  mail_subject: string;
  mail_excerpt: string;
  mail_timestamp: number;
  mail_read: number;
  att: number;
  mail_date: string;
}

interface EmailDetail extends Email {
  mail_body: string;
  mail_date: string;
}

export default function Home() {
  const [email, setEmail] = useState<string>('');
  const [sidToken, setSidToken] = useState<string>('');
  const [emails, setEmails] = useState<Email[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<EmailDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [showCustomEmail, setShowCustomEmail] = useState<boolean>(false);
  const [customUsername, setCustomUsername] = useState<string>('');

  // Initialize email address
  useEffect(() => {
    initEmail();
  }, []);

  // Auto-refresh emails every 10 seconds
  useEffect(() => {
    if (!sidToken) return;
    
    const interval = setInterval(() => {
      fetchEmails();
    }, 10000);
    
    return () => clearInterval(interval);
  }, [sidToken]);

  const initEmail = async () => {
    try {
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get_email_address' })
      });
      
      const data = await res.json();
      setEmail(data.email_addr);
      setSidToken(data.sid_token);
      fetchEmails(data.sid_token);
    } catch (error) {
      console.error('Error initializing email:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmails = async (token?: string) => {
    const currentToken = token || sidToken;
    if (!currentToken) return;
    
    try {
      setRefreshing(true);
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'get_email_list', 
          sid_token: currentToken,
          offset: 0 
        })
      });
      
      const data = await res.json();
      setEmails(data.list || []);
    } catch (error) {
      console.error('Error fetching emails:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const refreshEmails = () => {
    fetchEmails();
  };

  const copyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const viewEmail = async (emailId: number) => {
    try {
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'fetch_email', 
          sid_token: sidToken,
          email_id: emailId 
        })
      });
      
      const data = await res.json();
      setSelectedEmail(data);
    } catch (error) {
      console.error('Error fetching email detail:', error);
    }
  };

  const deleteEmail = async (emailId: number) => {
    try {
      await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'del_email', 
          sid_token: sidToken,
          email_id: emailId 
        })
      });
      
      setEmails(emails.filter(e => e.mail_id !== emailId));
      if (selectedEmail?.mail_id === emailId) {
        setSelectedEmail(null);
      }
    } catch (error) {
      console.error('Error deleting email:', error);
    }
  };

  const setCustomEmail = async () => {
    if (!customUsername.trim()) return;
    
    try {
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'set_email_user', 
          sid_token: sidToken,
          email_user: customUsername 
        })
      });
      
      const data = await res.json();
      if (data.email_addr) {
        setEmail(data.email_addr);
        setShowCustomEmail(false);
        setCustomUsername('');
        fetchEmails();
      } else {
        alert(data.alias_error || 'Lỗi khi đặt tên email');
      }
    } catch (error) {
      console.error('Error setting custom email:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Mail className="w-16 h-16 mx-auto mb-4 text-indigo-600 animate-pulse" />
          <p className="text-gray-600">Đang tạo địa chỉ email...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Mail className="w-8 h-8 text-indigo-600" />
              <h1 className="text-2xl font-bold text-gray-900">TempMail</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Email Address Card */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Địa chỉ email tạm thời của bạn</h2>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowCustomEmail(!showCustomEmail)}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <User className="w-4 h-4" />
                <span>Tuỳ chỉnh</span>
              </button>
              <button
                onClick={initEmail}
                className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Tạo mới</span>
              </button>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 bg-gray-50 rounded-lg p-4 border border-gray-200">
            <Mail className="w-5 h-5 text-gray-400" />
            <span className="flex-1 text-lg font-mono text-gray-900">{email}</span>
            <button
              onClick={copyEmail}
              className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Copy className="w-4 h-4" />
              <span>{copied ? 'Đã sao chép!' : 'Sao chép'}</span>
            </button>
          </div>
          
          {showCustomEmail && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Đặt tên email tuỳ chỉnh:
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={customUsername}
                  onChange={(e) => setCustomUsername(e.target.value)}
                  placeholder="nhap_ten_cua_ban"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <button
                  onClick={setCustomEmail}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Lưu
                </button>
                <button
                  onClick={() => setShowCustomEmail(false)}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Huỷ
                </button>
              </div>
              <p className="text-xs text-gray-600 mt-2">
                Email sẽ có dạng: ten_cua_ban@guerrillamailblock.com
              </p>
            </div>
          )}
        </div>

        {/* Email List and Detail */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Email List */}
          <div className="lg:col-span-1 bg-white rounded-lg shadow-lg">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Inbox className="w-5 h-5" />
                <span>Hộp thư ({emails.length})</span>
              </h3>
              <button
                onClick={refreshEmails}
                disabled={refreshing}
                className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
            
            <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
              {emails.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Mail className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>Chưa có email nào</p>
                </div>
              ) : (
                emails.map((email) => (
                  <div
                    key={email.mail_id}
                    onClick={() => viewEmail(email.mail_id)}
                    className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                      selectedEmail?.mail_id === email.mail_id ? 'bg-indigo-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {email.mail_from}
                        </p>
                        <p className="text-sm text-gray-600 truncate">
                          {email.mail_subject || '(Không có tiêu đề)'}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {email.mail_excerpt}
                        </p>
                      </div>
                      <div className="flex flex-col items-end space-y-2 ml-2">
                        <span className="text-xs text-gray-500">
                          {email.mail_timestamp > 0 
                            ? formatDistanceToNow(new Date(email.mail_timestamp * 1000), { addSuffix: true })
                            : email.mail_date}
                        </span>
                        <div className="flex items-center space-x-1">
                          {email.att > 0 && (
                            <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                              {email.att}
                            </span>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteEmail(email.mail_id);
                            }}
                            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Email Detail */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-lg">
            {selectedEmail ? (
              <div className="p-6">
                <div className="border-b border-gray-200 pb-4 mb-4">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {selectedEmail.mail_subject || '(Không có tiêu đề)'}
                  </h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <User className="w-4 h-4" />
                      <span>{selectedEmail.mail_from}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{selectedEmail.mail_date}</span>
                    </div>
                  </div>
                </div>
                
                <div className="prose max-w-none">
                  <div 
                    className="text-gray-700 whitespace-pre-wrap"
                    dangerouslySetInnerHTML={{ __html: selectedEmail.mail_body }}
                  />
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-gray-500">
                <Eye className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg">Chọn một email để xem chi tiết</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-center text-gray-600 text-sm">
            © 2024 TempMail. Email tạm thời miễn phí, không cần đăng ký.
          </p>
        </div>
      </footer>
    </div>
  );
}