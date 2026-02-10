
import React from 'react';
import { VocabularyWord } from '../types';

interface VocabularyBankProps {
  vocabulary: VocabularyWord[];
  setVocabulary: React.Dispatch<React.SetStateAction<VocabularyWord[]>>;
}

const VocabularyBank: React.FC<VocabularyBankProps> = ({ vocabulary, setVocabulary }) => {
  const removeWord = (id: string) => {
    setVocabulary(prev => prev.filter(w => w.id !== id));
  };

  return (
    <div className="p-8 h-full overflow-y-auto max-w-5xl mx-auto w-full">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Vocabulary Bank</h2>
          <p className="text-slate-500 font-medium">Study and review words you saved during sessions.</p>
        </div>
        <div className="text-right">
          <p className="text-4xl font-black text-blue-600">{vocabulary.length}</p>
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Words Collected</p>
        </div>
      </div>

      {vocabulary.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-slate-200 rounded-[2rem] p-20 text-center">
          <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">
            <i className="fas fa-book-open"></i>
          </div>
          <p className="text-slate-400 font-medium">Your vocabulary bank is empty. Tap any word during a conversation to save it!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vocabulary.map(word => (
            <div key={word.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40 relative group overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => removeWord(word.id)} className="text-slate-300 hover:text-red-500">
                  <i className="fas fa-times-circle"></i>
                </button>
              </div>
              <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest mb-2">{word.language}</p>
              <h3 className="text-xl font-black text-slate-800 mb-1">{word.word}</h3>
              <p className="text-slate-500 font-medium">{word.translation}</p>
              <p className="text-[9px] text-slate-300 mt-4 uppercase font-bold tracking-tighter">
                Added {new Date(word.addedAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VocabularyBank;
