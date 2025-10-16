import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Phone, Video, MoreVertical, Users, Shield, Smile, Paperclip, Camera, Mic, Image, FileText, Flag, AlertTriangle, CheckCircle } from 'lucide-react';

interface Message {
  id: number;
  text: string;
  sender: 'me' | 'other';
  time: string;
  status: 'sent' | 'delivered' | 'read';
  type?: 'text' | 'voice' | 'image' | 'file';
  duration?: string;
}

const Chat = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [showModerationAlert, setShowModerationAlert] = useState(false);
  const [blockedMessage, setBlockedMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: "Merhaba! Tanışmak isterim 😊", sender: 'other', time: '14:30', status: 'read' },
    { id: 2, text: "Merhaba Ayşe Hanım, ben de çok memnun oldum", sender: 'me', time: '14:32', status: 'read' },
    { id: 3, text: "Profilinizi çok beğendim. Aynı değerleri paylaşıyoruz gibi", sender: 'other', time: '14:35', status: 'read' },
    { id: 4, text: "Teşekkür ederim. Sizin de profiliniz çok güzel", sender: 'me', time: '14:37', status: 'read' },
    { id: 5, text: "Ailemle tanıştırmak isterim yakın zamanda", sender: 'other', time: '14:40', status: 'delivered' }
  ]);
  
  // Mock chat data
  const chatUser = {
    name: "Ayşe",
    photo: "https://images.pexels.com/photos/3762881/pexels-photo-3762881.jpeg",
    isOnline: true,
    compatibility: 89,
    isTyping: false,
    isVerified: true
  };

  const emojis = ['😊', '😍', '🥰', '😘', '🤗', '👍', '❤️', '🌹', '🤲', '☪️', '🕌', '📿', '🙏', '💕', '✨', '🌟'];

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = () => {
    if (message.trim()) {
      // 14 günlük kısıtlama kontrolü
      const restrictedKeywords = [
        'whatsapp', 'instagram', 'telegram', 'snapchat', 'facebook',
        'numara', 'telefon', 'ara beni', 'mesaj at', 'dışarıda konuş',
        'email', 'mail', 'adres', 'ev', 'iş', 'buluş', 'gel', 'git'
      ];
      
      const hasRestrictedContent = restrictedKeywords.some(keyword => 
        message.toLowerCase().includes(keyword)
      );
      
      if (hasRestrictedContent) {
        setBlockedMessage(message);
        setShowModerationAlert(true);
        return;
      }
      
      const newMessage: Message = {
        id: messages.length + 1,
        text: message,
        sender: 'me',
        time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        status: 'sent'
      };
      setMessages(prev => [...prev, newMessage]);
      setMessage('');
      setShowEmojis(false);
      
      // Simulate message status updates
      setTimeout(() => {
        setMessages(prev => prev.map(msg => 
          msg.id === newMessage.id ? { ...msg, status: 'delivered' } : msg
        ));
      }, 1000);
      
      setTimeout(() => {
        setMessages(prev => prev.map(msg => 
          msg.id === newMessage.id ? { ...msg, status: 'read' } : msg
        ));
      }, 2000);
    }
  };

  const handleEmojiClick = (emoji: string) => {
    setMessage(prev => prev + emoji);
  };

  const handleVoiceRecord = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      // Start recording
      setTimeout(() => {
        setIsRecording(false);
        // Add voice message
        const voiceMessage: Message = {
          id: messages.length + 1,
          text: "Sesli mesaj",
          sender: 'me',
          time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
          status: 'sent',
          type: 'voice',
          duration: '0:05'
        };
        setMessages(prev => [...prev, voiceMessage]);
      }, 2000);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return '✓';
      case 'delivered':
        return '✓✓';
      case 'read':
        return <span className="text-blue-400">✓✓</span>;
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col safe-area-top">
      {/* Header */}
      <div className="bg-white shadow-sm px-4 py-3 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => navigate('/messages')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            
            <div 
              className="relative cursor-pointer"
              onClick={() => navigate(`/profile/${id}`)}
            >
              <img
                src={chatUser.photo}
                alt={chatUser.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              {chatUser.isOnline && (
                <div className="status-online absolute bottom-0 right-0"></div>
              )}
              {chatUser.isVerified && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                  <Shield className="w-2 h-2 text-white" />
                </div>
              )}
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-800">{chatUser.name}</h3>
              <div className="flex items-center space-x-1 text-xs text-green-600">
                <span>%{chatUser.compatibility} uyumlu</span>
                {chatUser.isOnline ? (
                  <span>• Aktif</span>
                ) : (
                  <span>• 2 saat önce aktifti</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button 
              onClick={() => alert('Sesli arama başlatılıyor...')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Phone className="w-5 h-5 text-green-600" />
            </button>
            <button 
              onClick={() => alert('Video görüşme başlatılıyor...')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Video className="w-5 h-5 text-green-600" />
            </button>
            <button 
              onClick={() => navigate(`/report/${id}`)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Flag className="w-5 h-5 text-red-600" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <MoreVertical className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2">
        <div className="flex items-center space-x-2 text-yellow-800">
          <Shield className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">
            İlk 14 gün güvenli mesajlaşma modu aktif. Kişisel iletişim bilgileri paylaşılamaz.
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                msg.sender === 'me'
                  ? 'chat-bubble-sent'
                  : 'chat-bubble-received'
              }`}
            >
              {msg.type === 'voice' ? (
                <div className="flex items-center space-x-3">
                  <button className="p-2 bg-white bg-opacity-20 rounded-full hover:bg-opacity-30 transition-colors">
                    <div className="w-0 h-0 border-l-4 border-l-white border-t-2 border-t-transparent border-b-2 border-b-transparent ml-1"></div>
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <div className="flex-1 h-1 bg-white bg-opacity-30 rounded-full">
                        <div className="w-1/3 h-full bg-white rounded-full"></div>
                      </div>
                    </div>
                    <span className="text-xs opacity-75">{msg.duration}</span>
                  </div>
                </div>
              ) : (
                <p className="text-sm leading-relaxed">{msg.text}</p>
              )}
              
              <div className={`flex items-center justify-between text-xs mt-2 ${
                msg.sender === 'me' ? 'text-green-100' : 'text-gray-500'
              }`}>
                <span>{msg.time}</span>
                {msg.sender === 'me' && (
                  <span className="ml-2">
                    {getStatusIcon(msg.status)}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {/* Typing Indicator */}
        {chatUser.isTyping && (
          <div className="flex justify-start">
            <div className="chat-bubble-received">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Family Introduction Button */}
      <div className="px-4 py-2 bg-green-50 border-t border-green-200">
        <button className="w-full bg-white border border-green-200 text-green-700 py-3 rounded-xl font-medium hover:bg-green-50 transition-colors flex items-center justify-center space-x-2">
          <Users className="w-4 h-4" />
          <span>Aile ile Tanıştırmak İstiyorum</span>
        </button>
      </div>

      {/* Attachment Options */}
      {showAttachments && (
        <div className="bg-white border-t border-gray-200 px-4 py-3">
          <div className="grid grid-cols-4 gap-4">
            <button 
              onClick={() => {
                alert('Kamera açılıyor...');
                setShowAttachments(false);
              }}
              className="flex flex-col items-center space-y-2 p-3 hover:bg-gray-50 rounded-xl transition-colors"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Camera className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-xs text-gray-600">Kamera</span>
            </button>
            
            <button 
              onClick={() => {
                alert('Galeri açılıyor...');
                setShowAttachments(false);
              }}
              className="flex flex-col items-center space-y-2 p-3 hover:bg-gray-50 rounded-xl transition-colors"
            >
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Image className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-xs text-gray-600">Galeri</span>
            </button>
            
            <button 
              onClick={() => {
                alert('Dosya seçiliyor...');
                setShowAttachments(false);
              }}
              className="flex flex-col items-center space-y-2 p-3 hover:bg-gray-50 rounded-xl transition-colors"
            >
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-xs text-gray-600">Dosya</span>
            </button>
            
            <button 
              onClick={() => setShowAttachments(false)}
              className="flex flex-col items-center space-y-2 p-3 hover:bg-gray-50 rounded-xl transition-colors"
            >
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-gray-600 font-bold">×</span>
              </div>
              <span className="text-xs text-gray-600">İptal</span>
            </button>
          </div>
        </div>
      )}

      {/* Emoji Panel */}
      {showEmojis && (
        <div className="bg-white border-t border-gray-200 px-4 py-3">
          <div className="grid grid-cols-8 gap-2">
            {emojis.map((emoji, index) => (
              <button
                key={index}
                onClick={() => handleEmojiClick(emoji)}
                className="text-2xl p-2 hover:bg-gray-100 rounded-lg transition-colors active:scale-95"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-3 safe-area-bottom">
        <div className="flex items-end space-x-2">
          <button 
            onClick={() => {
              setShowAttachments(!showAttachments);
              setShowEmojis(false);
            }}
            className={`p-2 rounded-full transition-colors ${
              showAttachments ? 'bg-gray-200 text-gray-700' : 'text-gray-500 hover:text-green-600'
            }`}
          >
            <Paperclip className="w-5 h-5" />
          </button>
          
          <div className="flex-1 relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Mesajınızı yazın..."
              className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none max-h-20 min-h-[48px]"
              rows={1}
            />
          </div>
          
          <button 
            onClick={() => {
              setShowEmojis(!showEmojis);
              setShowAttachments(false);
            }}
            className={`p-2 rounded-full transition-colors ${
              showEmojis ? 'bg-gray-200 text-gray-700' : 'text-gray-500 hover:text-green-600'
            }`}
          >
            <Smile className="w-5 h-5" />
          </button>
          
          {message.trim() ? (
            <button
              onClick={handleSend}
              className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-full transition-colors active:scale-95"
            >
              <Send className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleVoiceRecord}
              className={`p-3 rounded-full transition-colors active:scale-95 ${
                isRecording 
                  ? 'bg-red-600 text-white animate-pulse' 
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              <Mic className="w-5 h-5" />
            </button>
          )}
        </div>
        
      
      {/* Moderasyon Uyarısı Modal */}
      {showModerationAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">Mesaj Engellendi</h3>
                <p className="text-sm text-gray-600">14 günlük güvenlik kısıtlaması</p>
              </div>
            </div>
            
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-red-800 text-sm mb-2">
                <strong>Engellenen mesaj:</strong>
              </p>
              <p className="text-red-700 text-sm italic">"{blockedMessage}"</p>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h4 className="font-medium text-blue-800 mb-2">🛡️ Güvenlik Kuralları</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• İlk 14 gün kişisel iletişim bilgileri paylaşılamaz</li>
                <li>• WhatsApp, Instagram, telefon numarası yasak</li>
                <li>• Buluşma teklifleri kısıtlı</li>
                <li>• Güvenli tanışma için tasarlanmıştır</li>
              </ul>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowModerationAlert(false);
                  setMessage('');
                  setBlockedMessage('');
                }}
                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Anladım
              </button>
              <button
                onClick={() => {
                  setShowModerationAlert(false);
                  setMessage(blockedMessage.replace(/whatsapp|instagram|telegram|numara|telefon|ara beni/gi, '***'));
                  setBlockedMessage('');
                }}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Düzenle
              </button>
            </div>
          </div>
        </div>
      )}
        {isRecording && (
          <div className="flex items-center justify-center mt-3 text-red-600 text-sm animate-fadeIn">
            <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse mr-2"></div>
            Ses kaydediliyor... Bırakmak için tekrar dokunun
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;