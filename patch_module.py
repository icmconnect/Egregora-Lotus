import re
import sys

def patch_module(file_path):
    with open(file_path, 'r') as f:
        content = f.read()

    progress_mock = """  // Mock progress for UI demonstration (Task 5)
  const videoProgress: Record<string, { watchedSeconds: number, duration: number, completed: boolean }> = {
    '1': { watchedSeconds: 920, duration: 920, completed: true },
    'm2_1': { watchedSeconds: 1155, duration: 1155, completed: true },
    'm3_1': { watchedSeconds: 1105, duration: 1105, completed: true },
  };
"""

    # Add mock after use state/context
    content = re.sub(r'(const isUnlocked =.*?;\n)', r'\1' + progress_mock, content)

    # Add progress bar to video cards
    bar = """
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neon-cyan/90 block mb-1">Aula {video.id}</span>
              <h3 className="text-sm font-bold text-text-main leading-snug group-hover:text-neon-cyan transition-colors truncate">{video.title}</h3>
              {videoProgress[video.id] && (
                <div className="mt-2">
                  <div className="h-1 rounded-full bg-quantum-border overflow-hidden">
                    <div
                      className="h-full bg-neon-cyan transition-all"
                      style={{
                        width: `${Math.min(100, ((videoProgress[video.id]?.watchedSeconds || 0) / (videoProgress[video.id]?.duration || 1)) * 100)}%`,
                      }}
                    />
                  </div>
                  {videoProgress[video.id]?.completed && (
                    <span className="text-[10px] font-bold text-emerald-400 mt-1 inline-block">✅ Concluída</span>
                  )}
                </div>
              )}
            </div>
"""

    content = re.sub(r'<div className="flex-1">.*?</div>', bar, content, flags=re.DOTALL)
    
    with open(file_path, 'w') as f:
        f.write(content)

patch_module('src/pages/Module1.tsx')
patch_module('src/pages/Module2.tsx')
patch_module('src/pages/Module3.tsx')
