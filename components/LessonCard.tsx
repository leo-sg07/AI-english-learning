
import React from 'react';
import { gemini } from '../services/geminiService';

interface LessonCardProps {
  lesson: any;
}

const LessonCard: React.FC<LessonCardProps> = ({ lesson }) => {
  if (!lesson) return null;

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 h-full overflow-y-auto">
      <h2 className="text-2xl font-bold text-blue-600 mb-2">{lesson.title}</h2>
      <p className="text-gray-600 mb-6 italic">{lesson.description}</p>

      <div className="space-y-6">
        <section>
          <h3 className="font-bold text-lg mb-3 flex items-center text-gray-800">
            <span className="w-2 h-6 bg-blue-500 rounded mr-2"></span>
            Từ vựng (Vocabulary)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {lesson.vocab?.map((v: any, idx: number) => (
              <div key={idx} className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                <div className="flex justify-between items-start">
                  <div className="font-bold text-blue-800 text-lg">{v.word}</div>
                  <button 
                    onClick={() => gemini.speakText(v.word)}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 14.95a1 1 0 01-1.414-1.414 5 5 0 000-7.072 1 1 0 011.414-1.414 7 7 0 010 9.9z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
                <div className="text-sm text-gray-700 mb-1">{v.meaning}</div>
                <div className="text-xs text-gray-500 italic">"{v.example}"</div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="font-bold text-lg mb-3 flex items-center text-gray-800">
            <span className="w-2 h-6 bg-indigo-500 rounded mr-2"></span>
            Ngữ pháp (Grammar)
          </h3>
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-gray-700 whitespace-pre-wrap leading-relaxed">
            {lesson.grammar}
          </div>
        </section>

        <section>
          <h3 className="font-bold text-lg mb-3 flex items-center text-gray-800">
            <span className="w-2 h-6 bg-green-500 rounded mr-2"></span>
            Hội thoại (Dialogue)
          </h3>
          <div className="p-4 bg-green-50 rounded-xl border border-green-100 text-gray-700 italic leading-relaxed">
            {lesson.dialogue}
          </div>
        </section>
      </div>
    </div>
  );
};

export default LessonCard;
