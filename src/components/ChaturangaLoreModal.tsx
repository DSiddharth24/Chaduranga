import React from 'react';
import { X, BookOpen, Crown, Shield, Castle } from 'lucide-react';

interface ChaturangaLoreModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChaturangaLoreModal: React.FC<ChaturangaLoreModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-slate-100">The Legend of Chaturanga (चतुरङ्ग)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs leading-relaxed text-slate-300 max-h-[70vh] overflow-y-auto">
          <p className="text-sm font-serif italic text-amber-200 border-l-2 border-amber-500 pl-3">
            "Chaturanga" (चतुरङ्ग) literally translates to "four limbs" or "four divisions" in Sanskrit — representing the four branches of the ancient Indian army.
          </p>

          <p>
            Developed during the 6th century CE in Northern India during the Gupta Empire, Chaturanga is the direct ancestor of modern chess, Xiangqi (Chinese chess), Shogi (Japanese chess), and Makruk (Thai chess).
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
              <span className="font-bold text-amber-300 flex items-center gap-1.5 text-xs">
                ♟ Padati (पदाति) → Pawn
              </span>
              <p className="text-[11px] text-slate-400">
                The infantry soldiers marching relentlessly forward on the battlefield.
              </p>
            </div>

            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
              <span className="font-bold text-amber-300 flex items-center gap-1.5 text-xs">
                ♞ Ashva (अश्व) → Knight
              </span>
              <p className="text-[11px] text-slate-400">
                The swift cavalry leap over obstacles to strike key positions.
              </p>
            </div>

            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
              <span className="font-bold text-amber-300 flex items-center gap-1.5 text-xs">
                ♝ Gaja (गज) → Bishop
              </span>
              <p className="text-[11px] text-slate-400">
                The war elephants wielding powerful diagonal force across the ranks.
              </p>
            </div>

            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
              <span className="font-bold text-amber-300 flex items-center gap-1.5 text-xs">
                ♜ Ratha (रथ) → Rook
              </span>
              <p className="text-[11px] text-slate-400">
                The heavy armored chariots dominating open files and flanks.
              </p>
            </div>

            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
              <span className="font-bold text-amber-300 flex items-center gap-1.5 text-xs">
                ♛ Mantri (मन्त्रि) → Queen
              </span>
              <p className="text-[11px] text-slate-400">
                The royal minister or general providing tactical counsel and command.
              </p>
            </div>

            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
              <span className="font-bold text-amber-300 flex items-center gap-1.5 text-xs">
                ♚ Raja (राजा) → King
              </span>
              <p className="text-[11px] text-slate-400">
                The monarch whose safety is paramount; checkmate signals victory.
              </p>
            </div>
          </div>

          <p className="pt-2">
            In <strong>Chaturanga AI vs AI</strong>, two distinct Gemini-powered AI personas take command of these ancient forces, narrating their moves in real time as they clash on the board!
          </p>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white transition"
          >
            Explore Game
          </button>
        </div>
      </div>
    </div>
  );
};
