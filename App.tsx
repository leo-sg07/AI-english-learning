
import React, { useState, useEffect } from 'react';
import { gemini } from './services/geminiService';
import { UserProfile, VocabularyItem } from './types';
import VoiceTutor from './components/VoiceTutor';
import LessonCard from './components/LessonCard';
import { INITIAL_VOCAB } from './constants';

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile>({
    name: 'Học viên',
    level: 'Intermediate',
    streak: 5,
    points: 1250
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'tutor' | 'lessons' | 'vocab'>('dashboard');
  const [currentLesson, setCurrentLesson] = useState<any>(null);
  const [isLoadingLesson, setIsLoadingLesson] = useState(false);
  const [vocab, setVocab] = useState<VocabularyItem[]>(INITIAL_VOCAB);

  // Simulate persistent data from "Google Cloud" (via localStorage for SPA demo)
  useEffect(() => {
    const savedVocab = localStorage.getItem('lingogem_vocab');
    if (savedVocab) setVocab(JSON.parse(savedVocab));
  }, []);

  const fetchNewLesson = async () => {
    setIsLoadingLesson(true);
    const lesson = await gemini.generateLesson(user.level);
    setCurrentLesson(lesson);
    setIsLoadingLesson(false);
    setActiveTab('lessons');
  };

  const addVocabFromLesson = () => {
    if (currentLesson?.vocab) {
      const newItems = currentLesson.vocab.map((v: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        word: v.word,
        meaning: v.meaning,
        example: v.example,
        pronunciation: ''
      }));
      const updated = [...vocab, ...newItems];
      setVocab(updated);
      localStorage.setItem('lingogem_vocab', JSON.stringify(updated));
      alert('Đã lưu từ vựng mới vào bộ sưu tập!');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <nav className="w-full md:w-64 bg-white border-r border-gray-200 flex flex-col p-4 md:sticky md:top-0 md:h-screen">
        <div className="flex items-center space-x-2 mb-10 px-2">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">L</div>
          <span className="text-2xl font-bold text-gray-800 font-lexend tracking-tight">LingoGem</span>
        </div>

        <div className="space-y-2 flex-grow">
          <NavItem icon="🏠" label="Tổng quan" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <NavItem icon="🎙️" label="Gia sư AI" active={activeTab === 'tutor'} onClick={() => setActiveTab('tutor')} />
          <NavItem icon="📚" label="Bài học" active={activeTab === 'lessons'} onClick={() => setActiveTab('lessons')} />
          <NavItem icon="🗂️" label="Từ vựng" active={activeTab === 'vocab'} onClick={() => setActiveTab('vocab')} />
        </div>

        <div className="mt-auto p-4 bg-blue-50 rounded-2xl border border-blue-100">
          <div className="flex items-center space-x-3 mb-2">
            <img src={`https://picsum.photos/seed/${user.name}/100/100`} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="Avatar" />
            <div>
              <div className="font-bold text-sm text-gray-800">{user.name}</div>
              <div className="text-xs text-blue-600 font-semibold">{user.level}</div>
            </div>
          </div>
          <div className="text-xs text-gray-500">Streak: 🔥 {user.streak} ngày</div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow p-4 md:p-8 max-w-6xl mx-auto w-full">
        {activeTab === 'dashboard' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="mb-10">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Chào mừng bạn trở lại! 👋</h1>
              <p className="text-gray-500">Hôm nay bạn muốn bắt đầu bằng điều gì?</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <ActionCard 
                title="Luyện nói tự nhiên" 
                desc="Trò chuyện 1-1 với AI để cải thiện phản xạ tiếng Anh." 
                icon="🎙️" 
                color="blue"
                onClick={() => setActiveTab('tutor')}
              />
              <ActionCard 
                title="Bài học mới" 
                desc="Học ngữ pháp và từ vựng thông qua các bài học được AI tạo riêng cho bạn." 
                icon="✨" 
                color="indigo"
                onClick={fetchNewLesson}
              />
              <ActionCard 
                title="Ôn tập từ vựng" 
                desc={`Bạn đã lưu ${vocab.length} từ vựng. Hãy cùng ôn lại nhé!`} 
                icon="🗂️" 
                color="green"
                onClick={() => setActiveTab('vocab')}
              />
            </div>

            <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
               <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-xl mb-4">Tiến độ tuần này</h3>
                  <div className="flex items-end space-x-2 h-40">
                    {[40, 70, 45, 90, 65, 30, 0].map((h, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center">
                        <div className={`w-full rounded-t-lg transition-all duration-700 ${i === 3 ? 'bg-blue-600' : 'bg-blue-100'}`} style={{height: `${h}%`}}></div>
                        <span className="text-[10px] text-gray-400 mt-2">{['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][i]}</span>
                      </div>
                    ))}
                  </div>
               </div>
               <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-6 rounded-2xl shadow-lg text-white">
                  <h3 className="font-bold text-xl mb-2">Gợi ý từ AI</h3>
                  <p className="text-blue-100 text-sm mb-4">Dựa trên lịch sử học tập, bạn nên tập trung vào cụm động từ (Phrasal Verbs) hôm nay.</p>
                  <button className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-semibold transition">Xem chi tiết</button>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'tutor' && (
          <div className="h-full flex flex-col">
            <div className="mb-6 flex justify-between items-center">
              <button onClick={() => setActiveTab('dashboard')} className="text-gray-500 hover:text-gray-800 flex items-center">
                <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
                Quay lại
              </button>
              <span className="font-bold text-blue-600 uppercase tracking-widest text-xs">Live AI Session</span>
            </div>
            <VoiceTutor />
          </div>
        )}

        {activeTab === 'lessons' && (
          <div className="h-full flex flex-col max-h-[85vh]">
             <div className="mb-4 flex justify-between items-center">
                <h2 className="text-2xl font-bold">Bài học cá nhân hóa</h2>
                <div className="flex space-x-2">
                  <button 
                    disabled={isLoadingLesson}
                    onClick={fetchNewLesson}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center transition disabled:opacity-50"
                  >
                    {isLoadingLesson ? 'Đang tạo...' : 'Tạo bài học mới ✨'}
                  </button>
                  {currentLesson && (
                    <button 
                      onClick={addVocabFromLesson}
                      className="bg-white border border-gray-200 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-50"
                    >
                      Lưu từ vựng
                    </button>
                  )}
                </div>
             </div>
             
             {isLoadingLesson ? (
               <div className="flex-grow flex flex-col items-center justify-center space-y-4">
                  <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-gray-500 animate-pulse">Gemini đang biên soạn nội dung bài học cho bạn...</p>
               </div>
             ) : currentLesson ? (
               <LessonCard lesson={currentLesson} />
             ) : (
               <div className="flex-grow flex flex-col items-center justify-center p-12 glass-morphism rounded-3xl text-center">
                  <div className="text-6xl mb-4">📖</div>
                  <h3 className="text-xl font-bold mb-2">Chưa có bài học nào được tạo</h3>
                  <p className="text-gray-500 max-w-xs mb-6">Hãy nhấn nút "Tạo bài học mới" để Gemini thiết kế một bài học dành riêng cho trình độ của bạn.</p>
                  <button onClick={fetchNewLesson} className="bg-blue-600 text-white px-6 py-2 rounded-xl">Bắt đầu ngay</button>
               </div>
             )}
          </div>
        )}

        {activeTab === 'vocab' && (
          <div className="animate-in fade-in duration-500">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Từ vựng của tôi</h2>
                <p className="text-gray-500">Tổng cộng {vocab.length} từ đã lưu</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {vocab.map((item) => (
                <div key={item.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition group">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xl font-bold text-gray-800">{item.word}</span>
                    <button 
                      onClick={() => gemini.speakText(item.word)}
                      className="opacity-0 group-hover:opacity-100 transition text-blue-500 hover:text-blue-700"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                      </svg>
                    </button>
                  </div>
                  <div className="text-sm font-medium text-blue-600 mb-2">{item.meaning}</div>
                  <div className="text-xs text-gray-400 italic">"{item.example}"</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

// UI Helper Components
const NavItem = ({ icon, label, active, onClick }: { icon: string, label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${active ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
  >
    <span className="text-lg">{icon}</span>
    <span className="font-semibold text-sm">{label}</span>
  </button>
);

const ActionCard = ({ title, desc, icon, color, onClick }: { title: string, desc: string, icon: string, color: 'blue' | 'indigo' | 'green', onClick: () => void }) => {
  const colors = {
    blue: 'bg-blue-500 text-white',
    indigo: 'bg-indigo-500 text-white',
    green: 'bg-green-500 text-white'
  };
  return (
    <button onClick={onClick} className="text-left bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1 group">
      <div className={`w-12 h-12 rounded-2xl ${colors[color]} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <h3 className="font-bold text-lg mb-2 text-gray-800">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
    </button>
  );
};

export default App;
